/* editor.v3.js — المحرك: قيم ومفاتيح ومشاهد + أساس المشروع */
'use strict';
/* engine.js — رياضة الحركة، المفاتيح، وتقييم الخصائص */

const Ease = {
  linear: u => u,
  in: u => u * u,
  out: u => 1 - (1 - u) * (1 - u),
  inout: u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2),
  back: u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
  bounce: u => {
    const n = 7.5625, d = 2.75;
    if (u < 1 / d) return n * u * u;
    if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75;
    if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375;
    return n * (u -= 2.625 / d) * u + 0.984375;
  },
  elastic: u => {
    if (u === 0 || u === 1) return u;
    const c = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * c) + 1;
  },
  hold: () => 0
};

const EASE_LABELS = [
  ['inout', 'ناعم'], ['linear', 'خط مستقيم'], ['out', 'بداية سريعة'],
  ['in', 'تسريع'], ['back', 'رجوع'], ['bounce', 'ارتداد'],
  ['elastic', 'مطاطي'], ['hold', 'ثبات']
];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const round2 = v => Math.round(v * 100) / 100;
const snapT = t => Math.round(t * 20) / 20;
const uid = () => 'l' + Math.random().toString(36).slice(2, 9);

/* --- قيمة خاصية عند زمن معيّن، مع تنعيم بين المفاتيح --- */
function valueAt(L, prop, t) {
  const k = L.anim && L.anim[prop];
  const base = L.p[prop];
  if (!k || !k.length) return base === undefined ? 0 : base;
  if (t <= k[0].t) return k[0].v;
  const n = k.length;
  if (t >= k[n - 1].t) return k[n - 1].v;
  let i = 0;
  while (i < n - 1 && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1];
  const span = b.t - a.t || 1e-6;
  const u = clamp((t - a.t) / span, 0, 1);
  const f = Ease[a.e] || Ease.inout;
  return a.v + (b.v - a.v) * f(u);
}

function evaluate(L, t) {
  const P = Object.assign({}, L.p);
  const anim = L.anim || {};
  for (const prop in anim) {
    const k = anim[prop];
    if (k && k.length) P[prop] = valueAt(L, prop, t);
  }
  return P;
}

function keyIdxAt(L, prop, t) {
  const k = L.anim && L.anim[prop];
  if (!k) return -1;
  for (let i = 0; i < k.length; i++) if (Math.abs(k[i].t - t) < 0.011) return i;
  return -1;
}

function setKey(L, prop, t, v, e) {
  if (!L.anim) L.anim = {};
  if (!L.anim[prop]) L.anim[prop] = [];
  const k = L.anim[prop];
  t = round2(t);
  const i = keyIdxAt(L, prop, t);
  if (i >= 0) { k[i].v = v; if (e) k[i].e = e; }
  else {
    const prev = k.filter(x => x.t < t).pop();
    k.push({ t, v, e: e || (prev ? prev.e : 'inout') });
    k.sort((a, b) => a.t - b.t);
  }
  return L.anim[prop];
}

function removeKey(L, prop, t) {
  const k = L.anim && L.anim[prop];
  if (!k) return;
  const i = keyIdxAt(L, prop, t);
  if (i >= 0) k.splice(i, 1);
  if (!k.length) delete L.anim[prop];
}

function animProps(L) {
  const out = [];
  const anim = L.anim || {};
  for (const p in anim) if (anim[p] && anim[p].length) out.push(p);
  return out;
}

function clearAnim(L) { L.anim = {}; }

function totalKeys(L) {
  let n = 0;
  const anim = L.anim || {};
  for (const p in anim) n += (anim[p] || []).length;
  return n;
}

/* --- عشوائية ثابتة (نفس البذرة = نفس النجوم كل فريم) --- */
function srand(seed) {
  let s = seed >>> 0 || 1;
  return function () {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function shade(hex, amt) {
  const h = (hex || '#888888').replace('#', '');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const num = parseInt(n.slice(0, 6) || '888888', 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  r = clamp(Math.round(r + 255 * amt), 0, 255);
  g = clamp(Math.round(g + 255 * amt), 0, 255);
  b = clamp(Math.round(b + 255 * amt), 0, 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function baseProject(name, ratio, dur) {
  const d = ratio === '1:1' ? [1080, 1080] : ratio === '16:9' ? [1920, 1080] : [1080, 1920];
  return { v: 1, name: name || 'مشروعي', w: d[0], h: d[1], fps: 30, duration: dur || 8, bg: '#0b1020', layers: [] };
}

function newLayer(type, proj, patch) {
  const base = TYPES[type].create(proj, patch || {});
  const L = { id: uid(), type: type, name: TYPES[type].label, visible: true, anim: {}, p: Object.assign({}, base.p) };
  if (patch && patch.p) Object.assign(L.p, patch.p);
  if (patch && patch.name) L.name = patch.name;
  if (L.type === 'image' && L.p.src) loadImage(L.p.src);
  return L;
}


/* ---------- تحميل القطع عند الطلب (نواة صغيرة + قطع) ---------- */
const _chunks = {};
const _chunkDone = {};
const CHUNK_FILES = {
  library: 'library.v3.js',
  templates: 'templates.v3.js',
  audio: 'audio.v3.js',
  exporter: 'export.v3.js',
  muxer: 'mp4-muxer.v3.js'
};
function _inject(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => res(true);
    s.onerror = () => rej(new Error('chunk ' + src));
    document.head.appendChild(s);
  });
}
function loadChunk(name) {
  if (_chunks[name]) return _chunks[name];
  let p;
  if (name === 'exporter') p = Promise.all([loadChunk('muxer'), loadChunk('audio')]).then(() => _inject(CHUNK_FILES.exporter));
  else p = _inject(CHUNK_FILES[name]);
  _chunks[name] = p.then(v => { _chunkDone[name] = true; return v; });
  return _chunks[name];
}
