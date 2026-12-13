/* char.js — شخصية كرتونية مسطّحة: جسم مترابط، مفاصل مدوّرة، تناسب احترافي */
'use strict';

/* خط سميك بأطراف ومفاصل مدوّرة */
function poly(ctx, pts, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

/* طرف من مفصل لمفصل بانحناء عند المفصل الأوسط */
function limb(ctx, a, b, bend, w, color) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = dy / d, ny = -dx / d;
  const mid = { x: a.x + dx * 0.5 + nx * bend, y: a.y + dy * 0.5 + ny * bend };
  poly(ctx, [a, mid, b], w, color);
  return mid;
}

/* كفّ: راحة + 4 صوابع بمفاصل + إبهام */
function handShape(ctx, x, y, ang, u, skin, mir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  if (mir) ctx.scale(mir, 1);
  ctx.fillStyle = skin;
  rr(ctx, -3.7 * u, -1.4 * u, 7.4 * u, 6.4 * u, 2.5 * u);
  ctx.fill();
  ctx.strokeStyle = skin;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const fx = [-2.5, -0.85, 0.85, 2.5];
  const fl = [8.3, 9.5, 9.1, 7.7];
  for (let i = 0; i < 4; i++) {
    const bx = fx[i] * u, by = 4.0 * u;
    const mx = (fx[i] * 1.06 + 0.3) * u, my = (by + fl[i] * u) * 0.52;
    const tx = fx[i] * 1.14 * u, ty = fl[i] * u;
    ctx.lineWidth = 1.8 * u;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(mx, my);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  ctx.lineWidth = 2.2 * u;
  ctx.beginPath();
  ctx.moveTo(-3.1 * u, 0.8 * u);
  ctx.quadraticCurveTo(-5.4 * u, 2.2 * u, -5.8 * u, 4.8 * u);
  ctx.stroke();
  ctx.restore();
}

/* جزمة: جسم غامق + نعل فاتح، والكعب للداخل والمدبب للخارج */
function shoeShape(ctx, x, y, u, main, sole, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  const top = -1.9 * u, bot = 3.9 * u;
  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.moveTo(-3.4 * u, bot - 1.0 * u);
  ctx.quadraticCurveTo(-3.9 * u, top + 0.9 * u, -1.8 * u, top + 0.2 * u);
  ctx.quadraticCurveTo(1.2 * u, top - 0.9 * u, 4.0 * u, top + 0.7 * u);
  ctx.quadraticCurveTo(6.5 * u, top + 2.0 * u, 6.3 * u, bot - 0.7 * u);
  ctx.quadraticCurveTo(6.2 * u, bot, 4.6 * u, bot);
  ctx.lineTo(-2.5 * u, bot);
  ctx.quadraticCurveTo(-3.4 * u, bot, -3.4 * u, bot - 1.0 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = sole;
  ctx.beginPath();
  ctx.moveTo(-3.5 * u, bot - 1.5 * u);
  ctx.lineTo(6.3 * u, bot - 1.5 * u);
  ctx.quadraticCurveTo(6.2 * u, bot, 4.6 * u, bot);
  ctx.lineTo(-2.5 * u, bot);
  ctx.quadraticCurveTo(-3.5 * u, bot, -3.5 * u, bot - 1.5 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(main, 0.26);
  ctx.lineWidth = 0.9 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.6 * u, top + 1.5 * u);
  ctx.lineTo(2.0 * u, top + 1.7 * u);
  ctx.stroke();
  ctx.restore();
}

/* أشكال جاهزة: بتغيّر الجسم واللبس والتفاصيل مع بعض */
const LOOKS = {
  woman: { body: 'woman', skin: '#e8b98d', shirt: '#e0557d', pants: '#3f3a5c', hair: '#3a2218', hairStyle: 'long' },
  elder: { body: 'man', skin: '#d8a97f', shirt: '#aab8c2', pants: '#4a4f63', hair: '#ecebe6', hairStyle: 'short', belly: 1.1, glasses: 1, lean: 3 },
  kid: { body: 'kid', skin: '#efc49c', shirt: '#f2b33d', pants: '#2f6fb0', hair: '#2b1d14', hairStyle: 'short' },
  beard: { body: 'man', skin: '#c99065', shirt: '#2f3b52', pants: '#39404f', hair: '#1d1512', hairStyle: 'short', beard: 1 },
  hijab: { body: 'woman', skin: '#e3b18a', shirt: '#7b4fa8', pants: '#4b3a63', hair: '#2b1b16', hairStyle: 'long', hijab: '#f2e9f9' },
  suit: { body: 'man', skin: '#e8b98d', shirt: '#2b3350', pants: '#2b3350', hair: '#241a16', hairStyle: 'short', suit: 1, tie: '#c1453f' }
};

TYPES.char = {
  label: 'شخصية',
  props: T_PROPS.concat([
    { key: 'preset', label: 'الشكل الجاهز', kind: 'select', options: [['custom', 'مخصص'], ['woman', 'ست'], ['elder', 'راجل كبير'], ['kid', 'طفل'], ['beard', 'شاب بلحية'], ['hijab', 'ست محجبة'], ['suit', 'راجل ببدلة']] },
    { key: 'body', label: 'النوع', kind: 'select', options: [['man', 'راجل'], ['woman', 'ست'], ['kid', 'طفل']] },
    { key: 'height', label: 'الطول', kind: 'num', min: 120, max: 1800, step: 1 },
    { key: 'armR', label: 'الذراع الأمامي', kind: 'num', min: -200, max: 200, step: 1, unit: '°' },
    { key: 'armL', label: 'الذراع الخلفي', kind: 'num', min: -200, max: 200, step: 1, unit: '°' },
    { key: 'legR', label: 'الرجل الأمامية', kind: 'num', min: -70, max: 70, step: 1, unit: '°' },
    { key: 'legL', label: 'الرجل الخلفية', kind: 'num', min: -70, max: 70, step: 1, unit: '°' },
    { key: 'lean', label: 'ميل الجسم', kind: 'num', min: -40, max: 40, step: 1, unit: '°' },
    { key: 'bob', label: 'ارتداد', kind: 'num', min: -30, max: 30, step: 0.1 },
    { key: 'head', label: 'ميل الرأس', kind: 'num', min: -45, max: 45, step: 1, unit: '°' },
    { key: 'mouth', label: 'فتح الفم', kind: 'num', min: 0, max: 1, step: 0.01 },
    { key: 'eye', label: 'فتح العين', kind: 'num', min: 0, max: 1, step: 0.01 },
    { key: 'skin', label: 'لون البشرة', kind: 'color' },
    { key: 'shirt', label: 'لون القميص', kind: 'color' },
    { key: 'pants', label: 'لون البنطلون', kind: 'color' },
    { key: 'hair', label: 'لون الشعر', kind: 'color' },
    { key: 'hairStyle', label: 'الشعر', kind: 'select', options: [['short', 'قصير'], ['long', 'طويل'], ['bun', 'كعكة'], ['cap', 'كاب'], ['bald', 'أصلع']] },
    { key: 'shadow', label: 'الظل', kind: 'num', min: 0, max: 1, step: 0.01 }
  ]),
  create: (proj) => ({
    p: {
      x: proj.w / 2, y: Math.round(proj.h * 0.88 - (proj.h * 0.34) / 2), scale: 1, rot: 0, opacity: 1,
      body: 'man', height: Math.round(proj.h * 0.34), armR: 8, armL: -8, legR: 0, legL: 0,
      lean: 0, bob: 0, head: 0, mouth: 0, eye: 1,
      skin: '#e8b98d', shirt: '#4f63e8', pants: '#44548a', hair: '#241a16',
      hairStyle: 'short', shadow: 0.22
    }
  }),
  bounds: (L, P) => ({ w: (P.height || 600) * 0.62, h: P.height || 600 }),
  draw: (ctx, L, P) => {
    const LK = P.preset && LOOKS[P.preset];
    if (LK) P = Object.assign({}, P, LK);
    const H = P.height || 600, u = H / 100;
    const skin = P.skin || '#e8b98d';
    const shirt = P.shirt || '#4f63e8';
    const pants = P.pants || '#44548a';
    const hair = P.hair || '#241a16';
    const body = P.body || 'man';
    const kid = body === 'kid', woman = body === 'woman';
    const lean = ((P.lean || 0) * Math.PI) / 180;
    const leanDeg = P.lean || 0;
    const bob = (P.bob || 0) * u;

    /* ---- تناسب: الرأس ~ربع الطول، جذع 30، رجلين 44 ---- */
    const headRx = (kid ? 12.4 : woman ? 11.2 : 11.4) * u;
    const headRy = (kid ? 13.6 : woman ? 12.4 : 12.6) * u;
    const legLen = (kid ? 32 : 38) * u;
    const torsoLen = (kid ? 28 : woman ? 31 : 32) * u;
    const shW = (kid ? 10 : woman ? 9.3 : 11.6) * u;
    const hipW = (kid ? 9 : woman ? 11.0 : 9.6) * u;
    const waistK = woman ? 0.76 : 1;
    const armW = (kid ? 6.8 : woman ? 6.8 : 7.4) * u;
    const legW = (kid ? 9.4 : woman ? 9.6 : 10.2) * u;
    const neckH = 3.4 * u;
    const neckW = (kid ? 5.0 : 5.5) * u;
    const armUp = (kid ? 14 : 16) * u, armLo = (kid ? 12.5 : 14.6) * u;

    const feetY = H / 2;
    const hipY = feetY - legLen;
    const headY = hipY - torsoLen - neckH - headRy + 0.2 * u;
    const headX = Math.sin(lean) * torsoLen * 0.9;
    const style = P.hairStyle || 'short';
    const groundY = feetY + clamp(bob, 0, 4 * u);
    const ankleRest = groundY - 4.4 * u;

    /* ظل على الأرض */
    if (P.shadow > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(P.shadow, 0, 1);
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(0, feetY + 3.2 * u, 15 * u, 3.4 * u, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, -bob);

    const rotPt = (px, py) => ({
      x: px * Math.cos(lean) - py * Math.sin(lean),
      y: hipY + px * Math.sin(lean) + py * Math.cos(lean)
    });

    /* ---- رجل: فخذ + ساق، ركبة متصلة، جزمة على الأرض ---- */
    const legAt = (sgn, ang, colr, shoeMain, shoeSole) => {
      const hx = sgn * hipW * 0.56, hy = hipY + 3 * u;
      const a = ((ang || 0) * Math.PI) / 180;
      const straight = ankleRest - hy;
      const stride = Math.sin(a) * straight * 0.6;
      const drop = Math.sqrt(Math.max(straight * straight - stride * stride, straight * 0.4));
      const ankle = { x: hx + sgn * 1.6 * u + stride, y: hy + drop };
      const dx = ankle.x - hx, dy = ankle.y - hy, d = Math.hypot(dx, dy) || 1;
      const bend = 0.9 * u + Math.abs(Math.sin(a)) * straight * 0.09;
      const knee = { x: hx + dx * 0.5 + (dy / d) * bend * sgn, y: hy + dy * 0.5 - (dx / d) * bend * sgn };
      poly(ctx, [{ x: hx, y: hy }, knee], legW, colr);
      poly(ctx, [knee, ankle], legW * 0.8, colr);
      shoeShape(ctx, ankle.x, ankle.y, u, shoeMain, shoeSole, sgn);
    };

    /* ---- ذراع: كتف → كوع → رسغ + كفّ، والكم فوق الكتف ---- */
    const armAt = (sgn, ang, skinCol, sleeveCol) => {
      const sh = rotPt(sgn * shW * 0.78, -torsoLen + 3.6 * u);
      const A = ((ang || 0) + leanDeg) * Math.PI / 180;
      const d1 = { x: Math.sin(A), y: Math.cos(A) };
      const elbow = { x: sh.x + d1.x * armUp, y: sh.y + d1.y * armUp };
      const B = A + sgn * 0.30;
      const d2 = { x: Math.sin(B), y: Math.cos(B) };
      const wrist = { x: elbow.x + d2.x * armLo, y: elbow.y + d2.y * armLo };
      poly(ctx, [sh, elbow], armW, skinCol);
      poly(ctx, [elbow, wrist], armW * 0.94, skinCol);
      handShape(ctx, wrist.x, wrist.y, -B, u, skinCol, sgn);
      if (sleeveCol) {
        const nx = d1.y, ny = -d1.x;
        const P = (a2, b2) => ({ x: sh.x + d1.x * a2 + nx * b2, y: sh.y + d1.y * a2 + ny * b2 });
        const w0 = armW * 0.66, w1 = armW * 0.58, L = 8.6 * u, b0 = -0.3 * u;
        circle(ctx, sh.x, sh.y, armW * 0.56, sleeveCol);
        ctx.fillStyle = sleeveCol;
        ctx.beginPath();
        const B1 = P(b0 - w0 * 0.2, -w0 * 0.62), A1 = P(b0 + w0 * 0.15, -w0 * 0.99), C1 = P(b0 + w0 * 0.7, -w0 * 0.97);
        const A2 = P(L, -w1), A3 = P(L + w1 * 0.85, 0), A4 = P(L, w1);
        const C2 = P(b0 + w0 * 0.7, w0 * 0.97), A5 = P(b0 + w0 * 0.15, w0 * 0.99), B2 = P(b0 - w0 * 0.2, w0 * 0.62);
        const A6 = P(b0 - w0 * 0.28, 0);
        ctx.moveTo(B1.x, B1.y);
        ctx.quadraticCurveTo(A1.x, A1.y, C1.x, C1.y);
        ctx.lineTo(A2.x, A2.y);
        ctx.quadraticCurveTo(A3.x, A3.y, A4.x, A4.y);
        ctx.lineTo(C2.x, C2.y);
        ctx.quadraticCurveTo(A5.x, A5.y, B2.x, B2.y);
        ctx.quadraticCurveTo(A6.x, A6.y, B1.x, B1.y);
        ctx.closePath();
        ctx.fill();
      }
    };

    /* 1) الرجل الخلفية + الذراع الخلفية */
    legAt(-1, P.legL || 0, shade(pants, -0.12), shade(pants, -0.3), shade('#eef3fb', -0.22));
    armAt(-1, P.armL || 0, shade(skin, -0.09), shade(shirt, -0.1));

    /* 2) الرجل الأمامية */
    legAt(1, P.legR || 0, pants, pants, '#eef3fb');

    /* 3) الجسم: بنطلون ← قميص ← ياقة ← رقبة */
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);
    const ty = -torsoLen;

    /* رقبة */
    ctx.fillStyle = shade(skin, -0.1);
    rr(ctx, -neckW / 2, ty - neckH - 2.6 * u, neckW, neckH + 5.4 * u, neckW * 0.34);
    ctx.fill();

    /* بنطلون */
    ctx.fillStyle = pants;
    ctx.beginPath();
    ctx.moveTo(-hipW * 1.02, -7 * u);
    ctx.lineTo(-hipW * 1.02, 9.2 * u);
    ctx.quadraticCurveTo(-hipW * 1.02, 11.6 * u, -hipW * 0.68, 11.6 * u);
    ctx.lineTo(-hipW * 0.18, 11.6 * u);
    ctx.quadraticCurveTo(0, 11.3 * u, 0, 8.0 * u);
    ctx.quadraticCurveTo(0, 11.3 * u, hipW * 0.18, 11.6 * u);
    ctx.lineTo(hipW * 0.68, 11.6 * u);
    ctx.quadraticCurveTo(hipW * 1.02, 11.6 * u, hipW * 1.02, 9.2 * u);
    ctx.lineTo(hipW * 1.02, -7 * u);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shade(pants, -0.2);
    ctx.lineWidth = 1.1 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hipW * 0.96, 2.0 * u);
    ctx.lineTo(hipW * 0.96, 2.0 * u);
    ctx.stroke();
    /* خطوط حافة الرجلين + خياطة الوسط */
    ctx.strokeStyle = shade(pants, -0.16);
    ctx.lineWidth = 1.0 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hipW * 0.72, 11.4 * u);
    ctx.lineTo(-hipW * 0.22, 11.4 * u);
    ctx.moveTo(hipW * 0.22, 11.4 * u);
    ctx.lineTo(hipW * 0.72, 11.4 * u);
    ctx.stroke();
    ctx.strokeStyle = shade(pants, -0.22);
    ctx.lineWidth = 0.9 * u;
    ctx.beginPath();
    ctx.moveTo(0, 11.2 * u);
    ctx.lineTo(0, 9.4 * u);
    ctx.stroke();

    /* قميص: كتفين مدوّرين، خصر، ذيل متدلّي */
    const bw = hipW * (1 + 0.34 * (P.belly || 0));
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-bw * 1.04, 1.6 * u);
    ctx.bezierCurveTo(-bw * waistK, ty * 0.42, -shW * 0.99, ty * 0.74, -shW, ty + 3.4 * u);
    ctx.quadraticCurveTo(-shW * 0.8, ty - 0.6 * u, -neckW * 1.06, ty - 0.2 * u);
    ctx.quadraticCurveTo(0, ty + 3.0 * u, neckW * 1.06, ty - 0.2 * u);
    ctx.quadraticCurveTo(shW * 0.8, ty - 0.6 * u, shW, ty + 3.4 * u);
    ctx.bezierCurveTo(shW * 0.99, ty * 0.74, bw * waistK, ty * 0.42, bw * 1.04, 1.6 * u);
    ctx.quadraticCurveTo(0, 5.6 * u, -bw * 1.04, 1.6 * u);
    ctx.closePath();
    ctx.fill();
    if (P.belly) {
      ctx.beginPath();
      ctx.ellipse(0, -torsoLen * 0.3, bw * 1.03, torsoLen * 0.34, 0, 0, 7);
      ctx.fill();
    }

    /* ظل خفيف تحت الياقة وتحت حافة القميص */
    ctx.fillStyle = shade(shirt, -0.055);
    ctx.beginPath();
    ctx.moveTo(-neckW * 1.06, ty - 0.2 * u);
    ctx.quadraticCurveTo(0, ty + 3.0 * u, neckW * 1.06, ty - 0.2 * u);
    ctx.quadraticCurveTo(0, ty + 4.4 * u, -neckW * 1.06, ty - 0.2 * u);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-bw * 1.03, 2.2 * u);
    ctx.quadraticCurveTo(0, 6.0 * u, bw * 1.03, 2.2 * u);
    ctx.quadraticCurveTo(0, 7.6 * u, -bw * 1.03, 2.2 * u);
    ctx.closePath();
    ctx.fill();

    /* ياقة */
    ctx.strokeStyle = shade(shirt, 0.12);
    ctx.lineWidth = 1.45 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-neckW * 1.0, ty - 0.1 * u);
    ctx.quadraticCurveTo(0, ty + 3.4 * u, neckW * 1.0, ty - 0.1 * u);
    ctx.stroke();

    /* بدلة: قميص أبيض + كرافتة + جاكت */
    if (P.suit) {
      ctx.fillStyle = '#f3f5fa';
      ctx.beginPath();
      ctx.moveTo(-neckW * 1.12, ty - 0.1 * u);
      ctx.lineTo(neckW * 1.12, ty - 0.1 * u);
      ctx.lineTo(0, ty + 11.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.tie || '#c1453f';
      ctx.beginPath();
      ctx.moveTo(-1.35 * u, ty + 1.0 * u);
      ctx.lineTo(1.35 * u, ty + 1.0 * u);
      ctx.lineTo(2.0 * u, ty + 6.6 * u);
      ctx.lineTo(0, ty + 11.2 * u);
      ctx.lineTo(-2.0 * u, ty + 6.6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = shade(shirt, 0.18);
      ctx.lineWidth = 1.5 * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-neckW * 1.12, ty - 0.1 * u);
      ctx.lineTo(-hipW * 0.2, ty + 15 * u);
      ctx.moveTo(neckW * 1.12, ty - 0.1 * u);
      ctx.lineTo(hipW * 0.2, ty + 15 * u);
      ctx.stroke();
    }
    ctx.restore();

    /* 4) الذراع الأمامية + كم */
    armAt(1, P.armR || 0, skin, shirt);

    /* 5) الرأس */
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(lean + ((P.head || 0) * Math.PI) / 180);
    const rx = headRx, ry = headRy;

    /* ودان */
    circle(ctx, -rx * 0.94, ry * 0.14, rx * 0.16, shade(skin, -0.09));
    circle(ctx, rx * 0.94, ry * 0.14, rx * 0.16, shade(skin, -0.09));

    if (style === 'long') {
      ctx.fillStyle = shade(hair, -0.04);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.0, -ry * 0.3);
      ctx.quadraticCurveTo(-rx * 1.36, ry * 0.5, -rx * 1.08, ry * 1.24);
      ctx.lineTo(rx * 1.08, ry * 1.24);
      ctx.quadraticCurveTo(rx * 1.36, ry * 0.5, rx * 1.0, -ry * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    /* وش */
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(-rx, -ry * 0.2);
    ctx.bezierCurveTo(-rx * 1.02, -ry * 1.12, rx * 1.02, -ry * 1.12, rx, -ry * 0.2);
    ctx.bezierCurveTo(rx * 0.99, ry * 0.66, rx * 0.56, ry * 1.02, 0, ry * 1.02);
    ctx.bezierCurveTo(-rx * 0.56, ry * 1.02, -rx * 0.99, ry * 0.66, -rx, -ry * 0.2);
    ctx.closePath();
    ctx.fill();

    /* خدّ أفتح */
    ctx.fillStyle = shade(skin, 0.05);
    ctx.beginPath();
    ctx.ellipse(-rx * 0.34, -ry * 0.24, rx * 0.4, ry * 0.3, -0.25, 0, 7);
    ctx.fill();

    /* لحية */
    if (P.beard) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.99, -ry * 0.08);
      ctx.quadraticCurveTo(-rx * 0.94, ry * 0.92, 0, ry * 1.04);
      ctx.quadraticCurveTo(rx * 0.94, ry * 0.92, rx * 0.99, -ry * 0.08);
      ctx.quadraticCurveTo(rx * 0.86, ry * 0.5, rx * 0.4, ry * 0.44);
      ctx.quadraticCurveTo(0, ry * 0.78, -rx * 0.4, ry * 0.44);
      ctx.quadraticCurveTo(-rx * 0.86, ry * 0.5, -rx * 0.99, -ry * 0.08);
      ctx.closePath();
      ctx.fill();
    }

    /* حواجب */
    ctx.strokeStyle = shade(hair, 0.05);
    ctx.lineWidth = 1.7 * u;
    ctx.lineCap = 'round';
    const browY = -ry * 0.42, browX = rx * 0.38;
    [-1, 1].forEach(sgn => {
      ctx.beginPath();
      ctx.moveTo(sgn * (browX - rx * 0.2), browY + 0.35 * u);
      ctx.quadraticCurveTo(sgn * browX, browY - ry * 0.13, sgn * (browX + rx * 0.2), browY + 0.3 * u);
      ctx.stroke();
    });

    /* عينين */
    const eOpen = clamp(P.eye === undefined ? 1 : P.eye, 0, 1);
    const eyeY = -ry * 0.02, eyeX = rx * 0.37;
    const erx = rx * 0.2, ery = ry * 0.21;
    [-1, 1].forEach(sgn => {
      const cx = sgn * eyeX;
      if (eOpen > 0.18) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, erx, ery * eOpen, 0, 0, 7);
        ctx.clip();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - erx, eyeY - ery, erx * 2, ery * 2);
        circle(ctx, cx + sgn * erx * 0.06, eyeY + ery * 0.1 * eOpen, erx * 0.6, '#3f2c22');
        circle(ctx, cx + sgn * erx * 0.06, eyeY + ery * 0.12 * eOpen, erx * 0.3, '#16100c');
        circle(ctx, cx + sgn * erx * 0.06 - erx * 0.22, eyeY - ery * 0.22 * eOpen, erx * 0.15, '#ffffff');
        ctx.restore();
        ctx.strokeStyle = '#2a1d16';
        ctx.lineWidth = 1.15 * u;
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, erx, ery * eOpen, 0, Math.PI * 1.02, Math.PI * 1.98);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#2a1d16';
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.moveTo(cx - erx * 0.85, eyeY);
        ctx.quadraticCurveTo(cx, eyeY + ery * 0.5, cx + erx * 0.85, eyeY);
        ctx.stroke();
        if (woman) {
          ctx.lineWidth = 1.2 * u;
          ctx.beginPath();
          ctx.moveTo(cx + sgn * erx * 0.8, eyeY - 0.2 * u);
          ctx.lineTo(cx + sgn * erx * 1.3, eyeY - 1.2 * u);
          ctx.stroke();
        }
      }
    });

    /* نضارة */
    if (P.glasses) {
      ctx.strokeStyle = '#2c2f36';
      ctx.lineWidth = 1.0 * u;
      [-1, 1].forEach(sgn => {
        ctx.beginPath();
        ctx.ellipse(sgn * eyeX, eyeY, erx * 1.34, ery * 1.18, 0, 0, 7);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(-eyeX + erx * 1.34, eyeY);
      ctx.lineTo(eyeX - erx * 1.34, eyeY);
      ctx.stroke();
    }

    /* أنف */
    ctx.strokeStyle = shade(skin, -0.24);
    ctx.lineWidth = 1.25 * u;
    ctx.beginPath();
    ctx.moveTo(-0.5 * u, ry * 0.16);
    ctx.quadraticCurveTo(0.2 * u, ry * 0.36, 2.0 * u, ry * 0.2);
    ctx.stroke();

    /* فم */
    const my = ry * 0.52, mo = clamp(P.mouth || 0, 0, 1);
    if (mo < 0.06) {
      ctx.strokeStyle = '#a24a45';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.26, my - ry * 0.04);
      ctx.quadraticCurveTo(0, my + ry * 0.16, rx * 0.26, my - ry * 0.04);
      ctx.stroke();
    } else {
      const mw = rx * 0.15 + rx * 0.025 * mo;
      const mh = ry * (0.04 + 0.055 * mo);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-mw, my);
      ctx.quadraticCurveTo(0, my - mh * 0.45, mw, my);
      ctx.quadraticCurveTo(0, my + mh * 2.1, -mw, my);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#a8525a';
      ctx.fillRect(-mw, my - mh, mw * 2, mh * 3);
      ctx.fillStyle = '#ffffff';
      rr(ctx, -mw, my - mh * 0.3, mw * 2, mh * 0.72, mh * 0.2);
      ctx.fill();
      ctx.fillStyle = '#c96b74';
      ctx.beginPath();
      ctx.ellipse(0, my + mh * 1.2, mw * 0.66, mh * 0.55, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#7a3038';
      ctx.lineWidth = 1.05 * u;
      ctx.beginPath();
      ctx.moveTo(-mw, my);
      ctx.quadraticCurveTo(0, my - mh * 0.45, mw, my);
      ctx.stroke();
    }

    /* شعر */
    if (style !== 'bald') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      if (style === 'cap') {
        ctx.moveTo(-rx * 1.04, -ry * 0.16);
        ctx.bezierCurveTo(-rx * 1.1, -ry * 1.2, rx * 1.1, -ry * 1.2, rx * 1.04, -ry * 0.16);
        ctx.quadraticCurveTo(rx * 0.5, -ry * 0.52, 0, -ry * 0.46);
        ctx.quadraticCurveTo(-rx * 0.5, -ry * 0.52, -rx * 1.04, -ry * 0.16);
      } else {
        ctx.moveTo(-rx * 1.02, -ry * 0.12);
        ctx.bezierCurveTo(-rx * 1.14, -ry * 1.26, rx * 1.14, -ry * 1.26, rx * 1.02, -ry * 0.12);
        ctx.quadraticCurveTo(rx * 0.94, -ry * 0.56, rx * 0.5, -ry * 0.52);
        ctx.quadraticCurveTo(rx * 0.16, -ry * 0.48, -rx * 0.06, -ry * 0.68);
        ctx.quadraticCurveTo(-rx * 0.5, -ry * 0.9, -rx * 1.02, -ry * 0.12);
      }
      ctx.closePath();
      ctx.fill();
      if (style === 'cap') {
        ctx.fillStyle = shade(shirt, 0.08);
        rr(ctx, -rx * 1.06, -ry * 0.5, rx * 1.6, ry * 0.2, ry * 0.09);
        ctx.fill();
      }
      if (style === 'bun') circle(ctx, 0, -ry * 1.16, rx * 0.32, hair);
      ctx.fillStyle = shade(hair, 0.16);
      ctx.beginPath();
      ctx.ellipse(-rx * 0.34, -ry * 0.86, rx * 0.26, ry * 0.085, -0.5, 0, 7);
      ctx.fill();
    }

    /* حجاب */
    if (P.hijab) {
      const hc = P.hijab;
      ctx.fillStyle = hc;
      ctx.beginPath();
      ctx.moveTo(-rx * 1.04, ry * 0.12);
      ctx.bezierCurveTo(-rx * 1.52, -ry * 1.46, rx * 1.52, -ry * 1.46, rx * 1.04, ry * 0.12);
      ctx.lineTo(rx * 1.4, ry * 1.7);
      ctx.quadraticCurveTo(0, ry * 2.02, -rx * 1.4, ry * 1.7);
      ctx.closePath();
      ctx.moveTo(rx * 1.0, -ry * 0.16);
      ctx.bezierCurveTo(rx * 1.02, -ry * 1.14, -rx * 1.02, -ry * 1.14, -rx * 1.0, -ry * 0.16);
      ctx.bezierCurveTo(-rx * 0.99, ry * 0.7, -rx * 0.56, ry * 1.02, 0, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.56, ry * 1.02, rx * 0.99, ry * 0.7, rx * 1.0, -ry * 0.16);
      ctx.closePath();
      ctx.fill('evenodd');
    }
    ctx.restore();
    ctx.restore();
  }
};
