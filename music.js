/* موسيقى مولّدة بالكود — ملف منفصل (زي bg-eg.js) عشان index.html يفضل صغير */
(function () {
  const H = window.HK;
  if (!H || !H.addLayer || !H.registerAudio) { return; }
  const SR = 44100;
  const BARS = 4, STEPS = 16;
  const NF = n => 440 * Math.pow(2, (n - 69) / 12);

  const STY = {
    fun:    { name: 'مرحة',          bpm: 112, root: 60, sc: [0, 2, 4, 7, 9],        prog: [0, -3, 2, -1], kit: 'pop',    pad: 0.5, lead: 'pluck' },
    calm:   { name: 'هادية',         bpm: 76,  root: 57, sc: [0, 2, 4, 5, 7, 9, 11],  prog: [0, 4, 2, 5],   kit: 'soft',   pad: 0.95, lead: 'bell' },
    epic:   { name: 'حماسية',        bpm: 126, root: 50, sc: [0, 2, 3, 5, 7, 8, 10],  prog: [0, -2, -4, -5], kit: 'epic',  pad: 0.8, lead: 'brass' },
    myst:   { name: 'غامضة',         bpm: 86,  root: 55, sc: [0, 1, 3, 5, 6, 8, 10],  prog: [0, 1, -2, 3],  kit: 'sparse', pad: 1.0, lead: 'bell' },
    shaabi: { name: 'مصرية شعبية',   bpm: 118, root: 62, sc: [0, 1, 4, 5, 7, 8, 11],  prog: [0, 0, -1, 1],  kit: 'maqsum', pad: 0.35, lead: 'acc' },
    kids:   { name: 'أطفال',         bpm: 124, root: 65, sc: [0, 2, 4, 7, 9],        prog: [0, 2, 4, 2],   kit: 'bounce', pad: 0.45, lead: 'pluck' },
    sad:    { name: 'حزينة',         bpm: 66,  root: 53, sc: [0, 2, 3, 5, 7, 8, 10],  prog: [0, 3, -2, 5],  kit: 'soft',   pad: 1.0, lead: 'bell' },
    nost:   { name: 'حنين',          bpm: 92,  root: 58, sc: [0, 2, 3, 5, 7, 8, 10],  prog: [0, -3, 2, -1], kit: 'waltz',  pad: 0.9, lead: 'acc' }
  };

  /* خراطيم الإيقاع: 16 خطوة في البار — k كِك، s سنير، h هاي-هات، c تصفيق */
  const KITS = {
    pop:    { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', c: '....x.......x...' },
    soft:   { k: 'x.......x.......', s: '........x.......', h: '....x.......x...', c: '' },
    epic:   { k: 'x...x...x...x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
    sparse: { k: 'x.......x.......', s: '........x.......', h: '......x.........', c: '' },
    maqsum: { k: 'x..x..x..x..x.x.', s: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' },
    bounce: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: '....x...x...x...' },
    waltz:  { k: 'x.....x.....x...', s: '......x.........', h: '..x..x..x..x..x.', c: '' }
  };

  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function env(t, a, d, s, r, len) {
    if (t < a) return t / a;
    if (t < a + d) return 1 - (1 - s) * ((t - a) / d);
    if (t < len - r) return s;
    const k = (t - (len - r)) / r;
    return k >= 1 ? 0 : s * (1 - k);
  }

  /* ---- الآلات (كتابة مباشرة في البافر) ---- */
  function kick(d, at, vel) {
    const n = Math.round(0.34 * SR), i0 = Math.round(at * SR);
    for (let i = 0; i < n; i++) {
      const t = i / SR, k = i0 + i;
      if (k >= d.length) break;
      const f = 128 * Math.exp(-t * 26) + 46;
      d[k] += Math.sin(6.2831853 * f * t) * Math.exp(-t * 11) * vel * 0.9;
    }
  }
  function snare(d, at, vel, rnd) {
    const n = Math.round(0.20 * SR), i0 = Math.round(at * SR);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, k = i0 + i;
      if (k >= d.length) break;
      const nz = rnd() * 2 - 1;
      lp += (nz - lp) * 0.55;
      const body = Math.sin(6.2831853 * 186 * t) * Math.exp(-t * 34) * 0.34;
      d[k] += ((nz - lp * 0.65) * Math.exp(-t * 26) * 0.5 + body) * vel;
    }
  }
  function hat(d, at, vel, rnd, open) {
    const dur = open ? 0.16 : 0.055;
    const n = Math.round(dur * SR), i0 = Math.round(at * SR);
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, k = i0 + i;
      if (k >= d.length) break;
      const nz = rnd() * 2 - 1;
      const hp = nz - prev; prev = nz;
      d[k] += hp * Math.exp(-t * (open ? 22 : 78)) * vel;
    }
  }
  function clap(d, at, vel, rnd) {
    for (let b = 0; b < 3; b++) {
      const i0 = Math.round((at + b * 0.011) * SR), n = Math.round(0.06 * SR);
      for (let i = 0; i < n; i++) {
        const k = i0 + i; if (k >= d.length) break;
        const t = i / SR;
        d[k] += (rnd() * 2 - 1) * Math.exp(-t * 90) * vel * (b === 2 ? 0.9 : 0.5);
      }
    }
  }
  function tone(d, at, dur, f0, vel, kind, rnd) {
    const i0 = Math.round(at * SR), n = Math.round(dur * SR);
    let ph = 0, lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, k = i0 + i;
      if (k >= d.length) break;
      let v;
      if (kind === 'bass') {
        ph += 6.2831853 * f0 / SR;
        v = (Math.sin(ph) * 0.72 + Math.sin(ph * 2) * 0.18 + Math.sin(ph * 3) * 0.07) * Math.exp(-t * 3.2);
        v *= env(t, 0.006, 0.05, 0.75, 0.09, dur);
      } else if (kind === 'pad') {
        const det = 1 + Math.sin(6.2831853 * 0.17 * t) * 0.0016;
        v = (Math.sin(6.2831853 * f0 * det * t) + Math.sin(6.2831853 * f0 * 1.006 * t) * 0.8 +
             Math.sin(6.2831853 * f0 * 2 * t) * 0.16) * 0.34;
        v *= env(t, 0.16, 0.2, 0.72, 0.34, dur);
      } else if (kind === 'pluck') {
        ph += 6.2831853 * f0 / SR;
        v = (Math.sin(ph) + Math.sin(ph * 3) * 0.22) * Math.exp(-t * 8) * 0.4;
        v *= env(t, 0.004, 0.02, 0.85, 0.06, dur);
      } else if (kind === 'bell') {
        v = (Math.sin(6.2831853 * f0 * t) * 0.5 + Math.sin(6.2831853 * f0 * 2.01 * t) * 0.24 +
             Math.sin(6.2831853 * f0 * 3.03 * t) * 0.1) * Math.exp(-t * 2.6) * 0.5;
        v *= env(t, 0.003, 0.02, 0.9, 0.1, dur);
      } else if (kind === 'brass') {
        const vib = 1 + Math.sin(6.2831853 * 5.2 * t) * 0.004;
        ph += 6.2831853 * f0 * vib / SR;
        let s = 0;
        for (let h = 1; h <= 6; h++) s += Math.sin(ph * h) / h;
        v = s * 0.22 * env(t, 0.03, 0.08, 0.8, 0.14, dur);
      } else { /* acc — أكورديون */
        const vib = 1 + Math.sin(6.2831853 * 5.6 * t) * 0.006;
        ph += 6.2831853 * f0 * vib / SR;
        let s = 0;
        for (let h = 1; h <= 5; h++) s += Math.sin(ph * h * (h % 2 ? 1 : 1.002)) / (h * 1.15);
        lp += (s - lp) * 0.5;
        v = lp * 0.26 * env(t, 0.02, 0.06, 0.78, 0.1, dur);
      }
      d[k] += v * vel;
    }
  }

  function chordNotes(st, deg, base) {
    const sc = st.sc;
    const out = [];
    for (let i = 0; i < 3; i++) {
      const di = deg + i * 2;
      const oct = Math.floor(di / sc.length);
      const note = base + sc[((di % sc.length) + sc.length) % sc.length] + 12 * oct;
      out.push(note);
    }
    return out;
  }

  function render(key, bpm, inten) {
    const st = STY[key];
    const stepDur = 60 / bpm / 4;
    const steps = BARS * STEPS;
    const L = Math.round(steps * stepDur * SR);
    const TAIL = Math.round(1.8 * SR);
    const d = new Float32Array(L + TAIL);
    const kit = KITS[st.kit];
    const rnd = mulberry(20261213);
    const swing = 0.045 * stepDur;
    for (let s = 0; s < steps; s++) {
      const bar = Math.floor(s / STEPS), b = s % STEPS;
      const deg = st.prog[bar % st.prog.length];
      const at = s * stepDur + (b % 2 ? swing : 0);
      if (kit.k[b] === 'x') kick(d, at, 0.85 + 0.15 * inten);
      if (kit.s[b] === 'x' && inten > 0.12) snare(d, at, 0.42 + 0.3 * inten, rnd);
      if (kit.h[b] === 'x') hat(d, at, 0.085 + 0.13 * inten, rnd, b === 14 && inten > 0.5);
      if (kit.c && kit.c[b] === 'x' && inten > 0.4) clap(d, at, 0.26 + 0.24 * inten, rnd);
      /* بيس */
      if (b === 0 || b === 6 || (b === 10 && inten > 0.35)) {
        const bn = st.root - 24 + st.sc[((deg % st.sc.length) + st.sc.length) % st.sc.length];
        tone(d, at, stepDur * (b === 6 ? 2.2 : 3.4), NF(bn), 0.52 + 0.12 * inten, 'bass', rnd);
      }
      /* باد: كورد كل بار */
      if (b === 0) {
        chordNotes(st, deg, st.root - 12).forEach((n, i) => {
          tone(d, at, stepDur * 15.2, NF(n), st.pad * (0.85 - i * 0.08), 'pad', rnd);
        });
      }
      /* لحن/أربيدجو */
      const leadOn = inten > 0.2 && (b % 2 === 0 || (inten > 0.6 && b % 4 === 1));
      if (leadOn) {
        const cn = chordNotes(st, deg, st.root);
        const pick = cn[[0, 2, 1, 2, 0, 2, 1, 2][b % 8] % cn.length] + (b >= 8 ? 12 : 0);
        const kind = st.lead;
        const dur = kind === 'bell' ? stepDur * 5 : stepDur * (kind === 'acc' ? 2.6 : 1.5);
        tone(d, at, dur, NF(pick), 0.20 + 0.16 * inten, kind, rnd);
      }
    }
    /* طيّ الذيل على الأول: لوب من غير قطع */
    for (let i = 0; i < TAIL; i++) d[i] += d[L + i];
    const out = d.subarray(0, L);
    let peak = 0;
    for (let i = 0; i < L; i++) { const a = out[i] < 0 ? -out[i] : out[i]; if (a > peak) peak = a; }
    const g = peak > 0.0001 ? 0.92 / peak : 1;
    for (let i = 0; i < L; i++) out[i] = Math.tanh(out[i] * g * 1.06);
    return { data: out, len: L };
  }

  function tile(loop, totalSec) {
    const total = Math.round(totalSec * SR);
    const out = new Float32Array(total);
    const L = loop.len;
    for (let i = 0; i < total; i++) out[i] = loop.data[i % L];
    const fade = Math.min(Math.round(0.05 * SR), total);
    for (let i = 0; i < fade; i++) out[total - 1 - i] *= i / fade;
    return out;
  }

  function wavBlob(data) {
    const n = data.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const s = Math.max(-1, Math.min(1, data[i]));
      v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  function makeBuffer(data) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new O(1, Math.max(1, data.length), SR);
    const b = ctx.createBuffer(1, Math.max(1, data.length), SR);
    b.getChannelData(0).set(data);
    return b;
  }

  const CACHE = new Map();
  function loopFor(key, bpm, inten) {
    const k = key + '|' + bpm + '|' + inten.toFixed(2);
    if (!CACHE.has(k)) CACHE.set(k, render(key, bpm, inten));
    return CACHE.get(k);
  }
  function idFor(key, bpm, inten) {
    return 'mus:' + key + ':' + bpm + ':' + Math.round(inten * 10);
  }

  async function buildMusic(key, bpm, inten, durSec) {
    const loop = loopFor(key, bpm, inten);
    const data = tile(loop, Math.max(loop.len / SR, durSec));
    const buf = makeBuffer(data);
    const id = idFor(key, bpm, inten);
    const name = 'موسيقى · ' + STY[key].name;
    let rec = H.AUDIO && H.AUDIO.get(id);
    if (!rec) {
      const blob = wavBlob(data);
      rec = H.registerAudio(id, name, buf, blob);
      if (H.idbSave) H.idbSave(id, name, blob).catch(() => {});
    }
    return { id: id, name: name, rec: rec, dur: data.length / SR, loopSec: loop.len / SR };
  }

  function sceneDur() {
    try {
      const p = H.S().proj;
      const sc = H.curScene ? H.curScene(p) : null;
      return (sc && sc.dur ? sc.dur : p.duration) || 8;
    } catch (e) { return 8; }
  }

  let previewCtx = null, previewSrc = null;
  function stopPreview() {
    if (previewSrc) { try { previewSrc.stop(); } catch (e) {} previewSrc = null; }
  }
  function playPreview(key, bpm, inten) {
    stopPreview();
    try {
      previewCtx = previewCtx || new (window.AudioContext || window.webkitAudioContext)();
      const loop = loopFor(key, bpm, inten);
      const b = previewCtx.createBuffer(1, loop.len, SR);
      b.getChannelData(0).set(loop.data);
      const src = previewCtx.createBufferSource();
      src.buffer = b; src.loop = true;
      src.connect(previewCtx.destination);
      src.start();
      previewSrc = src;
    } catch (e) { H.toast && H.toast('الصوت مش جاهز على الجهاز ده'); }
  }

  const ST = { key: 'fun', inten: 0.6, bpm: 0 };

  function bpmOf() { return ST.bpm || STY[ST.key].bpm; }

  function panelHtml() {
    return '<h3>موسيقى جاهزة</h3>' +
      '<p class="sub">كل ستايل بيتولّد على جهازك، لوب 4 بارات متكرر من غير قطع، وبيتحط كطبقة صوت عادية تقدر تقصها أو تهدّيها.</p>' +
      '<div class="tpl">' + Object.keys(STY).map(k =>
        '<button data-mst="' + k + '"' + (k === ST.key ? ' class="on"' : '') + '><b>' + STY[k].name + '</b><span>' + STY[k].bpm + ' نبضة</span></button>').join('') + '</div>' +
      '<div class="row" style="margin-top:10px"><label>الشدة</label><input id="mInt" type="range" min="0" max="1" step="0.05" value="' + ST.inten + '"><span id="mIntV">' + Math.round(ST.inten * 100) + '%</span></div>' +
      '<div class="row"><label>السرعة</label><input id="mBpm" type="range" min="60" max="160" step="1" value="' + bpmOf() + '"><span id="mBpmV">' + bpmOf() + '</span></div>' +
      '<div class="chips" style="margin-top:10px"><button class="chip" data-mplay>استمع</button>' +
      '<button class="chip" data-mstop>إيقاف</button>' +
      '<button class="chip on" data-madd>حط الموسيقى في المشهد</button></div>' +
      '<button class="mbtn ghost" data-close>إغلاق</button>';
  }

  function showMusic() {
    H.openModal(panelHtml());
    const root = document;
    const sync = () => {
      const iv = document.querySelector('#mInt'), bv = document.querySelector('#mBpm');
      if (iv) document.querySelector('#mIntV').textContent = Math.round(parseFloat(iv.value) * 100) + '%';
      if (bv) document.querySelector('#mBpmV').textContent = bv.value;
    };
    root.querySelectorAll('[data-mst]').forEach(b => b.onclick = () => {
      ST.key = b.dataset.mst;
      ST.bpm = 0;
      const bv = document.querySelector('#mBpm');
      if (bv) bv.value = STY[ST.key].bpm;
      root.querySelectorAll('[data-mst]').forEach(x => x.classList.toggle('on', x.dataset.mst === ST.key));
      sync();
      playPreview(ST.key, bpmOf(), ST.inten);
    });
    const iv = root.querySelector('#mInt'), bv = root.querySelector('#mBpm');
    if (iv) iv.oninput = () => { ST.inten = parseFloat(iv.value); sync(); };
    if (bv) bv.oninput = () => { ST.bpm = parseInt(bv.value, 10); sync(); };
    const pl = root.querySelector('[data-mplay]');
    if (pl) pl.onclick = () => playPreview(ST.key, bpmOf(), ST.inten);
    const stp = root.querySelector('[data-mstop]');
    if (stp) stp.onclick = stopPreview;
    const add = root.querySelector('[data-madd]');
    if (add) add.onclick = async () => {
      add.disabled = true; add.textContent = 'بيتولّد…';
      try {
        /* الموسيقى بتغطي المشروع كله مش المشهد الحالي — لوب متكرر بطول المشروع */
        let projDur = 0;
        try { projDur = H.S().proj.duration || 0; } catch (e) { projDur = 0; }
        const dur = Math.max(sceneDur(), projDur);
        const m = await buildMusic(ST.key, bpmOf(), ST.inten, dur);
        stopPreview();
        H.closeModal();
        H.addLayer('audio', { p: { src: m.id, in: 0, dur: Math.round(dur * 10) / 10, offset: 0, volume: 0.85, mute: '0' }, name: m.name });
        H.toast && H.toast('موسيقى ' + STY[ST.key].name + ' · لوب ' + m.loopSec.toFixed(2) + 'ث');
      } catch (e) {
        add.disabled = false; add.textContent = 'حط الموسيقى في المشهد';
        H.toast && H.toast('التوليد فشل: ' + (e && e.message ? e.message : e));
      }
    };
  }

  function injectButton() {
    const bar = document.querySelector('#addbar');
    if (!bar || bar.querySelector('[data-music-btn]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.musicBtn = '1';
    b.className = 'add-btn';
    b.innerHTML = '<span class="plus">🎵</span> موسيقى';
    b.onclick = showMusic;
    bar.appendChild(b);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectButton);
  else injectButton();

  window.HKMusic = { STY: STY, show: showMusic, build: buildMusic, render: render, tile: tile, ST: ST };
})();
