/* draw.js — أدوات الرسم + أنواع الطبقات الأساسية */
'use strict';

const FONT = '"Noto Kufi Arabic","Tajawal","Cairo","Segoe UI",system-ui,sans-serif';
const TYPES = {};

/* ---------- أدوات مساعدة ---------- */
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function cap(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function starPath(ctx, r, points, inner) {
  const n = points || 5, ir = r * (inner || 0.45);
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rad = i % 2 ? ir : r;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function heartPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.32);
  ctx.bezierCurveTo(-s * 0.55, -s * 0.18, -s * 0.24, -s * 0.6, 0, -s * 0.22);
  ctx.bezierCurveTo(s * 0.24, -s * 0.6, s * 0.55, -s * 0.18, 0, s * 0.32);
  ctx.closePath();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/* ---------- خصائص مشتركة ---------- */
const T_PROPS = [
  { key: 'x', label: 'س (أفقي)', kind: 'num', min: -400, max: 2400, step: 1 },
  { key: 'y', label: 'ص (رأسي)', kind: 'num', min: -400, max: 2400, step: 1 },
  { key: 'scale', label: 'الحجم', kind: 'num', min: 0.05, max: 4, step: 0.01 },
  { key: 'rot', label: 'الدوران', kind: 'num', min: -360, max: 360, step: 1, unit: '°' },
  { key: 'opacity', label: 'الشفافية', kind: 'num', min: 0, max: 1, step: 0.01 }
];

/* ---------- المشاهد ---------- */
function sceneStart(proj, i) { let a = 0; for (let k = 0; k < i; k++) a += proj.scenes[k].dur; return a; }
function sceneAt(proj, t) {
  const sc = proj.scenes || [{ dur: proj.duration, layers: proj.layers }];
  let acc = 0;
  for (let i = 0; i < sc.length; i++) {
    const s = sc[i];
    if (t < acc + s.dur || i === sc.length - 1) return { i: i, sc: s, start: acc, local: Math.max(0, Math.min(s.dur, t - acc)) };
    acc += s.dur;
  }
  return { i: 0, sc: sc[0], start: 0, local: 0 };
}
function allAudioLayers(proj) {
  const out = [];
  if (proj.scenes) proj.scenes.forEach(s => (s.layers || []).forEach(L => { if (L.type === 'audio') out.push(L); }));
  else (proj.layers || []).forEach(L => { if (L.type === 'audio') out.push(L); });
  return out;
}

/* ---------- الرسم الكامل ---------- */
const _SCBUF = { c1: null, c2: null };
function sceneBuf(proj, which) {
  let c = _SCBUF[which];
  if (!c) { c = document.createElement('canvas'); _SCBUF[which] = c; }
  if (c.width !== proj.w || c.height !== proj.h) { c.width = proj.w; c.height = proj.h; }
  return c;
}
function drawSceneInto(ctx, proj, idx, lt) {
  const sc = proj.scenes ? proj.scenes[idx] : null;
  const arr = sc ? (sc.layers || []) : (proj.layers || []);
  for (let i = 0; i < arr.length; i++) {
    const L = arr[i];
    if (L.visible === false) continue;
    const P = evaluate(L, lt);
    const T = TYPES[L.type];
    if (!T) continue;
    ctx.save();
    ctx.globalAlpha = clamp(P.opacity === undefined ? 1 : P.opacity, 0, 1);
    ctx.translate(P.x === undefined ? proj.w / 2 : P.x, P.y === undefined ? proj.h / 2 : P.y);
    if (P.rot) ctx.rotate((P.rot * Math.PI) / 180);
    const s = P.scale === undefined ? 1 : P.scale;
    if (s !== 1) ctx.scale(s, s);
    T.draw(ctx, L, P, proj);
    ctx.restore();
  }
}

/* الانتقال بين المشاهد: none / fade / slide / wipe */
function trOf(sc) { return sc && sc.tr && sc.tr.kind && sc.tr.kind !== 'none' ? sc.tr : null; }
function trDur(sc) { const t = trOf(sc); return t ? Math.max(0.05, Math.min(1.5, t.dur || 0.4)) : 0; }

function drawProject(ctx, proj, t) {
  ctx.fillStyle = proj.bg || '#0b1020';
  ctx.fillRect(0, 0, proj.w, proj.h);
  const A = sceneAt(proj, t);
  if (!proj.scenes || proj.scenes.length < 2 || A.i === 0) { drawSceneInto(ctx, proj, A.i, A.local); return; }
  const tr = trOf(A.sc);
  const td = trDur(A.sc);
  if (!tr || A.local >= td) { drawSceneInto(ctx, proj, A.i, A.local); return; }
  const p = Math.max(0, Math.min(1, A.local / td));
  const prev = proj.scenes[A.i - 1];
  const c1 = sceneBuf(proj, 'c1'), c2 = sceneBuf(proj, 'c2');
  const g1 = c1.getContext('2d'), g2 = c2.getContext('2d');
  g1.clearRect(0, 0, proj.w, proj.h);
  g2.clearRect(0, 0, proj.w, proj.h);
  drawSceneInto(g1, proj, A.i - 1, Math.max(0, prev.dur - 0.0005));
  drawSceneInto(g2, proj, A.i, A.local);
  const k = tr.kind;
  if (k === 'slide') {
    ctx.drawImage(c1, proj.w * p, 0);
    ctx.drawImage(c2, -proj.w * (1 - p), 0);
  } else if (k === 'wipe') {
    ctx.drawImage(c1, 0, 0);
    const hh = Math.max(1, proj.h * p);
    ctx.drawImage(c2, 0, proj.h - hh, proj.w, hh, 0, proj.h - hh, proj.w, hh);
  } else {
    ctx.drawImage(c1, 0, 0);
    ctx.globalAlpha = p;
    ctx.drawImage(c2, 0, 0);
    ctx.globalAlpha = 1;
  }
}

function layerBounds(L, P) {
  const T = TYPES[L.type];
  const b = T && T.bounds ? T.bounds(L, P) : { w: 200, h: 200 };
  const s = P.scale === undefined ? 1 : P.scale;
  return { w: b.w * s, h: b.h * s, oy: (b.oy || 0) * s };
}

/* ---------- شكل ---------- */
TYPES.shape = {
  label: 'شكل',
  props: T_PROPS.concat([
    { key: 'kind', label: 'النوع', kind: 'select', options: [['rect', 'مربع'], ['circle', 'دايرة'], ['triangle', 'مثلث'], ['star', 'نجمة'], ['heart', 'قلب'], ['line', 'خط']] },
    { key: 'w', label: 'العرض', kind: 'num', min: 10, max: 1400, step: 1 },
    { key: 'h', label: 'الارتفاع', kind: 'num', min: 2, max: 1400, step: 1 },
    { key: 'radius', label: 'استدارة الحواف', kind: 'num', min: 0, max: 200, step: 1 },
    { key: 'color', label: 'اللون', kind: 'color' }
  ]),
  create: (proj) => ({
    p: { x: proj.w / 2, y: proj.h / 2, scale: 1, rot: 0, opacity: 1, kind: 'rect', w: 300, h: 300, radius: 24, color: '#7c5cff' }
  }),
  bounds: (L, P) => ({ w: P.w || 100, h: P.h || 100 }),
  draw: (ctx, L, P) => {
    ctx.fillStyle = P.color;
    const w = P.w, h = P.h;
    if (P.kind === 'circle') { ctx.beginPath(); ctx.arc(0, 0, Math.abs(w) / 2, 0, 7); ctx.fill(); }
    else if (P.kind === 'triangle') {
      ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
    } else if (P.kind === 'star') { starPath(ctx, Math.abs(w) / 2, 5, 0.45); ctx.fill(); }
    else if (P.kind === 'heart') { heartPath(ctx, Math.abs(w) / 2); ctx.fill(); }
    else if (P.kind === 'line') { rr(ctx, -w / 2, -h / 2, w, Math.max(4, h), h / 2); ctx.fill(); }
    else { rr(ctx, -w / 2, -h / 2, w, h, P.radius || 0); ctx.fill(); }
  }
};

/* ---------- نص ---------- */
TYPES.text = {
  label: 'نص',
  props: T_PROPS.concat([
    { key: 'text', label: 'النص', kind: 'text' },
    { key: 'size', label: 'حجم الخط', kind: 'num', min: 12, max: 320, step: 1 },
    { key: 'weight', label: 'سماكة الخط', kind: 'select', options: [['400', 'عادي'], ['600', 'متوسط'], ['700', 'عريض'], ['900', 'أعرض']] },
    { key: 'color', label: 'اللون', kind: 'color' },
    { key: 'stroke', label: 'حدود', kind: 'num', min: 0, max: 24, step: 1 }
  ]),
  create: (proj) => ({
    p: {
      x: proj.w / 2, y: proj.h * 0.18, scale: 1, rot: 0, opacity: 1,
      text: 'اكتب هنا', size: 96, weight: '900', color: '#ffffff', stroke: 0
    }
  }),
  bounds: (L, P) => ({ w: Math.max(120, (String(P.text || '').length || 4) * P.size * 0.55), h: P.size * 1.5 }),
  draw: (ctx, L, P, proj) => {
    ctx.font = `${P.weight || 700} ${P.size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    const maxW = ((proj ? proj.w : 1080) * 0.9) / (P.scale || 1);
    const lines = [];
    String(P.text === undefined ? '' : P.text).split('\n').forEach(ln => {
      if (ctx.measureText(ln).width <= maxW) { lines.push(ln); return; }
      let cur = '';
      ln.split(' ').forEach(w => {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
        else cur = t;
      });
      if (cur) lines.push(cur);
    });
    const lh = P.size * 1.32;
    const y0 = -((lines.length - 1) * lh) / 2;
    if (P.stroke > 0) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = P.stroke * 2;
      ctx.strokeStyle = '#000000';
      lines.forEach((ln, i) => ctx.strokeText(ln, 0, y0 + i * lh));
    }
    ctx.fillStyle = P.color;
    lines.forEach((ln, i) => ctx.fillText(ln, 0, y0 + i * lh));
  }
};

/* ---------- صورة ---------- */
TYPES.image = {
  label: 'صورة',
  props: T_PROPS.concat([
    { key: 'w', label: 'العرض', kind: 'num', min: 20, max: 2000, step: 1 }
  ]),
  create: (proj, opts) => ({
    p: {
      x: proj.w / 2, y: proj.h / 2, scale: 1, rot: 0, opacity: 1,
      w: 600, src: (opts && opts.src) || '', ratio: (opts && opts.ratio) || 1
    }
  }),
  bounds: (L, P) => ({ w: P.w, h: P.w / (P.ratio || 1) }),
  draw: (ctx, L, P) => {
    const img = IMG_CACHE[P.src];
    const w = P.w, h = w / (P.ratio || 1);
    if (!img) {
      ctx.fillStyle = '#2a3450';
      rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fill();
      ctx.fillStyle = '#8d99b4'; ctx.font = `600 ${Math.max(18, w * 0.06)}px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('صورة', 0, 0);
      return;
    }
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  }
};

const IMG_CACHE = {};
function loadImage(src) {
  if (!src || IMG_CACHE[src]) return;
  const im = new Image();
  im.onload = () => { IMG_CACHE[src] = im; if (window.markDirty) window.markDirty(); };
  im.src = src;
}
