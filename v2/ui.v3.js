/* ui.js — الواجهة: الطبقات، التايم لاين، الخصائص، الحفظ */
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const LS_KEY = 'harrek.proj.v1';
const PPS = 76;

const ICON = {
  eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3l18 18"/><path d="M10.6 6.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.3 4.3"/><path d="M6.4 6.9A17.4 17.4 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 3.4-.6"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>'
};

const S = {
  proj: null, t: 0, playing: false, sel: null, selKey: null, tab: 'layers',
  autoKey: true, hist: [], hi: -1, dirty: true, lastTs: 0, drag: null, saveTimer: 0
};

const cv = $('#stage');
const ctx = cv.getContext('2d');
let view = { w: 0, h: 0, dpr: 1, scale: 1, ox: 0, oy: 0 };
window.markDirty = () => { S.dirty = true; };

const esc = s => String(s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const selLayer = () => S.proj.layers.find(l => l.id === S.sel) || null;
const propSpec = (L, key) => ((TYPES[L.type] || { props: [] }).props.find(p => p.key === key) || { key: key, label: key, kind: 'num', min: 0, max: 1, step: 0.01 });
const propLabel = (L, key) => propSpec(L, key).label;

/* ---------- المشاهد ---------- */
function syncDur(p) { p.duration = Math.round(p.scenes.reduce((a, s) => a + s.dur, 0) * 100) / 100; }
function scStart(p, i) { let a = 0; for (let k = 0; k < i; k++) a += p.scenes[k].dur; return a; }
function scAt(p, t) {
  let acc = 0;
  for (let i = 0; i < p.scenes.length; i++) {
    const s = p.scenes[i];
    if (t < acc + s.dur || i === p.scenes.length - 1) return { i: i, sc: s, start: acc, local: clamp(t - acc, 0, s.dur) };
    acc += s.dur;
  }
  return { i: 0, sc: p.scenes[0], start: 0, local: 0 };
}
const curScene = () => S.proj.scenes[S.proj.selScene];
const lt = () => scAt(S.proj, S.t).local;
function initScenes(p) {
  if (!p.scenes || !p.scenes.length) {
    p.scenes = [{ id: uid(), name: 'مشهد 1', dur: p.duration || 8, layers: p.layers || [] }];
  }
  p.scenes.forEach((sc, i) => {
    if (!sc.id) sc.id = uid();
    if (!sc.name) sc.name = 'مشهد ' + (i + 1);
    sc.dur = Math.max(0.5, Math.round((sc.dur || 4) * 100) / 100);
    if (!sc.layers) sc.layers = [];
  });
  if (typeof p.selScene !== 'number' || !p.scenes[p.selScene]) p.selScene = 0;
  try { delete p.layers; } catch (e) { /* تجاهل */ }
  Object.defineProperty(p, 'layers', {
    configurable: true, enumerable: false,
    get: function () { return p.scenes[p.selScene].layers; },
    set: function (v) { p.scenes[p.selScene].layers = v; }
  });
  syncDur(p);
  return p;
}
function pickScene(i) {
  if (!S.proj.scenes[i]) return;
  stop();
  S.proj.selScene = i;
  S.sel = null; S.selKey = null;
  setT(scStart(S.proj, i), true);
  renderAll(); queueSave(); S.dirty = true;
}
function addScene(dup) {
  const cur = curScene();
  let layers;
  if (dup) {
    layers = JSON.parse(JSON.stringify(cur.layers));
    layers.forEach(L => { L.id = uid(); });
  } else {
    layers = cur.layers.filter(L => L.type === 'bg').map(L => { const c = JSON.parse(JSON.stringify(L)); c.id = uid(); c.anim = {}; return c; });
  }
  const sc = { id: uid(), name: 'مشهد ' + (S.proj.scenes.length + 1), dur: dup ? cur.dur : Math.min(8, Math.max(2, cur.dur)), layers: layers };
  S.proj.scenes.splice(S.proj.selScene + 1, 0, sc);
  syncDur(S.proj);
  S.proj.selScene = S.proj.scenes.indexOf(sc);
  layers.forEach(L => { if (L.type === 'image' && L.p.src) loadImage(L.p.src); });
  S.sel = layers.length ? layers[layers.length - 1].id : null;
  S.selKey = null;
  setT(scStart(S.proj, S.proj.selScene), true);
  renderAll(); snapshot(); toast(dup ? 'مشهد متكرر' : 'مشهد جديد');
}
function delScene() {
  if (S.proj.scenes.length < 2) { toast('لازم يفضل مشهد واحد على الأقل'); return; }
  const i = S.proj.selScene, sc = S.proj.scenes[i];
  if (sc.layers.some(L => L.type === 'audio')) { toast('فيه صوت في المشهد ده — انقله الأول'); return; }
  S.proj.scenes.splice(i, 1);
  syncDur(S.proj);
  S.proj.selScene = Math.max(0, i - 1);
  S.sel = null; S.selKey = null;
  setT(scStart(S.proj, S.proj.selScene), true);
  renderAll(); snapshot(); toast('المشهد اتشال');
}
function renameScene(i) {
  const s = S.proj.scenes[i];
  if (!s) return;
  openModal('<h3>اسم المشهد</h3><p class="sub">اسم قصير يبان على الشريط.</p>' +
    '<input id="scName" class="inp" value="' + esc(s.name) + '" maxlength="24">' +
    '<button class="mbtn primary" id="scOk">حفظ</button>');
  const ok = () => { s.name = ($('#scName').value || s.name).slice(0, 24); closeModal(); renderSceneBar(); renderTimeline(); queueSave(); };
  $('#scOk').onclick = ok;
  $('#scName').onkeydown = ev => { if (ev.key === 'Enter') ok(); };
}
function trScene(i) {
  const s = S.proj.scenes[i];
  if (!s) return;
  if (i === 0) { toast('أول مشهد ملهوش انتقال — بيبدأ زي ما هو'); return; }
  const cur = s.tr || { kind: 'none', dur: 0.4 };
  const opt = (k, l) => '<button class="mbtn ' + (cur.kind === k ? 'primary' : 'ghost') + '" data-trk="' + k + '">' + l + '</button>';
  openModal('<h3>انتقال لمشهد ' + (i + 1) + '</h3><p class="sub">بيتعمل في أول ثانية من المشهد ده.</p>' +
    '<div class="trk">' + opt('none', 'قطع') + opt('fade', 'تلاشي') + opt('slide', 'سحب') + opt('wipe', 'ستارة') + '</div>' +
    '<div class="mrow"><div class="grow">مدة الانتقال<div class="hint" id="trHint">' + (cur.dur || 0.4).toFixed(1) + ' ثانية</div></div>' +
    '<input id="trDur" class="inp" type="range" min="0.2" max="1.5" step="0.1" value="' + (cur.dur || 0.4) + '" style="width:130px;margin:0"></div>' +
    '<button class="mbtn primary" data-close>تم</button>');
  const setK = k => { s.tr = { kind: k, dur: Math.max(0.2, Math.min(1.5, parseFloat($('#trDur').value) || 0.4)) }; };
  $('#modal').querySelectorAll('[data-trk]').forEach(btn => btn.onclick = () => {
    setK(btn.dataset.trk);
    $('#modal').querySelectorAll('[data-trk]').forEach(x => x.classList.toggle('primary', x === btn) || x.classList.toggle('ghost', x !== btn));
    renderSceneBar(); renderTimeline(); S.dirty = true;
  });
  const dd = $('#trDur');
  if (dd) dd.oninput = e => { setK(s.tr ? s.tr.kind : 'fade'); $('#trHint').textContent = parseFloat(e.target.value).toFixed(1) + ' ثانية'; S.dirty = true; };
  const closeBtn = $('#modal').querySelector('[data-close]');
  if (closeBtn) closeBtn.addEventListener('click', () => { snapshot(); renderSceneBar(); });
}

function renderSceneBar() {
  const el = $('#sceneBar');
  if (!el) return;
  const TRN = { fade: 'تلاشي', slide: 'سحب', wipe: 'ستارة' };
  el.innerHTML = S.proj.scenes.map((s, i) =>
    '<button class="sc-chip' + (i === S.proj.selScene ? ' on' : '') + '" data-sc="' + i + '" title="' + esc(s.name) + '">' +
    '<b>' + (i + 1) + '</b><span>' + esc(s.name) + '</span><i>' + s.dur.toFixed(1) + 'ث</i>' +
    (i > 0 && trOf(s) ? '<em class="tr">⇄ ' + TRN[trOf(s).kind] + '</em>' : '') + '</button>').join('') +
    '<button class="sc-chip tool add" data-scact="add" title="مشهد جديد">+ مشهد</button>' +
    '<button class="sc-chip tool" data-scact="dup" title="تكرار المشهد">⧉</button>' +
    '<button class="sc-chip tool" data-scact="tr" title="انتقال المشهد">⇄</button>' +
    '<button class="sc-chip tool" data-scact="rename" title="اسم المشهد">✎</button>' +
    '<button class="sc-chip tool" data-scact="del" title="حذف المشهد">🗑</button>';
}

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

/* ---------- سجل التعديلات ---------- */
function snapshot() {
  if (!S.proj) return;
  const j = JSON.stringify(S.proj);
  if (S.hist[S.hi] === j) return;
  S.hist = S.hist.slice(0, S.hi + 1);
  S.hist.push(j);
  if (S.hist.length > 40) S.hist.shift();
  S.hi = S.hist.length - 1;
  updateHistBtns();
  queueSave();
}
function updateHistBtns() {
  $('#btnUndo').disabled = S.hi <= 0;
  $('#btnRedo').disabled = S.hi >= S.hist.length - 1;
}
function applyHist(i) {
  if (i < 0 || i >= S.hist.length) return;
  S.hi = i;
  S.proj = initScenes(JSON.parse(S.hist[i]));
  S.proj.layers.forEach(L => { if (L.type === 'image' && L.p.src) loadImage(L.p.src); });
  if (!S.proj.layers.find(l => l.id === S.sel)) S.sel = S.proj.layers.length ? S.proj.layers[S.proj.layers.length - 1].id : null;
  S.selKey = null;
  updateHistBtns(); renderAll(); queueSave(); S.dirty = true;
}
function undo() { applyHist(S.hi - 1); }
function redo() { applyHist(S.hi + 1); }

/* ---------- حفظ محلي ---------- */
function queueSave() {
  clearTimeout(S.saveTimer);
  S.saveTimer = setTimeout(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S.proj)); } catch (e) { /* مساحة ممتلئة */ }
  }, 600);
}

/* ---------- الوقت والتشغيل ---------- */
function setT(t, quiet) {
  const wasT = S.t;
  S.t = clamp(t, 0, S.proj.duration);
  if (S.playing && typeof audioPlayFrom === 'function' && Math.abs(S.t - wasT) > 0.12) {
    audioPlayFrom(S.proj, S.t);
  }
  const sc = $('#scrub');
  if (sc.value !== String(S.t)) sc.value = S.t;
  $('#timeLabel').textContent = S.t.toFixed(1) + ' / ' + S.proj.duration.toFixed(1);
  const ph = $('#tlPlayhead');
  if (ph) ph.style.left = (S.t * PPS) + 'px';
  S.dirty = true;
  if (!quiet) renderInspector();
}
function play() {
  if (S.playing) return;
  if (S.t >= S.proj.duration - 0.001) S.t = 0;
  S.playing = true; S.lastTs = 0;
  if (typeof audioPlayFrom === 'function') audioPlayFrom(S.proj, S.t);
  $('#btnPlay').classList.add('on');
  S.dirty = true;
}
function stop() {
  S.playing = false;
  if (typeof audioStopAll === 'function') audioStopAll();
  $('#btnPlay').classList.remove('on');
  renderInspector();
}
function togglePlay() { S.playing ? stop() : play(); }

/* ---------- الرسم ---------- */
function resize() {
  const wrap = $('#stagewrap');
  const r = wrap.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.max(1, Math.round(r.width * dpr));
  cv.height = Math.max(1, Math.round(r.height * dpr));
  cv.style.width = r.width + 'px';
  cv.style.height = r.height + 'px';
  const s = Math.min(r.width / S.proj.w, r.height / S.proj.h);
  view = { w: r.width, h: r.height, dpr: dpr, scale: s, ox: (r.width - S.proj.w * s) / 2, oy: (r.height - S.proj.h * s) / 2 };
  S.dirty = true;
}

function drawStage() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, cv.width, cv.height);
  const k = view.scale * view.dpr;
  ctx.setTransform(k, 0, 0, k, view.ox * view.dpr, view.oy * view.dpr);
  drawProject(ctx, S.proj, S.t);

  const L = selLayer();
  if (L && L.type !== 'bg') {
    const P = evaluate(L, lt());
    const b = layerBounds(L, P);
    ctx.save();
    ctx.translate(P.x, P.y);
    if (P.rot) ctx.rotate((P.rot * Math.PI) / 180);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2 / view.scale;
    ctx.setLineDash([9 / view.scale, 7 / view.scale]);
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.restore();
  }
}

function loop(ts) {
  if (S.playing) {
    const dt = S.lastTs ? (ts - S.lastTs) / 1000 : 0;
    S.lastTs = ts;
    let t = S.t + dt;
    if (t >= S.proj.duration) { t = S.proj.duration; setT(t, true); stop(); }
    else setT(t, true);
    S.dirty = true;
  } else {
    S.lastTs = 0;
  }
  if (S.dirty) { S.dirty = false; drawStage(); }
  requestAnimationFrame(loop);
}

/* ---------- التبويبات ---------- */
function setTab(name) {
  S.tab = name;
  $$('#tabs .tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  $$('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === name));
  if (name === 'time') renderTimeline();
}

/* ---------- الطبقات ---------- */
function renderLayers() {
  const el = $('#layersPanel');
  const list = S.proj.layers.slice().reverse();
  let aud = null;
  S.proj.scenes.forEach((s, i) => { if (i !== S.proj.selScene) s.layers.forEach(L => { if (L.type === 'audio' && !aud) aud = { i: i, L: L }; }); });
  const note = aud ? '<div class="scene-aud" data-go="' + aud.i + '">🎵 الصوت شغال على المشروع كله: ' + esc(aud.L.name) + ' · من المشهد ' + (aud.i + 1) + '</div>' : '';
  if (!list.length) {
    el.innerHTML = note + '<div class="empty">المشهد ده فاضي.<br>اضغط <b>+ خلفية</b> أو <b>+ شخصية</b> من الشريط اللي فوق.</div>';
    return;
  }
  el.innerHTML = note + list.map(L => {
    const n = totalKeys(L);
    return '<div class="layer-row ' + (L.id === S.sel ? 'sel' : '') + '" data-id="' + L.id + '">' +
      '<button class="mini-btn ' + (L.visible === false ? 'off' : '') + '" data-act="vis">' + (L.visible === false ? ICON.eyeOff : ICON.eye) + '</button>' +
      '<span class="ty">' + (TYPES[L.type] || { label: '…' }).label + '</span>' +
      '<span class="nm">' + esc(L.name) + '</span>' +
      (n ? '<span class="mini"><i style="left:0;width:' + Math.min(100, n * 6) + '%"></i></span>' : '') +
      '<button class="mini-btn" data-act="up">' + ICON.up + '</button>' +
      '<button class="mini-btn" data-act="down">' + ICON.down + '</button>' +
      '</div>';
  }).join('');
}

/* ---------- التايم لاين ---------- */
function renderTimeline() {
  const L = selLayer();
  const dur = S.proj.duration;
  const inner = $('#tlInner');
  inner.style.width = Math.max(260, dur * PPS + 34) + 'px';

  let rh = '';
  const step = dur > 30 ? 5 : dur > 14 ? 2 : 1;
  for (let t = 0; t <= dur + 0.001; t += step) {
    rh += '<div class="tick" style="left:' + (t * PPS) + 'px">' + t + 's</div>';
  }
  $('#tlRuler').innerHTML = rh;

  const scEl = $('#tlScenes');
  if (scEl) {
    let acc = 0, hs = '';
    S.proj.scenes.forEach((s, i) => {
      hs += '<div class="tl-sc' + (i === S.proj.selScene ? ' on' : '') + '" data-sc="' + i + '" style="left:' + (acc * PPS) + 'px;width:' + (s.dur * PPS) + 'px">' + (i + 1) + '</div>';
      acc += s.dur;
    });
    scEl.innerHTML = hs;
  }
  const off = scStart(S.proj, S.proj.selScene);

  if (!L) {
    $('#tlLabels').innerHTML = '<div class="tl-label head">—</div>';
    $('#tlRows').innerHTML = '';
    $('#tlPlayhead').style.left = (S.t * PPS) + 'px';
    return;
  }

  const rows = [{ type: 'layer', label: L.name }];
  animProps(L).forEach(p => rows.push({ type: 'prop', prop: p, label: propLabel(L, p) }));

  let lh = '<div class="tl-label head">الخاصية</div>';
  let rw = '';
  rows.forEach((r, i) => {
    lh += '<div class="tl-label ' + (r.type === 'prop' ? 'has-keys' : '') + '">' + esc(r.label) + '</div>';
    rw += '<div class="tl-row ' + (i % 2 ? 'alt' : '') + '"><div class="track"></div>';
    if (r.type === 'layer' && L.type === 'audio') {
      const rec = (typeof AUDIO !== 'undefined') ? AUDIO.get(L.p.src) : null;
      if (rec) {
        const rr = audioRange(L, rec);
        const x = rr.start * PPS, w = Math.max(8, rr.len * PPS);
        rw += '<div style="position:absolute;left:' + x + 'px;top:3px;height:22px;width:' + w + 'px;background:#22304d;border-radius:5px;overflow:hidden">' +
          '<canvas data-wave="1" width="' + Math.round(w) + '" height="22" style="width:100%;height:100%;display:block"></canvas></div>';
      }
    }
    if (r.type === 'prop') {
      (L.anim[r.prop] || []).forEach(k => {
        const sel = S.selKey && S.selKey.prop === r.prop && Math.abs(S.selKey.t - k.t) < 0.03;
        rw += '<div class="kf ' + (sel ? 'sel' : '') + '" data-prop="' + r.prop + '" data-t="' + k.t + '" style="left:' + ((off + k.t) * PPS) + 'px"></div>';
      });
    }
    rw += '</div>';
  });
  if (rows.length === 1) {
    rw += '<div class="empty" style="position:absolute;left:0;right:0;top:34px">مفيش حركة على الطبقة دي.<br>افتح <b>الخصائص</b> وحرّك أي سلايدر عند ثانية مختلفة، أو اضغط ◆ جنب الخاصية.</div>';
  }
  $('#tlLabels').innerHTML = lh;
  $('#tlRows').innerHTML = rw;
  if (L.type === 'audio' && typeof AUDIO !== 'undefined') {
    const rec = AUDIO.get(L.p.src);
    const cv = $('#tlRows').querySelector('canvas[data-wave]');
    if (rec && cv) {
      const g = cv.getContext('2d');
      const rr = audioRange(L, rec);
      const n = cv.width, pk = rec.peaks, total = pk.length;
      const from = Math.floor((rr.offset / rec.dur) * total);
      const to = Math.ceil(((rr.offset + rr.len) / rec.dur) * total);
      g.clearRect(0, 0, n, cv.height);
      g.fillStyle = '#63e6a8';
      for (let x = 0; x < n; x++) {
        const idx = Math.min(total - 1, from + Math.floor((x / n) * Math.max(1, to - from)));
        const v = pk[idx] || 0;
        const h = Math.max(1, v * (cv.height - 2));
        g.fillRect(x, (cv.height - h) / 2, 1, h);
      }
    }
  }
  $('#tlPlayhead').style.left = (S.t * PPS) + 'px';
}

/* ---------- الخصائص ---------- */
function renderInspector() {
  const L = selLayer();
  const head = $('#propsHead'), body = $('#propsBody');
  if (!L) {
    head.innerHTML = '';
    body.innerHTML = '<div class="empty">اختار طبقة من <b>الطبقات</b>، أو زوّد واحدة من الشريط اللي فوق.</div>';
    return;
  }
  head.innerHTML =
    '<input class="nm" id="layerName" value="' + esc(L.name) + '" />' +
    '<button class="mini-btn" data-act="dup" style="width:auto;padding:0 8px;font-size:11px">نسخة</button>' +
    '<button class="mini-btn danger" data-act="del" style="width:auto;padding:0 8px;font-size:11px">حذف</button>';

  let html = '';
  if (S.selKey && L.anim[S.selKey.prop]) {
    const pr = propSpec(L, S.selKey.prop);
    const k = (L.anim[S.selKey.prop] || []).find(x => Math.abs(x.t - S.selKey.t) < 0.03);
    if (k) {
      html += '<div class="key-info">مفتاح «' + esc(pr.label) + '» = ' + round2(k.v) + (pr.unit || '') + ' عند ' + k.t + ' ث' +
        '<select id="kfEase">' + EASE_LABELS.map(([v, l]) => '<option value="' + v + '"' + ((k.e || 'inout') === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
        '<button class="mini-btn danger" data-act="delkey" style="width:auto;padding:0 7px;font-size:11px">حذف</button></div>';
    }
  }

  if (L.type === 'char') {
    html += '<div class="group-title">أوضاع حركة جاهزة</div><div class="chips">' +
      Object.keys(POSES).map(k => '<button class="chip" data-act="pose" data-pose="' + k + '">' + POSES[k].label + '</button>').join('') +
      '</div>';
  }
  if (totalKeys(L) > 0) {
    html += '<div class="chips"><button class="chip danger" data-act="clear">امسح كل الحركة</button></div>';
  }

  const groups = [];
  const T = TYPES[L.type] || { props: [] };
  T.props.forEach(pr => {
    const gi = pr.group || 'التحويل';
    let g = groups.find(x => x.name === gi);
    if (!g) { g = { name: gi, rows: [] }; groups.push(g); }
    g.rows.push(pr);
  });

  groups.forEach(g => {
    html += '<div class="group-title">' + esc(g.name) + '</div>';
    g.rows.forEach(pr => {
      const anim = (L.anim[pr.key] || []).length > 0;
      const val = anim ? valueAt(L, pr.key, lt()) : L.p[pr.key];
      const hasKey = keyIdxAt(L, pr.key, lt()) >= 0;
      html += '<div class="row ' + (anim ? 'anim' : '') + '" data-prop="' + pr.key + '">';
      if (pr.kind === 'num') {
        html += '<div class="rowhead"><span class="lbl">' + esc(pr.label) + '</span>' +
          '<span class="val">' + round2(val) + (pr.unit || '') + '</span>' +
          '<button class="keybtn ' + (hasKey ? 'on' : '') + '" data-act="key">◆</button></div>' +
          '<input type="range" min="' + pr.min + '" max="' + pr.max + '" step="' + pr.step + '" value="' + val + '" />';
      } else if (pr.kind === 'color') {
        html += '<div class="rowhead"><span class="lbl">' + esc(pr.label) + '</span></div>' +
          '<input type="color" value="' + (val || '#ffffff') + '" />';
      } else if (pr.kind === 'text') {
        html += '<div class="rowhead"><span class="lbl">' + esc(pr.label) + '</span></div>' +
          '<textarea>' + esc(val || '') + '</textarea>';
      } else if (pr.kind === 'select') {
        html += '<div class="rowhead"><span class="lbl">' + esc(pr.label) + '</span></div>' +
          '<select>' + pr.options.map(o => '<option value="' + o[0] + '"' + (String(val) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
      }
      html += '</div>';
    });
  });
  body.innerHTML = html;
}

/* ---------- تغيير خاصية ---------- */
function setProp(L, key, v) {
  const anim = (L.anim[key] || []).length > 0;
  if (!anim) { L.p[key] = v; return; }
  if (S.autoKey || keyIdxAt(L, key, lt()) >= 0) setKey(L, key, lt(), v);
}

function findPropByKey(L, key) { return propSpec(L, key); }

/* ---------- إضافة طبقات ---------- */
function addLayer(type, opts) {
  const L = newLayer(type, S.proj, opts || {});
  const at = S.proj.layers.length;
  S.proj.layers.push(L);
  S.sel = L.id;
  S.selKey = null;
  snapshot();
  setTab('props');
  renderAll();
  toast('اتضافت: ' + L.name);
}

function pickKind(type, title, options, cb) {
  openModal('<h3>' + title + '</h3><p class="sub">اختار النوع</p><div class="chips">' +
    options.map(o => '<button class="chip" data-kind="' + o[0] + '">' + o[1] + '</button>').join('') +
    '</div><button class="mbtn ghost" data-close>إلغاء</button>');
  $('#modal').addEventListener('click', e => {
    const b = e.target.closest('[data-kind]');
    if (!b) return;
    closeModal();
    cb(b.dataset.kind);
  }, { once: false });
}

/* ---------- المودالات ---------- */
function openModal(html) {
  $('#modal').innerHTML = html;
  $('#modalBack').hidden = false;
  $('#modal').onclick = e => { if (e.target.closest('[data-close]')) closeModal(); };
}
function closeModal() { $('#modalBack').hidden = true; $('#modal').innerHTML = ''; }

function chunkReady(name) { return typeof _chunkDone !== 'undefined' && !!_chunkDone[name]; }
function withChunk(name, title, fn) {
  if (chunkReady(name)) { fn(); return; }
  openModal('<h3>' + title + '</h3><p class="sub">بيتحمّل…</p>');
  loadChunk(name).then(() => { fn(); }).catch(() => {
    openModal('<h3>الحاجة دي مش جاية</h3><p class="sub">يمكن النت فصل. جرّب تاني بعد لحظة.</p><button class="mbtn primary" data-close>تمام</button>');
  });
}

function showSfx() {
  registerAllSfx();
  openModal('<h3>مكتبة مؤثرات</h3><p class="sub">أصوات قصيرة جاهزة، بتتحط كطبقة صوت عادية تقدر تشيلها أو تحركها أو تغيّر مستواها. بتتحط عند المكان اللي واقف عليه المؤشر.</p><div class="tpl">' +
    SFX_DEFS.map(s => '<button data-sfx="' + s.id + '"><b>' + s.name + '</b><span>' + s.desc + '</span></button>').join('') +
    '</div><button class="mbtn ghost" data-close>إغلاق</button>');
  $('#modal').querySelectorAll('[data-sfx]').forEach(btn => btn.onclick = () => {
    addSfxLayer(btn.dataset.sfx);
    closeModal();
  });
}

function addSfxLayer(kind) {
  const rec = registerSfx(kind);
  if (!rec) { toast('المؤثر مش جاهز على الجهاز ده'); return; }
  const def = SFX_DEFS.find(d => d.id === kind) || { name: kind };
  const at = Math.round(S.t * 10) / 10;
  addLayer('audio', { p: { src: 'sfx:' + kind, in: at, dur: Math.round(rec.dur * 10) / 10, offset: 0, volume: 1, mute: '0' }, name: 'مؤثر · ' + def.name });
  toast('المؤثر اتحط عند ' + at.toFixed(1) + ' ث');
}

function showTemplates() {
  openModal('<h3>قوالب جاهزة</h3><p class="sub">افتح قالب وهتلاقي الحركة كلها مفاتيح تقدر تعدّلها — ولو فيه صوت مرفوع، المشهد بيمتد على قد الصوت لوحده.</p><div class="tpl">' +
    TEMPLATES.map(t => '<button data-tpl="' + t.key + '"><b>' + t.name + '</b><span>' + t.desc + '</span></button>').join('') +
    '</div><button class="mbtn ghost" data-close>إغلاق</button>');
  $('#modal').querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => {
    const t = TEMPLATES.find(x => x.key === b.dataset.tpl);
    /* القالب بيتحط في المشهد الحالي، ولو فيه صوت والمشروع مشهد واحد بيمتد على قد الصوت */
    const aud = allAudioLayers(S.proj).find(L => L.type === 'audio' && AUDIO.get(L.p.src));
    const keep = aud ? JSON.parse(JSON.stringify(aud)) : null;
    const audDur = aud ? AUDIO.get(aud.p.src).dur : 0;
    const np = t.make();
    const tplDur = np.duration || 8;
    const sc = curScene();
    let target = sc.dur;
    if (keep && audDur > 0.5 && S.proj.scenes.length === 1) target = Math.max(3, Math.min(180, Math.round(audDur * 10) / 10));
    const k = target / tplDur;
    np.layers.forEach(L => {
      Object.keys(L.anim || {}).forEach(prop => {
        (L.anim[prop] || []).forEach(key => { key.t = Math.round(key.t * k * 100) / 100; });
      });
    });
    sc.dur = target;
    sc.layers = np.layers;
    if (keep && audDur > 0.5 && S.proj.scenes.length === 1) {
      keep.p.in = 0;
      keep.p.dur = target;
      sc.layers.unshift(keep);
    }
    syncDur(S.proj);
    S.proj.layers.forEach(L => { if (L.type === 'image' && L.p.src) loadImage(L.p.src); });
    S.sel = S.proj.layers[S.proj.layers.length - 1].id;
    S.selKey = null;
    const st = scStart(S.proj, S.proj.selScene);
    closeModal(); snapshot(); renderAll(); setT(st); play();
  });
}

function showHelp() {
  openModal('<h3>إزاي تشتغل في دقيقة</h3><p class="sub">كل حاجة بتتحفظ لوحدها على تليفونك.</p><ol class="steps">' +
    '<li>زوّد <b>خلفية</b> من الشريط اللي فوق، وبعدها <b>شخصية</b> أو <b>عنصر</b>.</li>' +
    '<li>افتح تبويب <b>الخصائص</b> وغيّر مكان الشخصية بالضغط على ◆ جنب «س» أو «ص» عشان تسجّل مفتاح عند الوقت الحالي.</li>' +
    '<li>حرّك المؤشر في التايم لاين لثانية تانية، وغيّر المكان تاني — هيبقى فيه مفتاحين والنظام بينعّم الحركة بينهم.</li>' +
    '<li>على الشخصية فيه <b>أوضاع جاهزة</b> (مشي، جري، بيوحّي، نطة، كلام) بتتحول لمفاتيح تقدر تعدّلها.</li>' +
    '<li>اضغط <b>تصدير</b> واختار الجودة، وسيب الشاشة مفتوحة لحد ما الفيديو يخلص.</li>' +
    '</ol><button class="mbtn primary" data-close>تمام</button>');
}

function showMenu() {
  const p = S.proj;
  openModal('<h3>المشروع</h3><p class="sub">' + esc(p.name) + ' · ' + p.w + '×' + p.h + ' · ' + p.duration + ' ثانية</p>' +
    '<div class="mrow"><div class="grow">المقاس<div class="hint">نسبة الشاشة</div></div>' +
    '<div class="seg" style="margin:0;width:190px"><button data-ratio="9:16" class="' + (p.w === 1080 && p.h === 1920 ? 'on' : '') + '">9:16</button>' +
    '<button data-ratio="1:1" class="' + (p.w === 1080 && p.h === 1080 ? 'on' : '') + '">1:1</button>' +
    '<button data-ratio="16:9" class="' + (p.w === 1920 && p.h === 1080 ? 'on' : '') + '">16:9</button></div></div>' +
    '<div class="mrow"><div class="grow">المدة<div class="hint">' + p.duration + ' ثانية</div></div>' +
    '<input type="range" id="mDur" min="2" max="30" step="1" value="' + p.duration + '" style="width:130px" /></div>' +
    '<button class="mbtn" data-act="tpl">قوالب جاهزة</button>' +
    '<button class="mbtn" data-act="new">مشروع جديد فاضي</button>' +
    '<button class="mbtn" data-act="save">حفظ ملف المشروع (JSON)</button>' +
    '<button class="mbtn" data-act="open">فتح ملف مشروع</button>' +
    '<button class="mbtn" data-act="png">تصدير صورة PNG للحظة الحالية</button>' +
    '<button class="mbtn" data-act="help">دليل سريع</button>' +
    '<button class="mbtn ghost" data-close>إغلاق</button>');

  const m = $('#modal');
  m.querySelectorAll('[data-ratio]').forEach(b => b.onclick = () => {
    const r = b.dataset.ratio;
    const d = r === '1:1' ? [1080, 1080] : r === '16:9' ? [1920, 1080] : [1080, 1920];
    const kx = d[0] / p.w, ky = d[1] / p.h;
    p.w = d[0]; p.h = d[1];
    p.scenes.forEach(s => s.layers.forEach(L => { L.p.x = Math.round(L.p.x * kx); L.p.y = Math.round(L.p.y * ky); }));
    closeModal(); resize(); snapshot(); renderAll(); setT(S.t);
  });
  m.querySelector('#mDur').oninput = e => {
    const v = Math.max(1, Math.min(120, parseInt(e.target.value, 10) || 1));
    curScene().dur = v;
    syncDur(p);
    $('#scrub').max = p.duration;
    e.target.parentElement.querySelector('.hint').textContent = 'المشهد: ' + v + ' ثانية';
    setT(Math.min(S.t, p.duration)); renderTimeline(); renderSceneBar();
  };
  m.querySelector('#mDur').onchange = () => snapshot();
  m.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
    const a = b.dataset.act;
    if (a === 'tpl') { closeModal(); withChunk('templates', 'قوالب جاهزة', () => showTemplates()); }
    if (a === 'help') { closeModal(); showHelp(); }
    if (a === 'new') {
      S.proj = initScenes(baseProject('مشروعي', '9:16', 8));
      S.sel = null; S.selKey = null; S.t = 0;
      closeModal(); resize(); snapshot(); renderAll(); setT(0);
      toast('مشروع جديد — ابدأ بخلفية');
    }
    if (a === 'save') { downloadJSON(); closeModal(); }
    if (a === 'open') { $('#fileProj').click(); closeModal(); }
    if (a === 'png') { exportPNG(); closeModal(); }
  });
}

/* ---------- ملفات ---------- */
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
function downloadJSON() {
  const blob = new Blob([JSON.stringify(S.proj)], { type: 'application/json' });
  download(blob, 'harrek-' + Date.now() + '.json');
  toast('المشروع اتحفظ كملف');
}

/* ---------- الأحداث ---------- */
function bind() {
  const sb = $('#sceneBar');
  if (sb) sb.addEventListener('click', e => {
    const act = e.target.closest('[data-scact]');
    if (act) {
      const a = act.dataset.scact;
      if (a === 'add') addScene(false);
      if (a === 'dup') addScene(true);
      if (a === 'del') delScene();
      if (a === 'rename') renameScene(S.proj.selScene);
      if (a === 'tr') trScene(S.proj.selScene);
      return;
    }
    const chip = e.target.closest('[data-sc]');
    if (chip) pickScene(parseInt(chip.dataset.sc, 10));
  });
  $('#layersPanel').addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { pickScene(parseInt(g.dataset.go, 10)); }
  });
  $('#btnPlay').onclick = togglePlay;
  $('#btnExport').onclick = () => withChunk('exporter', 'تصدير', () => showExport());
  $('#btnUndo').onclick = undo;
  $('#btnRedo').onclick = redo;
  $('#btnMenu').onclick = showMenu;
  $('#scrub').oninput = e => { stop(); setT(parseFloat(e.target.value)); };

  $$('#tabs .tab').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  $('#sheetToggle').onclick = () => {
    const sh = document.querySelector('.sheet');
    sh.classList.toggle('min');
    const min = sh.classList.contains('min');
    $('#sheetToggle').style.transform = min ? 'rotate(180deg)' : '';
    setTimeout(resize, 200);
  };
  $('#autoKeyBtn').onclick = () => {
    S.autoKey = !S.autoKey;
    $('#autoKeyBtn').classList.toggle('off', !S.autoKey);
    $('#autoKeyBtn').textContent = 'تلقائي: ' + (S.autoKey ? 'مفعّل' : 'مقفول');
  };

  $$('#addbar .add-btn').forEach(b => b.onclick = () => {
    const t = b.dataset.add;
    if (t === 'prop') {
      withChunk('library', 'عناصر', () => pickKind('prop', 'عنصر جديد', TYPES.prop.props.find(p => p.key === 'kind').options, k => addLayer('prop', { p: { kind: k }, name: kindName(k) })));
    } else if (t === 'bg') {
      withChunk('library', 'خلفيات', () => pickKind('bg', 'خلفية جديدة', TYPES.bg.props.find(p => p.key === 'kind').options, k => addLayer('bg', { p: { kind: k }, name: kindName(k) })));
    } else if (t === 'image') {
      $('#fileImg').click();
    } else if (t === 'audio') {
      withChunk('audio', 'صوت', () => $('#fileAud').click());
    } else if (t === 'sfx') {
      withChunk('audio', 'مكتبة مؤثرات', () => showSfx());
    } else if (t === 'shape') {
      pickKind('shape', 'شكل جديد', TYPES.shape.props.find(p => p.key === 'kind').options, k => addLayer('shape', { p: { kind: k }, name: kindName(k) }));
    } else {
      addLayer(t, {});
    }
  });

  $('#fileImg').onchange = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const max = 1400;
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const src = c.toDataURL('image/jpeg', 0.86);
        loadImage(src);
        addLayer('image', { p: { src: src, ratio: c.width / c.height, w: Math.min(S.proj.w * 0.8, c.width) }, name: 'صورة' });
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  };

  $('#fileAud').onchange = async e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    toast('بيتقرأ الصوت…');
    try {
      const buf = await decodeAudioFile(f);
      const id = uid();
      registerAudio(id, f.name, buf, f);
      idbSave(id, f.name, f);
      const adur = Math.round(buf.duration * 10) / 10;
      if (adur > S.proj.duration + 0.2) {
        const last = S.proj.scenes[S.proj.scenes.length - 1];
        last.dur = Math.round((last.dur + (adur - S.proj.duration)) * 100) / 100;
        syncDur(S.proj);
      }
      addLayer('audio', { p: { src: id, in: 0, dur: adur, offset: 0, volume: 1, mute: '0' }, name: 'صوت · ' + f.name.slice(0, 18) });
      toast('المدة اتظبطت على طول الصوت: ' + adur + ' ث');
    } catch (err) {
      openModal('<h3>الملف مش مقروء</h3><p class="sub">جرّب mp3 أو wav أو m4a.</p><button class="mbtn primary" data-close>تمام</button>');
    }
  };

  $('#fileProj').onchange = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(r.result);
        if (!p.w || (!p.layers && !p.scenes)) throw new Error('bad');
        S.proj = initScenes(p);
        loadChunk('library').then(() => { S.dirty = true; renderAll(); }).catch(() => {});
        S.proj.layers.forEach(L => { if (L.type === 'image' && L.p.src) loadImage(L.p.src); });
        S.sel = S.proj.layers.length ? S.proj.layers[S.proj.layers.length - 1].id : null;
        S.selKey = null;
        setT(scStart(S.proj, S.proj.selScene), true);
        resize(); snapshot(); renderAll(); setT(S.t);
        toast('المشروع اتفتح');
      } catch (err) { toast('الملف مش مشروع حرّك'); }
    };
    r.readAsText(f);
  };

  $('#layersPanel').addEventListener('click', e => {
    const row = e.target.closest('.layer-row');
    if (!row) return;
    const L = S.proj.layers.find(l => l.id === row.dataset.id);
    if (!L) return;
    const act = e.target.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'vis') { L.visible = L.visible === false; S.dirty = true; renderLayers(); snapshot(); }
      if (a === 'up' || a === 'down') {
        const i = S.proj.layers.indexOf(L);
        const j = a === 'up' ? i + 1 : i - 1;
        if (j >= 0 && j < S.proj.layers.length) {
          S.proj.layers[i] = S.proj.layers[j];
          S.proj.layers[j] = L;
          snapshot(); renderLayers(); S.dirty = true;
        }
      }
      return;
    }
    S.sel = L.id; S.selKey = null;
    renderLayers(); renderInspector(); renderTimeline(); setTab('props'); S.dirty = true;
  });

  $('#propsHead').addEventListener('input', e => {
    const L = selLayer(); if (!L) return;
    if (e.target.id === 'layerName') { L.name = e.target.value; renderLayers(); renderTimeline(); }
  });
  $('#propsHead').addEventListener('click', e => {
    const L = selLayer(); if (!L) return;
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'del') {
      S.proj.layers = S.proj.layers.filter(x => x.id !== L.id);
      S.sel = S.proj.layers.length ? S.proj.layers[S.proj.layers.length - 1].id : null;
      S.selKey = null;
      snapshot(); renderAll(); S.dirty = true;
      toast('اتحذفت');
    }
    if (act.dataset.act === 'dup') {
      const c = JSON.parse(JSON.stringify(L));
      c.id = uid(); c.name = L.name + ' 2';
      c.p.x = (L.p.x || 0) + 40; c.p.y = (L.p.y || 0) + 40;
      S.proj.layers.splice(S.proj.layers.indexOf(L) + 1, 0, c);
      S.sel = c.id;
      snapshot(); renderAll(); S.dirty = true;
    }
  });

  $('#propsBody').addEventListener('input', e => {
    const L = selLayer(); if (!L) return;
    const row = e.target.closest('.row');
    if (!row) return;
    const key = row.dataset.prop;
    const pr = findPropByKey(L, key);
    let v;
    if (e.target.type === 'range') v = parseFloat(e.target.value);
    else if (e.target.type === 'color') v = e.target.value;
    else if (e.target.tagName === 'TEXTAREA') v = e.target.value;
    else if (e.target.tagName === 'SELECT') v = e.target.value;
    else return;
    setProp(L, key, v);
    if (e.target.type === 'range') {
      const vEl = row.querySelector('.val');
      if (vEl) vEl.textContent = round2(v) + (pr.unit || '');
      row.classList.toggle('anim', (L.anim[key] || []).length > 0);
    }
    S.dirty = true;
  });
  $('#propsBody').addEventListener('change', e => {
    const L = selLayer(); if (!L) return;
    const row = e.target.closest('.row');
    if (!row) return;
    const key = row.dataset.prop;
    if (e.target.type === 'range' || e.target.type === 'color' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
      setProp(L, key, e.target.type === 'range' ? parseFloat(e.target.value) : e.target.value);
      if (key === 'preset' && typeof LOOKS !== 'undefined' && LOOKS[e.target.value]) {
        Object.assign(L.p, LOOKS[e.target.value]);
      }
      snapshot(); renderTimeline(); renderInspector();
    }
  });
  $('#propsBody').addEventListener('click', e => {
    const L = selLayer(); if (!L) return;
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'key') {
      const row = act.closest('.row');
      const key = row.dataset.prop;
      if (keyIdxAt(L, key, lt()) >= 0) { removeKey(L, key, lt()); toast('المفتاح اتشال'); }
      else {
        const cur = (L.anim[key] || []).length ? valueAt(L, key, lt()) : L.p[key];
        setKey(L, key, lt(), cur);
        toast('مفتاح عند ' + S.t.toFixed(2) + ' ث');
      }
      snapshot(); renderInspector(); renderTimeline(); S.dirty = true;
    }
    if (a === 'pose') {
      const fn = POSES[act.dataset.pose];
      if (fn) { fn.run(L, S.proj.duration); snapshot(); renderInspector(); renderTimeline(); S.dirty = true; toast('وضع: ' + fn.label); }
    }
    if (a === 'clear') { clearAnim(L); snapshot(); renderInspector(); renderTimeline(); S.dirty = true; toast('الحركة اتمسحت'); }
    if (a === 'delkey' && S.selKey) {
      removeKey(L, S.selKey.prop, S.selKey.t);
      S.selKey = null;
      snapshot(); renderInspector(); renderTimeline(); S.dirty = true;
    }
  });
  $('#propsBody').addEventListener('change', e => {
    if (e.target.id !== 'kfEase') return;
    const L = selLayer();
    if (!L || !S.selKey) return;
    const k = (L.anim[S.selKey.prop] || []).find(x => Math.abs(x.t - S.selKey.t) < 0.03);
    if (k) { k.e = e.target.value; snapshot(); S.dirty = true; }
  });

  /* التايم لاين */
  const sc = $('#tlScroll');
  sc.addEventListener('pointerdown', e => {
    const scChip = e.target.closest('.tl-sc');
    if (scChip) { pickScene(parseInt(scChip.dataset.sc, 10)); return; }
    const L = selLayer();
    const inner = $('#tlInner').getBoundingClientRect();
    const kf = e.target.closest('.kf');
    if (kf && L) {
      const prop = kf.dataset.prop;
      const arr = L.anim[prop] || [];
      const k = arr.find(x => Math.abs(x.t - parseFloat(kf.dataset.t)) < 0.02);
      if (!k) return;
      S.selKey = { prop: prop, t: k.t };
      S.drag = { kind: 'kf', k: k, prop: prop, inner: inner };
      sc.setPointerCapture(e.pointerId);
      renderInspector();
      return;
    }
    stop();
    const t = clamp((e.clientX - inner.left) / PPS, 0, S.proj.duration);
    setT(snapT(t));
    S.drag = { kind: 'scrub', inner: inner };
    sc.setPointerCapture(e.pointerId);
  });
  sc.addEventListener('pointermove', e => {
    if (!S.drag) return;
    if (S.drag.kind === 'scrub') {
      const t = clamp((e.clientX - S.drag.inner.left) / PPS, 0, S.proj.duration);
      setT(snapT(t));
    } else if (S.drag.kind === 'kf') {
      const t = clamp(snapT((e.clientX - S.drag.inner.left) / PPS - scStart(S.proj, S.proj.selScene)), 0, curScene().dur);
      S.drag.k.t = t;
      S.selKey = { prop: S.drag.prop, t: t };
      S.dirty = true;
      renderTimeline();
    }
  });
  sc.addEventListener('pointerup', e => {
    if (S.drag && S.drag.kind === 'kf') {
      const L = selLayer();
      if (L && L.anim[S.drag.prop]) L.anim[S.drag.prop].sort((a, b) => a.t - b.t);
      snapshot(); renderTimeline(); renderInspector();
    }
    S.drag = null;
  });
  sc.addEventListener('pointercancel', () => { S.drag = null; });

  /* المسرح: سحب الطبقة المختارة */
  let startPt = null;
  cv.addEventListener('pointerdown', e => {
    const pt = stagePoint(e);
    const L = selLayer();
    cv.setPointerCapture(e.pointerId);
    startPt = { x: e.clientX, y: e.clientY, px: pt.x, py: pt.y, moved: false };
    if (L) {
      const P = evaluate(L, S.t);
      S.drag = { kind: 'move', L: L, ox: (P.x || 0) - pt.x, oy: (P.y || 0) - pt.y, x0: P.x || 0, y0: P.y || 0 };
      stop();
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!startPt) return;
    if (Math.abs(e.clientX - startPt.x) + Math.abs(e.clientY - startPt.y) > 6) startPt.moved = true;
    if (!S.drag || S.drag.kind !== 'move') return;
    const pt = stagePoint(e);
    const L = S.drag.L;
    setProp(L, 'x', Math.round(pt.x + S.drag.ox));
    setProp(L, 'y', Math.round(pt.y + S.drag.oy));
    S.dirty = true;
    renderInspectorValues();
  });
  cv.addEventListener('pointerup', e => {
    if (startPt && !startPt.moved) {
      const pt = stagePoint(e);
      const hit = pickLayer(pt);
      S.sel = hit ? hit.id : null;
      S.selKey = null;
      renderLayers(); renderInspector(); renderTimeline(); setTab(hit ? 'props' : S.tab);
    } else if (S.drag && S.drag.kind === 'move') {
      snapshot(); renderInspector();
    }
    S.drag = null; startPt = null;
    S.dirty = true;
  });

  window.addEventListener('resize', () => { resize(); });
  window.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    if (e.code === 'ArrowLeft') { stop(); setT(S.t + 0.1); }
    if (e.code === 'ArrowRight') { stop(); setT(S.t - 0.1); }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && S.playing) stop(); });
}

function renderInspectorValues() {
  const L = selLayer(); if (!L) return;
  $$('#propsBody .row').forEach(row => {
    const key = row.dataset.prop;
    const pr = findPropByKey(L, key);
    const anim = (L.anim[key] || []).length > 0;
    const v = anim ? valueAt(L, key, lt()) : L.p[key];
    const vEl = row.querySelector('.val');
    const inp = row.querySelector('input[type=range]');
    if (vEl && pr.kind === 'num') vEl.textContent = round2(v) + (pr.unit || '');
    if (inp && document.activeElement !== inp) inp.value = v;
  });
}

function stagePoint(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left - view.ox) / view.scale, y: (e.clientY - r.top - view.oy) / view.scale };
}

function pickLayer(pt) {
  for (let i = S.proj.layers.length - 1; i >= 0; i--) {
    const L = S.proj.layers[i];
    if (L.visible === false || L.type === 'bg') continue;
    const P = evaluate(L, lt());
    const b = layerBounds(L, P);
    if (Math.abs(pt.x - (P.x || 0)) <= b.w / 2 && Math.abs(pt.y - (P.y || 0)) <= b.h / 2) return L;
  }
  return null;
}

function kindName(k) {
  const map = { night: 'مدينة بالليل', sunset: 'غروب', day: 'نهار', space: 'فضاء', neon: 'نيون', room: 'أوضة',
    car: 'سيارة', tree: 'شجرة', building: 'مبنى', cloud: 'سحابة', sun: 'شمس', moon: 'قمر', star: 'نجمة',
    heart: 'قلب', ball: 'كورة', balloon: 'بالون', bubble: 'فقاعة', arrow: 'سهم', box: 'صندوق',
    rect: 'مربع', circle: 'دايرة', triangle: 'مثلث', line: 'خط' };
  return map[k] || 'عنصر';
}

function renderAll() {
  renderLayers(); renderTimeline(); renderInspector(); renderSceneBar();
  $('#stageBadge').textContent = (S.proj.w === S.proj.h ? '1:1' : S.proj.w > S.proj.h ? '16:9' : '9:16') + ' · ' + S.proj.duration + ' ث · ' + S.proj.scenes.length + ' مشهد';
  S.dirty = true;
}

/* ---------- الإقلاع ---------- */
function boot() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { saved = null; }
  const has = !!(saved && (saved.scenes || saved.layers));
  S.proj = initScenes(has ? saved : baseProject('ترحيب', '9:16', 8));
  S.sel = null;
  $('#scrub').max = S.proj.duration;
  bind();
  resize();
  renderAll();
  setT(0, true);
  requestAnimationFrame(loop);

  /* القطع: بعد أول رسم، مش قبله */
  const warm = () => Promise.all([loadChunk('library'), loadChunk('audio')]).then(() => {
    S.dirty = true;
    renderAll();
    if (typeof idbRestore === 'function') {
      return idbRestore().then(n => { if (n > 0) { renderAll(); toast('ات رجّع ' + n + ' ملف صوت'); } }).catch(() => {});
    }
  }).catch(() => {});

  if (has) {
    setTimeout(warm, 60);
  } else {
    Promise.all([loadChunk('library'), loadChunk('templates'), loadChunk('audio')]).then(() => {
      S.proj = initScenes(tplDemo());
      S.proj.layers.forEach(L => { if (L.type === 'image' && L.p.src) loadImage(L.p.src); });
      S.sel = null;
      $('#scrub').max = S.proj.duration;
      resize(); snapshot(); renderAll(); setT(0, true);
      warm();
      setTimeout(() => { play(); }, 400);
    }).catch(() => {});
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', boot);
