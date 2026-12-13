/* templates.v3.js — القوالب وأوضاع الحركة */
'use strict';

function cycle(L, prop, fn, dur, n) {
  const arr = [];
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    arr.push({ t: round2(dur * p), v: round2(fn(p)), e: 'linear' });
  }
  L.anim[prop] = arr;
}

const POSES = {
  idle: {
    label: 'واقف',
    run(L, dur) {
      cycle(L, 'bob', p => 2.2 * Math.sin(2 * Math.PI * p), dur, 12);
      cycle(L, 'armR', p => 6 + 3 * Math.sin(2 * Math.PI * p), dur, 12);
      cycle(L, 'armL', p => -6 - 3 * Math.sin(2 * Math.PI * p), dur, 12);
      cycle(L, 'head', p => 1.6 * Math.sin(2 * Math.PI * p + 1), dur, 12);
      L.anim.legR = []; L.anim.legL = [];
    }
  },
  walk: {
    label: 'مشي',
    run(L, dur) {
      cycle(L, 'legR', p => 26 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'legL', p => -26 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armR', p => -20 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armL', p => 20 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'bob', p => 2.6 * Math.sin(4 * Math.PI * p), dur, 16);
      L.anim.lean = [{ t: 0, v: 4, e: 'linear' }];
    }
  },
  run: {
    label: 'جري',
    run(L, dur) {
      cycle(L, 'legR', p => 42 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'legL', p => -42 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armR', p => -38 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armL', p => 38 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'bob', p => 3.4 * Math.sin(4 * Math.PI * p), dur, 16);
      L.anim.lean = [{ t: 0, v: 12, e: 'linear' }];
    }
  },
  wave: {
    label: 'بيوحّي',
    run(L, dur) {
      cycle(L, 'armR', p => 148 + 16 * Math.sin(4 * Math.PI * p), dur, 16);
      cycle(L, 'armL', p => -8, dur, 2);
      cycle(L, 'bob', p => 1.4 * Math.sin(2 * Math.PI * p), dur, 12);
      cycle(L, 'head', p => 2 * Math.sin(2 * Math.PI * p), dur, 12);
    }
  },
  jump: {
    label: 'نطة',
    run(L, dur) {
      const d = dur;
      L.anim.bob = [
        { t: 0, v: 0, e: 'in' }, { t: round2(d * 0.16), v: -7, e: 'out' },
        { t: round2(d * 0.4), v: 22, e: 'out' }, { t: round2(d * 0.58), v: 22, e: 'in' },
        { t: round2(d * 0.8), v: -6, e: 'out' }, { t: round2(d), v: 0, e: 'inout' }
      ];
      L.anim.armR = [{ t: 0, v: 8, e: 'out' }, { t: round2(d * 0.4), v: 150, e: 'out' }, { t: round2(d * 0.8), v: 10, e: 'inout' }];
      L.anim.armL = [{ t: 0, v: -8, e: 'out' }, { t: round2(d * 0.4), v: -150, e: 'out' }, { t: round2(d * 0.8), v: -10, e: 'inout' }];
      L.anim.legR = [{ t: 0, v: 0, e: 'out' }, { t: round2(d * 0.4), v: 20, e: 'out' }, { t: round2(d * 0.8), v: 0, e: 'inout' }];
      L.anim.legL = [{ t: 0, v: 0, e: 'out' }, { t: round2(d * 0.4), v: -20, e: 'out' }, { t: round2(d * 0.8), v: 0, e: 'inout' }];
    }
  },
  talk: {
    label: 'كلام',
    run(L, dur) {
      cycle(L, 'mouth', p => 0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * p), dur, 24);
      cycle(L, 'head', p => 2.4 * Math.sin(2 * Math.PI * 1.5 * p), dur, 12);
      cycle(L, 'armR', p => 26 + 16 * Math.sin(2 * Math.PI * 1.5 * p), dur, 12);
      cycle(L, 'bob', p => 1 * Math.sin(2 * Math.PI * p), dur, 8);
    }
  },
  dance: {
    label: 'رقص',
    run(L, dur) {
      cycle(L, 'lean', p => 9 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armR', p => 90 + 60 * Math.sin(2 * Math.PI * p), dur, 16);
      cycle(L, 'armL', p => -90 + 60 * Math.sin(2 * Math.PI * p + Math.PI), dur, 16);
      cycle(L, 'bob', p => 2.6 * Math.sin(4 * Math.PI * p), dur, 16);
      cycle(L, 'legR', p => 10 * Math.sin(4 * Math.PI * p), dur, 16);
      cycle(L, 'legL', p => -10 * Math.sin(4 * Math.PI * p), dur, 16);
    }
  }
};

/* ---------------- القوالب ---------------- */
function tplDemo() {
  const proj = baseProject('ترحيب', '9:16', 8);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'night' }, name: 'مدينة بالليل' });
  const car = newLayer('prop', proj, { name: 'سيارة', p: { kind: 'car', size: W * 0.44, color: '#e0554a', x: -W * 0.3, y: H * 0.955 } });
  const ch = newLayer('char', proj, { name: 'شخصية', p: { x: W * 0.34, y: Math.round(H * 0.885 - H * 0.17), height: Math.round(H * 0.34), hairStyle: 'short', shirt: '#5b6bff' } });
  const t1 = newLayer('text', proj, { name: 'العنوان', p: { text: 'حرّك', size: 190, weight: '900', y: H * 0.16, color: '#ffffff', stroke: 6 } });
  const t2 = newLayer('text', proj, { name: 'سطر فرعي', p: { text: 'استوديو أنيميشن من المتصفح', size: 58, weight: '600', y: H * 0.245, color: '#a9b8ff' } });
  proj.layers = [bg, ch, car, t1, t2];

  car.anim.x = [{ t: 0, v: -W * 0.3, e: 'linear' }, { t: 8, v: W * 1.3, e: 'linear' }];
  car.anim.spin = [{ t: 0, v: 0, e: 'linear' }, { t: 8, v: 1440, e: 'linear' }];
  car.anim.bob = [{ t: 0, v: 0, e: 'linear' }, { t: 0.5, v: 0.6, e: 'linear' }, { t: 1, v: 0, e: 'linear' }];

  POSES.wave.run(ch, 8);
  ch.anim.opacity = [{ t: 0, v: 0, e: 'out' }, { t: 0.6, v: 1, e: 'out' }];

  t1.anim.scale = [{ t: 0.15, v: 0.35, e: 'back' }, { t: 0.85, v: 1, e: 'out' }];
  t1.anim.opacity = [{ t: 0.15, v: 0, e: 'linear' }, { t: 0.45, v: 1, e: 'linear' }];
  t1.anim.y = [{ t: 0.15, v: H * 0.22, e: 'back' }, { t: 0.85, v: H * 0.16, e: 'out' }];
  t2.anim.opacity = [{ t: 0.9, v: 0, e: 'out' }, { t: 1.5, v: 1, e: 'out' }];
  t2.anim.y = [{ t: 0.9, v: H * 0.27, e: 'out' }, { t: 1.6, v: H * 0.245, e: 'out' }];
  return proj;
}

function tplStory() {
  const proj = baseProject('حوار', '9:16', 10);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'room' }, name: 'أوضة' });
  const a = newLayer('char', proj, { name: 'سارة', p: { x: W * 0.3, y: Math.round(H * 0.9 - H * 0.15), height: Math.round(H * 0.3), shirt: '#e0557a', hair: '#3b2418', hairStyle: 'long' } });
  const b = newLayer('char', proj, { name: 'أحمد', p: { x: W * 0.7, y: Math.round(H * 0.9 - H * 0.155), height: Math.round(H * 0.31), shirt: '#3aa66b', hair: '#171310', hairStyle: 'short' } });
  const l1 = newLayer('text', proj, { name: 'كلام سارة', p: { text: 'إزيك يا أحمد؟', size: 62, weight: '700', color: '#ffffff', x: W * 0.3, y: H * 0.35, stroke: 5 } });
  const l2 = newLayer('text', proj, { name: 'كلام أحمد', p: { text: 'تمام، إنتي أخبارك؟', size: 62, weight: '700', color: '#ffe9a8', x: W * 0.7, y: H * 0.44, stroke: 5 } });
  const l3 = newLayer('text', proj, { name: 'العنوان', p: { text: 'حوار في أوضة', size: 74, weight: '900', color: '#ffffff', y: H * 0.1 } });
  proj.layers = [bg, a, b, l1, l2, l3];

  POSES.talk.run(a, 10);
  POSES.idle.run(b, 10);
  b.anim.armR = [{ t: 0, v: -6, e: 'out' }, { t: 4.2, v: 40, e: 'out' }, { t: 6, v: -6, e: 'inout' }];
  b.anim.head = [{ t: 0, v: 0, e: 'out' }, { t: 4.4, v: -4, e: 'out' }, { t: 6.5, v: 0, e: 'inout' }];

  [l1, l2, l3].forEach((L, i) => {
    const st = i === 0 ? 0.4 : i === 1 ? 3.4 : 0;
    L.anim.opacity = [{ t: st, v: 0, e: 'out' }, { t: st + 0.4, v: 1, e: 'out' }];
    L.anim.scale = [{ t: st, v: 0.85, e: 'out' }, { t: st + 0.45, v: 1, e: 'out' }];
  });
  l3.anim.y = [{ t: 0, v: -H * 0.02, e: 'out' }, { t: 1, v: H * 0.1, e: 'out' }];
  return proj;
}

function tplPromo() {
  const proj = baseProject('إعلان', '9:16', 6);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'neon' }, name: 'نيون' });
  const star = newLayer('prop', proj, { name: 'نجمة', p: { kind: 'star', size: W * 0.5, color: '#ffe66d', x: W * 0.5, y: H * 0.42 } });
  const t1 = newLayer('text', proj, { name: 'كلمة', p: { text: 'جديد', size: 200, weight: '900', color: '#ffffff', y: H * 0.62, stroke: 8 } });
  const t2 = newLayer('text', proj, { name: 'تفاصيل', p: { text: 'افتح من المتصفح\nوانت هتعرف', size: 62, weight: '600', color: '#ffd1ec', y: H * 0.72 } });
  const ar = newLayer('prop', proj, { name: 'سهم', p: { kind: 'arrow', size: W * 0.34, color: '#22d3ee', x: W * 0.5, y: H * 0.83, rot: 90 } });
  proj.layers = [bg, star, t1, t2, ar];

  star.anim.rot = [{ t: 0, v: -40, e: 'out' }, { t: 6, v: 320, e: 'linear' }];
  star.anim.scale = [{ t: 0, v: 0.2, e: 'back' }, { t: 0.7, v: 1, e: 'out' }];
  star.anim.opacity = [{ t: 0, v: 0, e: 'linear' }, { t: 0.4, v: 1, e: 'linear' }];
  t1.anim.scale = [{ t: 0.5, v: 0.2, e: 'elastic' }, { t: 1.4, v: 1, e: 'out' }];
  t1.anim.opacity = [{ t: 0.5, v: 0, e: 'linear' }, { t: 0.7, v: 1, e: 'linear' }];
  t2.anim.opacity = [{ t: 1.6, v: 0, e: 'out' }, { t: 2.2, v: 1, e: 'out' }];
  ar.anim.y = [{ t: 2, v: H * 0.86, e: 'inout' }, { t: 2.7, v: H * 0.8, e: 'inout' }, { t: 3.4, v: H * 0.86, e: 'inout' }];
  ar.anim.opacity = [{ t: 1.8, v: 0, e: 'out' }, { t: 2.2, v: 1, e: 'out' }];
  return proj;
}

function tplWalk() {
  const proj = baseProject('مشي في المدينة', '9:16', 8);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'sunset' }, name: 'غروب' });
  const ch = newLayer('char', proj, { name: 'ماشي', p: { x: W * 1.15, y: Math.round(H * 0.925 - H * 0.15), height: Math.round(H * 0.3), shirt: '#ff8a4c', pants: '#22293d', hairStyle: 'short' } });
  const b1 = newLayer('prop', proj, { name: 'عمارة', p: { kind: 'building', size: H * 0.34, color: '#3a2350', x: W * 0.15, y: H * 0.72 } });
  const b2 = newLayer('prop', proj, { name: 'عمارة', p: { kind: 'building', size: H * 0.26, color: '#4a2c5e', x: W * 0.78, y: H * 0.76 } });
  proj.layers = [bg, b1, b2, ch];

  POSES.walk.run(ch, 8);
  ch.anim.x = [{ t: 0, v: W * 1.15, e: 'linear' }, { t: 8, v: -W * 0.15, e: 'linear' }];
  bg.anim.x = [{ t: 0, v: W * 0.62, e: 'linear' }, { t: 8, v: W * 0.38, e: 'linear' }];
  b1.anim.x = [{ t: 0, v: W * 0.3, e: 'linear' }, { t: 8, v: -W * 0.2, e: 'linear' }];
  b2.anim.x = [{ t: 0, v: W * 0.95, e: 'linear' }, { t: 8, v: W * 0.45, e: 'linear' }];
  return proj;
}

/* ---------------- قوالب «حكايات من الأرشيف» ---------------- */
function tplHistory() {
  const proj = baseProject('حكاية تاريخية', '9:16', 15);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'nile' }, name: 'خلفية أثرية' });
  const ch = newLayer('char', proj, { name: 'الراوي', p: { preset: 'elder', x: W * 0.26, y: Math.round(H * 0.9 - H * 0.18), height: Math.round(H * 0.36) } });
  const title = newLayer('text', proj, { name: 'العنوان', p: { text: 'حكاية من الأرشيف', size: 74, weight: '900', y: H * 0.15, color: '#fff3d6', stroke: 4 } });
  const cap = newLayer('text', proj, { name: 'الكابشن', p: { text: 'اكتب هنا الحكاية…', size: 54, weight: '600', y: H * 0.88, color: '#ffffff' } });
  const bar = newLayer('shape', proj, { name: 'شريط الكابشن', p: { kind: 'rect', w: W * 0.92, h: H * 0.13, radius: 26, y: H * 0.88, color: '#000000', opacity: 0.55 } });
  proj.layers = [bg, ch, bar, cap, title];
  POSES.talk.run(ch, proj.duration);
  title.anim.opacity = [{ t: 0, v: 0, e: 'out' }, { t: 0.8, v: 1, e: 'out' }];
  title.anim.y = [{ t: 0, v: H * 0.12, e: 'out' }, { t: 0.9, v: H * 0.15, e: 'out' }];
  bar.anim.opacity = [{ t: 0.6, v: 0, e: 'out' }, { t: 1.3, v: 0.55, e: 'out' }];
  cap.anim.opacity = [{ t: 0.6, v: 0, e: 'out' }, { t: 1.4, v: 1, e: 'out' }];
  ch.anim.x = [{ t: 0, v: W * 0.1, e: 'out' }, { t: 1.2, v: W * 0.26, e: 'out' }];
  return proj;
}

function tplSouk() {
  const proj = baseProject('سوق قديم', '9:16', 12);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'market' }, name: 'السوق' });
  const far = newLayer('prop', proj, { name: 'زير', p: { kind: 'pot', size: W * 0.16, x: W * 0.12, y: H * 0.72, color: '#b4703f' } });
  const mid = newLayer('prop', proj, { name: 'كرسي', p: { kind: 'chair', size: W * 0.18, x: W * 0.84, y: H * 0.76, color: '#8a5c3a' } });
  const lamp = newLayer('prop', proj, { name: 'لمبة', p: { kind: 'lamp', size: W * 0.14, x: W * 0.5, y: H * 0.2, color: '#e8c56a' } });
  const ch = newLayer('char', proj, { name: 'الشخصية', p: { preset: 'beard', x: W * 0.5, y: Math.round(H * 0.88 - H * 0.17), height: Math.round(H * 0.34) } });
  proj.layers = [bg, far, mid, lamp, ch];
  POSES.idle.run(ch, proj.duration);
  lamp.anim.rot = [{ t: 0, v: -6, e: 'inout' }, { t: 3, v: 6, e: 'inout' }, { t: 6, v: -6, e: 'inout' }, { t: 9, v: 6, e: 'inout' }, { t: 12, v: -6, e: 'inout' }];
  far.anim.x = [{ t: 0, v: W * 0.12, e: 'inout' }, { t: 6, v: W * 0.2, e: 'inout' }, { t: 12, v: W * 0.12, e: 'inout' }];
  mid.anim.x = [{ t: 0, v: W * 0.84, e: 'inout' }, { t: 6, v: W * 0.74, e: 'inout' }, { t: 12, v: W * 0.84, e: 'inout' }];
  return proj;
}

function tplArtefact() {
  const proj = baseProject('لوحة أثرية', '9:16', 14);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'desert' }, name: 'خلفية' });
  const frame = newLayer('shape', proj, { name: 'إطار اللوحة', p: { kind: 'rect', w: W * 0.74, h: W * 0.74, radius: 22, y: H * 0.42, color: '#f4ead4' } });
  const inner = newLayer('shape', proj, { name: 'اللوحة', p: { kind: 'rect', w: W * 0.66, h: W * 0.66, radius: 14, y: H * 0.42, color: '#c9a06a' } });
  const cap = newLayer('text', proj, { name: 'الشرح', p: { text: 'اكتب هنا شرح اللوحة…', size: 48, weight: '600', y: H * 0.86, color: '#5a3f22' } });
  const ttl = newLayer('text', proj, { name: 'عنوان', p: { text: 'لوحة أثرية', size: 84, weight: '900', y: H * 0.1, color: '#fff3d6', stroke: 4 } });
  proj.layers = [bg, frame, inner, cap, ttl];
  inner.anim.scale = [{ t: 0, v: 1, e: 'linear' }, { t: 14, v: 1.18, e: 'linear' }];
  frame.anim.scale = [{ t: 0, v: 1, e: 'linear' }, { t: 14, v: 1.1, e: 'linear' }];
  ttl.anim.opacity = [{ t: 0, v: 0, e: 'out' }, { t: 0.7, v: 1, e: 'out' }];
  cap.anim.opacity = [{ t: 1, v: 0, e: 'out' }, { t: 1.8, v: 1, e: 'out' }];
  return proj;
}

function tplTimeline() {
  const proj = baseProject('خط زمني', '9:16', 15);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'home' }, name: 'خلفية' });
  const line = newLayer('shape', proj, { name: 'الخط', p: { kind: 'rect', w: 14, h: H * 0.62, radius: 8, x: W * 0.16, y: H * 0.5, color: '#7c5cff' } });
  proj.layers = [bg, line];
  const names = ['المحطة الأولى', 'المحطة التانية', 'المحطة التالتة'];
  const years = ['١٩٥٢', '١٩٧٣', '٢٠١١'];
  for (let i = 0; i < 3; i++) {
    const y = H * (0.26 + i * 0.24);
    const dot = newLayer('shape', proj, { name: 'نقطة ' + (i + 1), p: { kind: 'circle', w: 44, h: 44, x: W * 0.16, y: y, color: '#ffd166' } });
    const ttl = newLayer('text', proj, { name: names[i], p: { text: names[i], size: 58, weight: '900', x: W * 0.58, y: y - 32, color: '#2c3a52' } });
    const yr = newLayer('text', proj, { name: years[i], p: { text: years[i], size: 40, weight: '600', x: W * 0.58, y: y + 30, color: '#6b5f9e' } });
    proj.layers.push(dot, ttl, yr);
    const t0 = 0.6 + i * 1.6;
    [dot, ttl, yr].forEach(L => {
      L.anim.opacity = [{ t: t0, v: 0, e: 'out' }, { t: t0 + 0.6, v: 1, e: 'out' }];
      L.anim.x = [{ t: t0, v: L.p.x + (i % 2 ? 60 : -60), e: 'out' }, { t: t0 + 0.7, v: L.p.x, e: 'out' }];
    });
    dot.anim.scale = [{ t: t0, v: 0.3, e: 'back' }, { t: t0 + 0.6, v: 1, e: 'out' }];
  }
  line.anim.scale = [{ t: 0, v: 0.02, e: 'out' }, { t: 5.4, v: 1, e: 'out' }];
  return proj;
}

function tplIntro() {
  const proj = baseProject('مقدمة قناة', '9:16', 5);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'night' }, name: 'خلفية' });
  const ring = newLayer('shape', proj, { name: 'دايرة', p: { kind: 'circle', w: W * 0.52, h: W * 0.52, y: H * 0.3, color: '#7c5cff', opacity: 0.3 } });
  const ring2 = newLayer('shape', proj, { name: 'دايرة صغيرة', p: { kind: 'circle', w: W * 0.18, h: W * 0.18, x: W * 0.74, y: H * 0.46, color: '#22d3ee', opacity: 0.35 } });
  const ttl = newLayer('text', proj, { name: 'اسم القناة', p: { text: 'حكايات من الأرشيف', size: 68, weight: '900', y: H * 0.5, color: '#ffffff', stroke: 4 } });
  const sub = newLayer('text', proj, { name: 'سطر', p: { text: 'حكايات مصرية كل يوم', size: 44, weight: '600', y: H * 0.58, color: '#a9b8ff' } });
  proj.layers = [bg, ring, ring2, ttl, sub];
  ring.anim.scale = [{ t: 0, v: 0.2, e: 'out' }, { t: 1.1, v: 1, e: 'back' }];
  ring.anim.rot = [{ t: 0, v: 0, e: 'linear' }, { t: 5, v: 180, e: 'linear' }];
  ring2.anim.x = [{ t: 0, v: W * 0.8, e: 'inout' }, { t: 2.5, v: W * 0.2, e: 'inout' }, { t: 5, v: W * 0.8, e: 'inout' }];
  ring2.anim.scale = [{ t: 0, v: 0.4, e: 'out' }, { t: 1.4, v: 1, e: 'out' }];
  ttl.anim.scale = [{ t: 0.3, v: 0.4, e: 'back' }, { t: 1.1, v: 1, e: 'out' }];
  ttl.anim.opacity = [{ t: 0.3, v: 0, e: 'out' }, { t: 0.9, v: 1, e: 'out' }];
  sub.anim.opacity = [{ t: 1.2, v: 0, e: 'out' }, { t: 1.8, v: 1, e: 'out' }];
  return proj;
}

function tplOutro() {
  const proj = baseProject('خاتمة', '9:16', 6);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'night' }, name: 'خلفية' });
  const box = newLayer('shape', proj, { name: 'صندوق', p: { kind: 'rect', w: W * 0.8, h: H * 0.3, radius: 40, y: H * 0.45, color: '#1b2440', opacity: 0.9 } });
  const ttl = newLayer('text', proj, { name: 'اشترك', p: { text: 'اشترك في القناة', size: 76, weight: '900', y: H * 0.42, color: '#ffffff' } });
  const sub = newLayer('text', proj, { name: 'سطر', p: { text: 'حكاية جديدة كل يوم', size: 44, weight: '600', y: H * 0.5, color: '#a9b8ff' } });
  const heart = newLayer('prop', proj, { name: 'قلب', p: { kind: 'heart', size: W * 0.12, x: W * 0.5, y: H * 0.62, color: '#ff5d7a' } });
  proj.layers = [bg, box, ttl, sub, heart];
  box.anim.scale = [{ t: 0, v: 0.6, e: 'back' }, { t: 0.7, v: 1, e: 'out' }];
  ttl.anim.opacity = [{ t: 0.2, v: 0, e: 'out' }, { t: 0.8, v: 1, e: 'out' }];
  sub.anim.opacity = [{ t: 0.6, v: 0, e: 'out' }, { t: 1.2, v: 1, e: 'out' }];
  heart.anim.scale = [{ t: 0.9, v: 0, e: 'back' }, { t: 1.5, v: 1, e: 'out' }, { t: 2.4, v: 1.15, e: 'inout' }, { t: 3.2, v: 1, e: 'inout' }];
  return proj;
}

function tplQA() {
  const proj = baseProject('سؤال وجواب', '9:16', 10);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'office' }, name: 'خلفية' });
  const q = newLayer('text', proj, { name: 'السؤال', p: { text: 'إيه أقدم حكاية في الأرشيف؟', size: 56, weight: '900', y: H * 0.22, color: '#2c3a52', stroke: 0 } });
  const ch = newLayer('char', proj, { name: 'الشخصية', p: { preset: 'beard', x: W * 0.5, y: Math.round(H * 0.9 - H * 0.18), height: Math.round(H * 0.36) } });
  const a = newLayer('text', proj, { name: 'الجواب', p: { text: 'اكتب الجواب هنا…', size: 58, weight: '600', y: H * 0.5, color: '#ffe9a8' } });
  proj.layers = [bg, q, ch, a];
  POSES.talk.run(ch, proj.duration);
  ch.anim.armR = [{ t: 0, v: 8, e: 'out' }, { t: 1.2, v: 78, e: 'back' }, { t: 2.4, v: 70, e: 'inout' }, { t: 3.6, v: 78, e: 'inout' }];
  q.anim.scale = [{ t: 0, v: 0.7, e: 'back' }, { t: 0.8, v: 1, e: 'out' }];
  a.anim.opacity = [{ t: 1.6, v: 0, e: 'out' }, { t: 2.3, v: 1, e: 'out' }];
  return proj;
}

function tplMap() {
  const proj = baseProject('خريطة', '9:16', 12);
  const W = proj.w, H = proj.h;
  const bg = newLayer('bg', proj, { p: { kind: 'desert' }, name: 'خلفية' });
  const map = newLayer('prop', proj, { name: 'خريطة مصر', p: { kind: 'egypt', size: W * 0.86, x: W * 0.5, y: H * 0.5, color: '#e8d9b0' } });
  const px = W * 0.5 + (0.58 - 0.5) * W * 0.86;
  const py = H * 0.5 + (0.25 - 0.5) * W * 0.86 * 0.78;
  const ring = newLayer('shape', proj, { name: 'هالة', p: { kind: 'circle', w: 130, h: 130, x: px, y: py, color: '#ff5d5d', opacity: 0.35 } });
  const dot = newLayer('shape', proj, { name: 'النقطة', p: { kind: 'circle', w: 44, h: 44, x: px, y: py, color: '#e03b3b' } });
  const label = newLayer('text', proj, { name: 'اسم المكان', p: { text: 'القاهرة', size: 54, weight: '900', x: px - W * 0.22, y: py - H * 0.055, color: '#5a3f22' } });
  const ttl = newLayer('text', proj, { name: 'العنوان', p: { text: 'على خريطة مصر', size: 58, weight: '900', y: H * 0.1, color: '#5a3f22' } });
  proj.layers = [bg, map, ring, dot, label, ttl];
  map.anim.scale = [{ t: 0, v: 0.88, e: 'out' }, { t: 1.2, v: 1, e: 'out' }];
  dot.anim.scale = [{ t: 1.4, v: 0, e: 'back' }, { t: 2, v: 1, e: 'out' }];
  ring.anim.scale = [{ t: 1.4, v: 0.4, e: 'out' }, { t: 2.6, v: 1.7, e: 'out' }, { t: 3.6, v: 0.9, e: 'inout' }, { t: 4.6, v: 1.7, e: 'out' }];
  ring.anim.opacity = [{ t: 1.4, v: 0.55, e: 'out' }, { t: 2.6, v: 0.08, e: 'out' }, { t: 3.6, v: 0.55, e: 'out' }, { t: 4.6, v: 0.08, e: 'out' }];
  label.anim.opacity = [{ t: 2, v: 0, e: 'out' }, { t: 2.7, v: 1, e: 'out' }];
  ttl.anim.opacity = [{ t: 0, v: 0, e: 'out' }, { t: 0.8, v: 1, e: 'out' }];
  return proj;
}


const TEMPLATES = [
  { key: 'demo', name: 'مشهد ترحيب', desc: 'مدينة بالليل + شخصية بتوحّي + سيارة', make: tplDemo },
  { key: 'walk', name: 'مشي في المدينة', desc: 'شخصية ماشية والخلفية بتتحرك', make: tplWalk },
  { key: 'story', name: 'حوار بين شخصيتين', desc: 'أوضة + كلام بيظهر بالترتيب', make: tplStory },
  { key: 'promo', name: 'إعلان سريع', desc: 'نيون + نجمة + نص بيقفش', make: tplPromo },
  { key: 'history', name: 'حكاية تاريخية', desc: 'خلفية أثرية + راوي + عنوان + كابشن · ١٥ ث', make: tplHistory },
  { key: 'souk', name: 'سوق قديم', desc: 'زحمة عناصر بتتحرك في طبقات', make: tplSouk },
  { key: 'artefact', name: 'لوحة أثرية', desc: 'لوحة بتزوم ببطء + شرح تحتها', make: tplArtefact },
  { key: 'timeline', name: 'خط زمني', desc: '٣ محطات بتظهر ورا بعض', make: tplTimeline },
  { key: 'intro', name: 'مقدمة قناة', desc: '٥ ثواني: عنوان + اسم القناة + حركة', make: tplIntro },
  { key: 'outro', name: 'خاتمة', desc: 'شاشة اشتراك بسيطة', make: tplOutro },
  { key: 'qa', name: 'سؤال وجواب', desc: 'سؤال كبير + شخصية بتشاور', make: tplQA },
  { key: 'map', name: 'خريطة', desc: 'خريطة + نقطة بتنور على مكان', make: tplMap }
];
