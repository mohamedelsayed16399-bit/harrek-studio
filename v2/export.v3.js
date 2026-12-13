/* export.js — تصدير الفيديو والصورة من المتصفح */
'use strict';

function mimeOptions() {
  const out = [];
  const test = m => { try { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); } catch (e) { return false; } };
  if (test('video/mp4;codecs=avc1.42E01E')) out.push({ id: 'mp4', label: 'MP4', mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' });
  else if (test('video/mp4')) out.push({ id: 'mp4', label: 'MP4', mime: 'video/mp4', ext: 'mp4' });
  if (test('video/webm;codecs=vp9')) out.push({ id: 'webm', label: 'WebM', mime: 'video/webm;codecs=vp9', ext: 'webm' });
  else if (test('video/webm;codecs=vp8')) out.push({ id: 'webm', label: 'WebM', mime: 'video/webm;codecs=vp8', ext: 'webm' });
  else if (test('video/webm')) out.push({ id: 'webm', label: 'WebM', mime: 'video/webm', ext: 'webm' });
  return out;
}

function showExport() {
  const opts = mimeOptions();
  if (!opts.length) {
    openModal('<h3>التصدير مش مدعوم هنا</h3><p class="sub">المتصفح ده مش بيسجل فيديو من الكانفس. جرّب تفتح الصفحة في Chrome على أندرويد.</p><button class="mbtn primary" data-close>تمام</button>');
    return;
  }
  openModal(
    '<h3>تصدير الفيديو</h3><p class="sub">الفيديو بيتسجل من المتصفح نفسه — سيب الشاشة مفتوحة ومانقلبش على تطبيق تاني لحد ما يخلص.</p>' +
    '<div class="mrow"><div class="grow">الجودة</div><div class="seg" style="margin:0;width:190px" id="segRes">' +
      '<button data-res="720">720p</button><button data-res="1080" class="on">1080p</button></div></div>' +
    '<div class="mrow"><div class="grow">السرعة</div><div class="seg" style="margin:0;width:190px" id="segFps">' +
      '<button data-fps="24">24</button><button data-fps="30" class="on">30</button></div></div>' +
    '<div class="mrow"><div class="grow">الصيغة<div class="hint">' + (opts[0].id === 'mp4' ? 'MP4 بيشتغل في كل حاجة' : 'WebM — المتصفح ده مش بيدعم MP4') + '</div></div><div class="seg" style="margin:0;width:190px" id="segFmt">' +
      opts.map((o, i) => '<button data-fmt="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + o.label + '</button>').join('') + '</div></div>' +
    '<div class="mrow"><div class="grow">المدة<div class="hint">' + S.proj.duration + ' ثانية · ' + S.proj.w + '×' + S.proj.h + '</div></div></div>' +
    '<p class="sub" id="fmtLine" style="text-align:center;margin:2px 0 8px"></p>' +
    '<button class="mbtn primary" id="startExp">ابدأ التصدير</button>' +
    '<button class="mbtn ghost" data-close>إلغاء</button>');

  let res = 1080, fps = 30, fmt = 0;
  const seg = (id, attr, set) => {
    const box = $(id);
    box.querySelectorAll('button').forEach(b => b.onclick = () => {
      box.querySelectorAll('button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      set(parseInt(b.dataset[attr], 10));
    });
  };
  (function () {
    const wc = !!(window.VideoEncoder && window.VideoFrame && window.Mp4Muxer);
    const hasAudio = allAudioLayers(S.proj).some(L => L.type === 'audio');
    const el = $('#fmtLine');
    if (!el) return;
    el.textContent = wc
      ? (hasAudio ? 'هيتصدّر MP4 بصوت (ترميز حديث)' : 'هيتصدّر MP4')
      : (hasAudio ? 'هيتصدّر ' + opts[0].label + ' من غير صوت على الجهاز ده' : 'هيتصدّر ' + opts[0].label);
  })();
  seg('#segRes', 'res', v => res = v);
  seg('#segFps', 'fps', v => fps = v);
  seg('#segFmt', 'fmt', v => fmt = v);
  $('#startExp').onclick = () => exportVideo({ res: res, fps: fps, opt: opts[fmt] });
}


/* ---------- تصدير MP4 بـWebCodecs (صوت كامل + بدون تسجيل بالزمن الحقيقي) ---------- */
async function pickVideoConfig(w, h, fps) {
  const cands = [
    { codec: 'avc1.42001f', width: w, height: h, bitrate: Math.round(w * h * fps * 0.08), framerate: fps },
    { codec: 'avc1.4d0028', width: w, height: h, bitrate: Math.round(w * h * fps * 0.08), framerate: fps },
    { codec: 'avc1.640028', width: w, height: h, bitrate: Math.round(w * h * fps * 0.08), framerate: fps },
    { codec: 'avc1.42E01E', width: w, height: h, bitrate: Math.round(w * h * fps * 0.08), framerate: fps }
  ];
  for (let i = 0; i < cands.length; i++) {
    try {
      const r = await VideoEncoder.isConfigSupported(cands[i]);
      if (r && r.supported) return cands[i];
    } catch (e) { /* جرّب اللي بعده */ }
  }
  return null;
}

async function pickAudioConfig(sr, ch) {
  const cands = [
    { codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: ch, bitrate: 128000 },
    { codec: 'mp4a.40.5', sampleRate: sr, numberOfChannels: ch, bitrate: 96000 },
    { codec: 'opus', sampleRate: sr, numberOfChannels: ch, bitrate: 96000 }
  ];
  for (let i = 0; i < cands.length; i++) {
    try {
      const r = await AudioEncoder.isConfigSupported(cands[i]);
      if (r && r.supported) return cands[i];
    } catch (e) { /* جرّب اللي بعده */ }
  }
  return null;
}

async function mixAudio(proj) {
  const layers = allAudioLayers(proj).filter(L => L.visible !== false && AUDIO.get(L.p.src) && !audioMuted(L));
  if (!layers.length) return null;
  const sr = 48000;
  const oac = new OfflineAudioContext(1, Math.max(1, Math.ceil(sr * proj.duration)), sr);
  layers.forEach(L => {
    const rec = AUDIO.get(L.p.src);
    const r = audioRange(L, rec);
    const src = oac.createBufferSource();
    src.buffer = rec.buffer;
    const g = oac.createGain();
    g.gain.value = audioMuted(L) ? 0 : (L.p.volume === undefined ? 1 : L.p.volume);
    src.connect(g);
    g.connect(oac.destination);
    const len = Math.min(r.len, Math.max(0, rec.dur - r.offset));
    if (len > 0.01) src.start(Math.max(0, r.start), r.offset, len);
  });
  return await oac.startRendering();
}

async function exportVideoWC(cfg) {
  const proj = S.proj;
  const outW = cfg.res, outH = Math.round(cfg.res * proj.h / proj.w);
  const cnv = document.createElement('canvas');
  cnv.width = outW; cnv.height = outH;
  const c2 = cnv.getContext('2d', { alpha: false });

  openModal('<h3>بيتصوّر…</h3><p class="sub" id="expMsg">سيب الشاشة مفتوحة.</p>' +
    '<div class="progress"><i id="expBar"></i></div>' +
    '<p class="sub" id="expPct" style="text-align:center;margin:0">0%</p>');
  const setPct = p => {
    const bar = $('#expBar'), lbl = $('#expPct');
    if (bar) bar.style.width = p + '%';
    if (lbl) lbl.textContent = p + '%';
  };

  const vcfg = await pickVideoConfig(outW, outH, cfg.fps);
  if (!vcfg) return exportVideoRec(cfg, 'المتصفح مش بيدعم ترميز الفيديو بـWebCodecs');

  const mix = await mixAudio(proj);
  const acfg = mix ? await pickAudioConfig(48000, 1) : null;
  if (mix && !acfg) toast('الترميز الصوتي مش مدعوم — الفيديو هيطلع من غير صوت');

  const target = new Mp4Muxer.ArrayBufferTarget();
  const muxer = new Mp4Muxer.Muxer({
    target: target,
    video: { codec: 'avc', width: outW, height: outH },
    audio: (mix && acfg) ? { codec: acfg.codec === 'opus' ? 'opus' : 'aac', sampleRate: 48000, numberOfChannels: 1 } : undefined,
    fastStart: 'in-memory'
  });

  let vErr = null, aErr = null;
  const vEnc = new VideoEncoder({
    output: (chunk, meta) => { try { muxer.addVideoChunk(chunk, meta); } catch (e) { vErr = e; } },
    error: e => { vErr = e; }
  });
  vEnc.configure(vcfg);

  let aEnc = null;
  if (mix && acfg) {
    aEnc = new AudioEncoder({
      output: (chunk, meta) => { try { muxer.addAudioChunk(chunk, meta); } catch (e) { aErr = e; } },
      error: e => { aErr = e; }
    });
    aEnc.configure(acfg);
  }

  const total = Math.max(1, Math.round(proj.duration * cfg.fps));
  const scale = outW / proj.w;
  for (let i = 0; i < total; i++) {
    const t = i / cfg.fps;
    c2.setTransform(scale, 0, 0, scale, 0, 0);
    drawProject(c2, proj, t);
    const frame = new VideoFrame(cnv, { timestamp: Math.round(i * 1e6 / cfg.fps), duration: Math.round(1e6 / cfg.fps) });
    vEnc.encode(frame, { keyFrame: i % Math.max(1, Math.round(cfg.fps * 2)) === 0 });
    frame.close();
    if (vEnc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 0));
    if (i % 5 === 0) setPct(Math.round((i / total) * 92));
  }
  await vEnc.flush();

  if (aEnc && mix) {
    const ch = mix.getChannelData(0);
    const N = 1024;
    for (let off = 0; off < ch.length; off += N) {
      const part = ch.subarray(off, Math.min(off + N, ch.length));
      const data = new Float32Array(part.length);
      data.set(part);
      const ad = new AudioData({
        format: 'f32-planar', sampleRate: 48000, numberOfFrames: data.length,
        numberOfChannels: 1, timestamp: Math.round((off / 48000) * 1e6), data: data
      });
      aEnc.encode(ad);
      ad.close();
      if (aEnc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 0));
    }
    await aEnc.flush();
  }

  muxer.finalize();
  setPct(100);
  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  /* فحص فعلي للملف: إيه كوديك الصوت اللي اتكتب جوه؟ */
  let gotAudio = 'none';
  try {
    const head = new Uint8Array(await blob.slice(0, 65536).arrayBuffer());
    const txt = new TextDecoder('latin1').decode(head);
    if (txt.indexOf('mp4a') >= 0) gotAudio = 'aac';
    else if (txt.indexOf('Opus') >= 0 || txt.indexOf('opus') >= 0) gotAudio = 'opus';
  } catch (e) { /* تجاهل */ }
  console.log('harrek wc export:', JSON.stringify({ codec: vcfg.codec, audio: acfg ? acfg.codec : null, fileAudio: gotAudio, bytes: blob.size, audioSec: mix ? Math.round(mix.duration * 100) / 100 : 0, videoSec: proj.duration }));
  const warn = gotAudio === 'opus' ? 'الصوت في الملف Opus — واتساب ويوتيوب ممكن يرفضوه. جرّب تبعته، ولو اترفض استخدم نسخة من غير صوت.' : null;
  if (vErr || aErr) {
    openModal('<h3>حصلت مشكلة في الترميز</h3><p class="sub">' + String((vErr || aErr).message || vErr || aErr) + '</p><button class="mbtn primary" data-close>تمام</button>');
    return;
  }
  showResult(blob, outW, outH, cfg, 'mp4', warn);
}

async function exportVideo(cfg) {
  if (window.VideoEncoder && window.VideoFrame && window.AudioData && window.Mp4Muxer) {
    try { return await exportVideoWC(cfg); }
    catch (e) { console.log('harrek wc failed:', String(e)); return exportVideoRec(cfg, 'الترميز الحديث فشل — جرّبنا التسجيل العادي'); }
  }
  return exportVideoRec(cfg);
}

async function exportVideoRec(cfg, note) {
  const proj = S.proj;
  const outW = cfg.res, outH = Math.round(cfg.res * proj.h / proj.w);
  const cnv = document.createElement('canvas');
  cnv.width = outW; cnv.height = outH;
  const c2 = cnv.getContext('2d', { alpha: false });

  openModal('<h3>بيتصوّر…</h3><p class="sub" id="expMsg">سيب الشاشة مفتوحة. ' + proj.duration + ' ثانية تصوير.</p>' +
    '<canvas id="expPrev" style="width:100%;border-radius:12px;background:#000"></canvas>' +
    '<div class="progress"><i id="expBar"></i></div>' +
    '<p class="sub" id="expPct" style="text-align:center;margin:0">0%</p>');
  const prev = $('#expPrev');
  prev.width = Math.min(360, outW);
  prev.height = Math.round(prev.width * outH / outW);
  const pc = prev.getContext('2d');

  let stream;
  try { stream = cnv.captureStream(cfg.fps); }
  catch (e) {
    openModal('<h3>مش قادر أسجّل</h3><p class="sub">المتصفح رفض تسجيل الكانفس. جرّب Chrome حديث.</p><button class="mbtn primary" data-close>تمام</button>');
    return;
  }
  /* مسار الصوت جوه الفيديو */
  const audioLayers = allAudioLayers(proj).filter(L => L.visible !== false && AUDIO.get(L.p.src) && !audioMuted(L));
  const audioEls = [];
  let audioTrack = null;
  if (audioLayers.length) {
    const L0 = audioLayers[0];
    const rec0 = AUDIO.get(L0.p.src);
    if (rec0.blob) {
      const el = new Audio(URL.createObjectURL(rec0.blob));
      el.preload = 'auto';
      el.volume = Math.min(1, L0.p.volume === undefined ? 1 : L0.p.volume);
      try {
        const st = el.captureStream ? el.captureStream() : el.mozCaptureStream();
        audioTrack = st.getAudioTracks()[0] || null;
      } catch (err) { audioTrack = null; }
      el.__at = Math.max(0, L0.p.in || 0);
      el.__off = Math.max(0, L0.p.offset || 0);
      audioEls.push(el);
      if (audioTrack) {
        /* ستريم جديد فيه المسارين مع بعض بدل الإضافة على ستريم الكانفس */
        stream = new MediaStream([stream.getVideoTracks()[0], audioTrack]);
      }
    }
    if (!audioTrack) {
      const ctx = ac();
      audioDest = ctx.createMediaStreamDestination();
      const at = audioDest.stream.getAudioTracks()[0];
      if (at) stream = new MediaStream([stream.getVideoTracks()[0], at]);
    } else {
      audioDest = null;
    }
  } else {
    audioDest = null;
  }

  let mime = cfg.opt.mime;
  if (audioLayers.length) {
    const cand = cfg.opt.id === 'mp4'
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4d401f,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a',
         'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus']
      : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9', 'video/webm'];
    for (let i = 0; i < cand.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(cand[i])) { mime = cand[i]; break; }
    }
    console.log('harrek export mime:', mime);
  }

  const chunks = [];
  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.round(outW * outH * cfg.fps * 0.1) });
  } catch (e) {
    rec = new MediaRecorder(stream);
  }
  console.log('harrek rec mime:', rec.mimeType);
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(res => { rec.onstop = res; });
  rec.start();

  const scale = outW / proj.w;
  if (audioDest) audioPlayFrom(proj, 0, 0.02);
  audioEls.forEach(el => {
    el.currentTime = el.__off;
    setTimeout(() => { try { el.play(); } catch (e) {} }, el.__at * 1000);
  });
  const t0 = performance.now();
  const actx = audioDest ? audioDest.context : null;
  const ac0 = actx ? actx.currentTime : 0;
  await new Promise(resolve => {
    function frame() {
      const el = (performance.now() - t0) / 1000;
      const t = Math.min(proj.duration, el);
      c2.setTransform(scale, 0, 0, scale, 0, 0);
      drawProject(c2, proj, t);
      pc.setTransform(prev.width / proj.w, 0, 0, prev.width / proj.w, 0, 0);
      drawProject(pc, proj, t);
      const pct = Math.round((t / proj.duration) * 100);
      const bar = $('#expBar'), lbl = $('#expPct');
      if (bar) bar.style.width = pct + '%';
      if (lbl) lbl.textContent = pct + '%';
      if (el < proj.duration) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });

  await new Promise(r => setTimeout(r, 260));
  audioEls.forEach(el => { try { el.pause(); } catch (e) {} });
  if (audioDest) { console.log('harrek audio clock:', JSON.stringify({wall: Math.round((performance.now()-t0)/10)/100, ctx: actx ? Math.round((actx.currentTime-ac0)*100)/100 : null, state: actx ? actx.state : null})); audioStopAll(); audioDest = null; }
  rec.stop();
  await stopped;
  stream.getTracks().forEach(t => t.stop());

  const outMime = (rec.mimeType || mime || cfg.opt.mime || 'video/webm').split(';')[0];
  const blob = new Blob(chunks, { type: outMime });
  showResult(blob, outW, outH, cfg, outMime.indexOf('mp4') >= 0 ? 'mp4' : 'webm');
}

function showResult(blob, outW, outH, cfg, ext, warn) {
  if (!blob || !blob.size) {
    openModal('<h3>الفيديو طلع فاضي</h3><p class="sub">حاول تاني، وخلّي الشاشة مفتوحة طول التصوير.</p><button class="mbtn primary" data-close>تمام</button>');
    return;
  }
  const name = 'harrek-' + Date.now() + '.' + ext;
  const url = URL.createObjectURL(blob);
  const size = (blob.size / 1048576).toFixed(1);
  openModal('<h3>الفيديو جاهز</h3><p class="sub">' + outW + '×' + outH + ' · ' + cfg.fps + ' إطار/ث · ' + size + ' ميجا · ' + ext.toUpperCase() + '</p>' +
    (warn ? '<p class="sub" style="color:#ffb86b">' + warn + '</p>' : '') +
    '<video class="prev" src="' + url + '" controls playsinline></video>' +
    '<button class="mbtn primary" id="dlBtn">تحميل الفيديو</button>' +
    '<button class="mbtn" id="shBtn" hidden>مشاركة</button>' +
    '<button class="mbtn ghost" data-close>إغلاق</button>');
  $('#dlBtn').onclick = () => {
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  };
  try {
    const file = new File([blob], name, { type: 'video/' + ext });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      const sb = $('#shBtn');
      sb.hidden = false;
      sb.onclick = () => navigator.share({ files: [file], title: 'حرّك' }).catch(() => {});
    }
  } catch (e) { /* المشاركة اختيارية */ }
}

function exportPNG() {
  const proj = S.proj;
  const cnv = document.createElement('canvas');
  cnv.width = proj.w; cnv.height = proj.h;
  const c = cnv.getContext('2d');
  drawProject(c, proj, S.t);
  cnv.toBlob(b => {
    download(b, 'harrek-' + Date.now() + '.png');
    toast('الصورة اتحفظت');
  }, 'image/png');
}
