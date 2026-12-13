/* propsbg.js — عناصر (سيارة، شجرة، مبنى…) وخلفيات مرسومة */
'use strict';

const PROP_COLORS = {
  car: '#e0554a', tree: '#3fa35c', building: '#6b7a99', cloud: '#ffffff',
  sun: '#ffd166', moon: '#f6f2d8', star: '#ffd166', heart: '#ff5d7a',
  ball: '#3fa9f5', balloon: '#ff7aa2', bubble: '#ffffff', arrow: '#22d3ee', box: '#d9a05b',
  chair: '#b9743f', table: '#a2703f', lamp: '#e8c56a', window: '#8a6b4a', door: '#8a5c3a',
  clock: '#3c4a5c', cup: '#e8e2d8', book: '#b04a4a', phone: '#2c2f36', bicycle: '#3f8f9a',
  bus: '#e0a24a', boat: '#8a5c3a', fish: '#f2a03d', bird: '#4a7ac9', flower: '#e0557d',
  flag: '#3f8f6a', crown: '#e8c56a', key: '#c9a13f', pot: '#c0713f', sign: '#4a6ea8', egypt: '#e8d9b0'
};


/* خريطة مصر: حدود مبسّطة + النيل + ٤ مدن */
const EGYPT_PTS = [
  [0.06, 0.08], [0.62, 0.05], [0.67, 0.13], [0.79, 0.22], [0.70, 0.33],
  [0.63, 0.24], [0.59, 0.27], [0.67, 0.42], [0.73, 0.56], [0.76, 0.66],
  [0.78, 0.93], [0.08, 0.93], [0.05, 0.40]
];
const EGYPT_CITIES = [
  { x: 0.58, y: 0.25 }, { x: 0.40, y: 0.10 }, { x: 0.66, y: 0.82 }, { x: 0.65, y: 0.12 }
];
function egyptPath(ctx, s) {
  ctx.beginPath();
  EGYPT_PTS.forEach((p, i) => {
    const x = (p[0] - 0.5) * s, y = (p[1] - 0.5) * s;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
}
function drawEgypt(ctx, s, col) {
  ctx.fillStyle = col;
  egyptPath(ctx, s); ctx.fill();
  ctx.strokeStyle = shade(col, -0.28); ctx.lineWidth = Math.max(2, s * 0.008); ctx.stroke();
  ctx.strokeStyle = '#4a90c2'; ctx.lineWidth = Math.max(3, s * 0.016); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo((0.64 - 0.5) * s, (0.84 - 0.5) * s);
  ctx.quadraticCurveTo((0.56 - 0.5) * s, (0.6 - 0.5) * s, (0.58 - 0.5) * s, (0.4 - 0.5) * s);
  ctx.quadraticCurveTo((0.6 - 0.5) * s, (0.3 - 0.5) * s, (0.56 - 0.5) * s, (0.14 - 0.5) * s);
  ctx.stroke();
  ctx.lineWidth = Math.max(2, s * 0.01);
  ctx.beginPath();
  ctx.moveTo((0.56 - 0.5) * s, (0.16 - 0.5) * s);
  ctx.lineTo((0.46 - 0.5) * s, (0.08 - 0.5) * s);
  ctx.moveTo((0.56 - 0.5) * s, (0.16 - 0.5) * s);
  ctx.lineTo((0.64 - 0.5) * s, (0.08 - 0.5) * s);
  ctx.stroke();
  EGYPT_CITIES.forEach(c => {
    circle(ctx, (c.x - 0.5) * s, (c.y - 0.5) * s * 0.78, Math.max(2.5, s * 0.014), '#8a5a2b');
  });
}

function drawChair(ctx, s, col) {
  const w = s * 0.5, h = s * 0.5;
  ctx.fillStyle = shade(col, -0.18);
  rr(ctx, -w * 0.5, -h * 0.1, w * 0.12, h * 0.62, w * 0.04); ctx.fill();
  rr(ctx, w * 0.38, -h * 0.1, w * 0.12, h * 0.62, w * 0.04); ctx.fill();
  ctx.fillStyle = col;
  rr(ctx, -w * 0.56, -h * 0.2, w * 1.12, h * 0.18, w * 0.06); ctx.fill();
  rr(ctx, -w * 0.56, -h * 0.56, w * 1.12, h * 0.4, w * 0.08); ctx.fill();
  ctx.fillStyle = shade(col, 0.12);
  rr(ctx, -w * 0.46, -h * 0.5, w * 0.92, h * 0.26, w * 0.06); ctx.fill();
}

function drawTable(ctx, s, col) {
  const w = s * 0.8, h = s * 0.42;
  ctx.fillStyle = shade(col, -0.2);
  rr(ctx, -w * 0.42, 0, w * 0.08, h, w * 0.02); ctx.fill();
  rr(ctx, w * 0.34, 0, w * 0.08, h, w * 0.02); ctx.fill();
  ctx.fillStyle = col;
  rr(ctx, -w * 0.5, -h * 0.22, w, h * 0.22, w * 0.03); ctx.fill();
  ctx.fillStyle = shade(col, 0.14);
  rr(ctx, -w * 0.5, -h * 0.22, w, h * 0.06, w * 0.03); ctx.fill();
}

function drawLamp(ctx, s, col) {
  const w = s * 0.4;
  ctx.fillStyle = shade(col, -0.3);
  rr(ctx, -w * 0.05, -w * 0.1, w * 0.1, w * 0.9, w * 0.03); ctx.fill();
  rr(ctx, -w * 0.3, w * 0.72, w * 0.6, w * 0.1, w * 0.05); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -w * 0.1);
  ctx.lineTo(w * 0.42, -w * 0.1);
  ctx.lineTo(w * 0.26, -w * 0.6);
  ctx.lineTo(-w * 0.26, -w * 0.6);
  ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(0, 0, w * 0.05, 0, 0, w * 0.9);
  g.addColorStop(0, '#ffe9a877'); g.addColorStop(1, '#ffe9a800');
  ctx.fillStyle = g; ctx.fillRect(-w, -w * 0.2, w * 2, w * 1.6);
}

function drawWindow(ctx, s, col) {
  const w = s * 0.62, h = s * 0.7;
  ctx.fillStyle = '#bfe3f5';
  rr(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.05); ctx.fill();
  ctx.fillStyle = '#8fc9e8';
  rr(ctx, -w * 0.5, -h * 0.1, w, h * 0.24, 0); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = w * 0.08; ctx.lineCap = 'round';
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5); ctx.lineTo(0, h * 0.5);
  ctx.moveTo(-w * 0.5, 0); ctx.lineTo(w * 0.5, 0);
  ctx.stroke();
}

function drawDoor(ctx, s, col) {
  const w = s * 0.46, h = s * 0.74;
  ctx.fillStyle = col;
  rr(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.06); ctx.fill();
  ctx.fillStyle = shade(col, 0.16);
  rr(ctx, -w * 0.36, -h * 0.38, w * 0.72, h * 0.32, w * 0.04); ctx.fill();
  rr(ctx, -w * 0.36, -h * 0.02, w * 0.72, h * 0.32, w * 0.04); ctx.fill();
  ctx.fillStyle = '#e8c56a';
  circle(ctx, w * 0.3, 0, w * 0.06, '#e8c56a');
}

function drawClock(ctx, s, col) {
  const r = s * 0.34;
  circle(ctx, 0, 0, r, col);
  circle(ctx, 0, 0, r * 0.84, '#fdfaf2');
  ctx.strokeStyle = '#2c2f36'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.42, r * 0.16); ctx.stroke();
  circle(ctx, 0, 0, r * 0.07, '#2c2f36');
}

function drawCup(ctx, s, col) {
  const w = s * 0.34, h = s * 0.4;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.4);
  ctx.lineTo(w * 0.5, -h * 0.4);
  ctx.lineTo(w * 0.36, h * 0.5);
  ctx.lineTo(-w * 0.36, h * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = w * 0.12;
  ctx.beginPath(); ctx.arc(w * 0.5, 0, w * 0.26, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#7a4a2a';
  rr(ctx, -w * 0.42, -h * 0.44, w * 0.84, h * 0.08, w * 0.03); ctx.fill();
  ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = w * 0.06;
  ctx.beginPath(); ctx.moveTo(-w * 0.1, -h * 0.6); ctx.quadraticCurveTo(w * 0.1, -h * 0.8, -w * 0.05, -h * 0.95); ctx.stroke();
}

function drawBook(ctx, s, col) {
  const w = s * 0.6, h = s * 0.44;
  ctx.fillStyle = col;
  rr(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.04); ctx.fill();
  ctx.fillStyle = '#fdfaf2';
  rr(ctx, -w * 0.44, -h * 0.42, w * 0.86, h * 0.7, w * 0.02); ctx.fill();
  ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = w * 0.02;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-w * 0.36, -h * 0.3 + i * h * 0.14); ctx.lineTo(w * 0.3, -h * 0.3 + i * h * 0.14); ctx.stroke();
  }
}

function drawPhone(ctx, s, col) {
  const w = s * 0.34, h = s * 0.6;
  ctx.fillStyle = shade(col, -0.1);
  rr(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.18); ctx.fill();
  ctx.fillStyle = '#bfe3f5';
  rr(ctx, -w * 0.4, -h * 0.4, w * 0.8, h * 0.74, w * 0.06); ctx.fill();
  ctx.fillStyle = shade(col, 0.1);
  circle(ctx, 0, h * 0.42, w * 0.08, shade(col, 0.1));
}

function drawBicycle(ctx, s, col) {
  const w = s * 0.7, r = w * 0.22;
  ctx.strokeStyle = '#2c2f36'; ctx.lineWidth = w * 0.05;
  circle(ctx, -w * 0.28, w * 0.16, r, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.arc(-w * 0.28, w * 0.16, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(w * 0.28, w * 0.16, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w * 0.06; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, w * 0.16); ctx.lineTo(-w * 0.05, -w * 0.1);
  ctx.lineTo(w * 0.2, -w * 0.1); ctx.lineTo(w * 0.28, w * 0.16);
  ctx.moveTo(-w * 0.05, -w * 0.1); ctx.lineTo(w * 0.1, w * 0.16);
  ctx.lineTo(-w * 0.28, w * 0.16);
  ctx.stroke();
  ctx.strokeStyle = '#2c2f36'; ctx.lineWidth = w * 0.05;
  ctx.beginPath(); ctx.moveTo(w * 0.2, -w * 0.1); ctx.lineTo(w * 0.26, -w * 0.24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.14, -w * 0.24); ctx.lineTo(w * 0.34, -w * 0.24); ctx.stroke();
}

function drawBus(ctx, s, col) {
  const w = s * 0.9, h = s * 0.46;
  ctx.fillStyle = col;
  rr(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.08); ctx.fill();
  ctx.fillStyle = '#bfe3f5';
  for (let i = 0; i < 4; i++) rr(ctx, -w * 0.42 + i * w * 0.22, -h * 0.36, w * 0.16, h * 0.3, w * 0.02), ctx.fill();
  ctx.fillStyle = shade(col, -0.25);
  rr(ctx, -w * 0.5, h * 0.1, w, h * 0.1, w * 0.02); ctx.fill();
  circle(ctx, -w * 0.28, h * 0.5, w * 0.09, '#2c2f36');
  circle(ctx, w * 0.28, h * 0.5, w * 0.09, '#2c2f36');
}

function drawBoat(ctx, s, col) {
  const w = s * 0.8;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(w * 0.5, 0);
  ctx.lineTo(w * 0.34, w * 0.24);
  ctx.lineTo(-w * 0.34, w * 0.24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, -0.3); ctx.lineWidth = w * 0.03;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -w * 0.5); ctx.stroke();
  ctx.fillStyle = '#fdfaf2';
  ctx.beginPath();
  ctx.moveTo(w * 0.02, -w * 0.46);
  ctx.lineTo(w * 0.34, -w * 0.08);
  ctx.lineTo(w * 0.02, -w * 0.08);
  ctx.closePath(); ctx.fill();
}

function drawFish(ctx, s, col) {
  const w = s * 0.6;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.42, w * 0.24, 0, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-w * 0.38, 0);
  ctx.lineTo(-w * 0.6, -w * 0.18);
  ctx.lineTo(-w * 0.6, w * 0.18);
  ctx.closePath(); ctx.fill();
  circle(ctx, w * 0.22, -w * 0.05, w * 0.06, '#ffffff');
  circle(ctx, w * 0.24, -w * 0.05, w * 0.03, '#2c2f36');
}

function drawBird(ctx, s, col) {
  const w = s * 0.6;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.3, w * 0.2, -0.2, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-w * 0.05, -w * 0.05);
  ctx.quadraticCurveTo(w * 0.2, -w * 0.5, w * 0.45, -w * 0.12);
  ctx.quadraticCurveTo(w * 0.2, -w * 0.1, -w * 0.05, -w * 0.05);
  ctx.closePath(); ctx.fill();
  circle(ctx, w * 0.28, -w * 0.14, w * 0.12, col);
  circle(ctx, w * 0.32, -w * 0.16, w * 0.035, '#2c2f36');
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath(); ctx.moveTo(w * 0.4, -w * 0.14); ctx.lineTo(w * 0.5, -w * 0.1); ctx.lineTo(w * 0.4, -w * 0.06); ctx.closePath(); ctx.fill();
}

function drawFlower(ctx, s, col) {
  const w = s * 0.4;
  ctx.strokeStyle = '#3f8f52'; ctx.lineWidth = w * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, w * 0.5); ctx.lineTo(0, -w * 0.05); ctx.stroke();
  ctx.fillStyle = '#3f8f52';
  ctx.beginPath(); ctx.ellipse(-w * 0.2, w * 0.22, w * 0.18, w * 0.09, -0.4, 0, 7); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, Math.cos(a) * w * 0.22, -w * 0.1 + Math.sin(a) * w * 0.22, w * 0.16, col);
  }
  circle(ctx, 0, -w * 0.1, w * 0.14, '#f2c94c');
}

function drawFlag(ctx, s, col) {
  const w = s * 0.5;
  ctx.strokeStyle = '#8a6b4a'; ctx.lineWidth = w * 0.08; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-w * 0.4, -w * 0.7); ctx.lineTo(-w * 0.4, w * 0.7); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, -w * 0.66);
  ctx.quadraticCurveTo(w * 0.2, -w * 0.5, w * 0.52, -w * 0.62);
  ctx.lineTo(w * 0.52, -w * 0.08);
  ctx.quadraticCurveTo(w * 0.2, w * 0.04, -w * 0.36, -w * 0.12);
  ctx.closePath(); ctx.fill();
}

function drawCrown(ctx, s, col) {
  const w = s * 0.6;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, w * 0.24);
  ctx.lineTo(-w * 0.5, -w * 0.26);
  ctx.lineTo(-w * 0.24, w * 0.02);
  ctx.lineTo(0, -w * 0.4);
  ctx.lineTo(w * 0.24, w * 0.02);
  ctx.lineTo(w * 0.5, -w * 0.26);
  ctx.lineTo(w * 0.5, w * 0.24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(col, -0.2);
  rr(ctx, -w * 0.5, w * 0.16, w, w * 0.14, w * 0.04); ctx.fill();
  circle(ctx, 0, -w * 0.04, w * 0.07, '#ff5d7a');
}

function drawKey(ctx, s, col) {
  const w = s * 0.6;
  ctx.strokeStyle = col; ctx.lineWidth = w * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-w * 0.24, 0, w * 0.18, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.06, 0); ctx.lineTo(w * 0.46, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.26, 0); ctx.lineTo(w * 0.26, w * 0.18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.4, 0); ctx.lineTo(w * 0.4, w * 0.14); ctx.stroke();
}

function drawPot(ctx, s, col) {
  const w = s * 0.5;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, -w * 0.3);
  ctx.quadraticCurveTo(-w * 0.52, w * 0.3, -w * 0.24, w * 0.44);
  ctx.lineTo(w * 0.24, w * 0.44);
  ctx.quadraticCurveTo(w * 0.52, w * 0.3, w * 0.44, -w * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(col, 0.14);
  rr(ctx, -w * 0.34, -w * 0.44, w * 0.68, w * 0.16, w * 0.06); ctx.fill();
  ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = w * 0.03;
  ctx.beginPath(); ctx.moveTo(-w * 0.3, -w * 0.1); ctx.lineTo(w * 0.3, -w * 0.1); ctx.stroke();
}

function drawSign(ctx, s, col) {
  const w = s * 0.7;
  ctx.strokeStyle = '#8a6b4a'; ctx.lineWidth = w * 0.06;
  ctx.beginPath(); ctx.moveTo(0, w * 0.4); ctx.lineTo(0, w * 0.02); ctx.stroke();
  ctx.fillStyle = col;
  rr(ctx, -w * 0.4, -w * 0.28, w * 0.8, w * 0.34, w * 0.05); ctx.fill();
  ctx.fillStyle = '#fdfaf2';
  rr(ctx, -w * 0.3, -w * 0.18, w * 0.6, w * 0.05, w * 0.02); ctx.fill();
  rr(ctx, -w * 0.3, -w * 0.06, w * 0.42, w * 0.05, w * 0.02); ctx.fill();
}

TYPES.prop = {
  label: 'عنصر',
  props: T_PROPS.concat([
    { key: 'kind', label: 'العنصر', kind: 'select', options: [
      ['car', 'سيارة'], ['tree', 'شجرة'], ['building', 'مبنى'], ['cloud', 'سحابة'],
      ['sun', 'شمس'], ['moon', 'قمر'], ['star', 'نجمة'], ['heart', 'قلب'],
      ['ball', 'كورة'], ['balloon', 'بالون'], ['bubble', 'فقاعة كلام'], ['arrow', 'سهم'], ['box', 'صندوق'],
      ['chair', 'كرسي'], ['table', 'طرابيزة'], ['lamp', 'لمبة'], ['window', 'شباك'], ['door', 'باب'],
      ['clock', 'ساعة'], ['cup', 'كوباية'], ['book', 'كتاب'], ['phone', 'تليفون'], ['bicycle', 'عجلة'],
      ['bus', 'أتوبيس'], ['boat', 'مركب'], ['fish', 'سمكة'], ['bird', 'عصفور'], ['flower', 'وردة'],
      ['flag', 'علم'], ['crown', 'تاج'], ['key', 'مفتاح'], ['pot', 'زير'], ['sign', 'لافتة'], ['egypt', 'خريطة مصر']
    ] },
    { key: 'size', label: 'الحجم', kind: 'num', min: 20, max: 2000, step: 1 },
    { key: 'color', label: 'اللون', kind: 'color' },
    { key: 'spin', label: 'الدوران الداخلي', kind: 'num', min: -1440, max: 1440, step: 1, unit: '°' },
    { key: 'flip', label: 'الاتجاه', kind: 'select', options: [['1', 'يمين'], ['-1', 'شمال']] }
  ]),
  create: (proj, opts) => {
    const o = opts || {};
    const kind = o.kind || (o.p && o.p.kind) || 'car';
    return {
      p: {
        x: proj.w / 2, y: Math.round(proj.h * 0.72), scale: 1, rot: 0, opacity: 1,
        kind: kind, size: Math.round(proj.w * 0.5),
        color: o.color || PROP_COLORS[kind] || '#e0554a', spin: 0, flip: '1'
      }
    };
  },
  bounds: (L, P) => ({ w: P.size, h: P.size * 0.7 }),
  draw: (ctx, L, P) => {
    const s = P.size || 300, col = typeof P.color === 'string' ? P.color : '#e0554a';
    if (String(P.flip) === '-1') ctx.scale(-1, 1);
    switch (P.kind) {
      case 'car': drawCar(ctx, s, col, P.spin || 0); break;
      case 'tree': drawTree(ctx, s, col); break;
      case 'building': drawBuilding(ctx, s, col); break;
      case 'cloud': cloudShape(ctx, 0, 0, s * 0.5, col, null); break;
      case 'sun': drawSun(ctx, s, col, P.spin || 0); break;
      case 'moon': drawMoon(ctx, s, col); break;
      case 'star': {
        const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
        g.addColorStop(0, shade(col, 0.15)); g.addColorStop(1, shade(col, -0.08));
        ctx.fillStyle = g; starPath(ctx, s / 2, 5, 0.45); ctx.fill();
        ctx.strokeStyle = shade(col, -0.22); ctx.lineWidth = s * 0.012; ctx.stroke();
        break;
      }
      case 'heart': {
        const g = ctx.createLinearGradient(0, -s / 3, 0, s / 3);
        g.addColorStop(0, shade(col, 0.14)); g.addColorStop(1, shade(col, -0.1));
        ctx.fillStyle = g; heartPath(ctx, s / 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 0.1, s * 0.07, s * 0.05, -0.5, 0, 7); ctx.fill();
        break;
      }
      case 'ball': drawBall(ctx, s, col); break;
      case 'balloon': drawBalloon(ctx, s, col); break;
      case 'bubble': drawBubble(ctx, s, col); break;
      case 'arrow': drawArrow(ctx, s, col); break;
      case 'box': drawBox(ctx, s, col); break;
      case 'chair': drawChair(ctx, s, col); break;
      case 'table': drawTable(ctx, s, col); break;
      case 'lamp': drawLamp(ctx, s, col); break;
      case 'window': drawWindow(ctx, s, col); break;
      case 'door': drawDoor(ctx, s, col); break;
      case 'clock': drawClock(ctx, s, col); break;
      case 'cup': drawCup(ctx, s, col); break;
      case 'book': drawBook(ctx, s, col); break;
      case 'phone': drawPhone(ctx, s, col); break;
      case 'bicycle': drawBicycle(ctx, s, col); break;
      case 'bus': drawBus(ctx, s, col); break;
      case 'boat': drawBoat(ctx, s, col); break;
      case 'fish': drawFish(ctx, s, col); break;
      case 'bird': drawBird(ctx, s, col); break;
      case 'flower': drawFlower(ctx, s, col); break;
      case 'flag': drawFlag(ctx, s, col); break;
      case 'crown': drawCrown(ctx, s, col); break;
      case 'key': drawKey(ctx, s, col); break;
      case 'pot': drawPot(ctx, s, col); break;
      case 'sign': drawSign(ctx, s, col); break;
      case 'egypt': drawEgypt(ctx, s, col); break;
      default: ctx.fillStyle = col; rr(ctx, -s / 2, -s / 2, s, s, 20); ctx.fill();
    }
  }
};

function drawCar(ctx, s, col, spin) {
  const L = s, h = s * 0.36;
  const dark = shade(col, -0.22), light = shade(col, 0.12);
  /* عجل */
  const wheel = (wx) => {
    circle(ctx, wx, h * 0.42, h * 0.3, '#15181f');
    circle(ctx, wx, h * 0.42, h * 0.19, '#c9d2e3');
    circle(ctx, wx, h * 0.42, h * 0.13, '#8d97ad');
    ctx.save();
    ctx.translate(wx, h * 0.42);
    ctx.rotate((spin * Math.PI) / 180);
    ctx.strokeStyle = '#e9eef7';
    ctx.lineWidth = Math.max(1.5, h * 0.035);
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * h * 0.12, Math.sin(a) * h * 0.12);
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, wx, h * 0.42, h * 0.045, '#5c6478');
  };
  /* جسم */
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, h * 0.02);
  ctx.lineTo(-L * 0.5, -h * 0.12);
  ctx.quadraticCurveTo(-L * 0.46, -h * 0.24, -L * 0.32, -h * 0.24);
  ctx.lineTo(L * 0.32, -h * 0.24);
  ctx.quadraticCurveTo(L * 0.47, -h * 0.24, L * 0.5, -h * 0.1);
  ctx.lineTo(L * 0.5, h * 0.02);
  ctx.quadraticCurveTo(L * 0.5, h * 0.12, L * 0.42, h * 0.12);
  ctx.lineTo(-L * 0.42, h * 0.12);
  ctx.quadraticCurveTo(-L * 0.5, h * 0.12, -L * 0.5, h * 0.02);
  ctx.closePath();
  ctx.fill();
  /* كابينة */
  ctx.fillStyle = shade(col, 0.06);
  ctx.beginPath();
  ctx.moveTo(-L * 0.28, -h * 0.24);
  ctx.lineTo(-L * 0.17, -h * 0.62);
  ctx.quadraticCurveTo(-L * 0.14, -h * 0.68, -L * 0.05, -h * 0.68);
  ctx.lineTo(L * 0.1, -h * 0.68);
  ctx.quadraticCurveTo(L * 0.18, -h * 0.68, L * 0.2, -h * 0.6);
  ctx.lineTo(L * 0.3, -h * 0.24);
  ctx.closePath();
  ctx.fill();
  /* زجاج */
  ctx.fillStyle = '#bfe6ff';
  ctx.beginPath();
  ctx.moveTo(-L * 0.245, -h * 0.27);
  ctx.lineTo(-L * 0.16, -h * 0.6);
  ctx.lineTo(-L * 0.02, -h * 0.6);
  ctx.lineTo(-L * 0.02, -h * 0.27);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.03, -h * 0.27);
  ctx.lineTo(L * 0.03, -h * 0.6);
  ctx.lineTo(L * 0.1, -h * 0.6);
  ctx.lineTo(L * 0.19, -h * 0.27);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, -0.3);
  ctx.lineWidth = Math.max(1.5, h * 0.02);
  ctx.beginPath(); ctx.moveTo(L * 0.005, -h * 0.62); ctx.lineTo(L * 0.005, -h * 0.25); ctx.stroke();
  /* تنورة داكنة */
  ctx.fillStyle = dark;
  rr(ctx, -L * 0.48, h * 0.02, L * 0.96, h * 0.1, h * 0.04); ctx.fill();
  /* لمعة */
  ctx.fillStyle = light;
  rr(ctx, -L * 0.44, -h * 0.2, L * 0.88, h * 0.07, h * 0.03); ctx.fill();
  /* أبواب */
  ctx.strokeStyle = shade(col, -0.28);
  ctx.lineWidth = Math.max(1.5, h * 0.018);
  ctx.beginPath(); ctx.moveTo(-L * 0.02, -h * 0.24); ctx.lineTo(-L * 0.02, h * 0.08); ctx.stroke();
  ctx.fillStyle = '#e8eef7';
  rr(ctx, -L * 0.09, -h * 0.06, L * 0.05, h * 0.035, 3); ctx.fill();
  rr(ctx, L * 0.05, -h * 0.06, L * 0.05, h * 0.035, 3); ctx.fill();
  /* فوانيس */
  ctx.fillStyle = '#fff2b8';
  rr(ctx, L * 0.42, -h * 0.16, L * 0.06, h * 0.1, h * 0.04); ctx.fill();
  ctx.fillStyle = '#ff7a6b';
  rr(ctx, -L * 0.48, -h * 0.16, L * 0.05, h * 0.1, h * 0.03); ctx.fill();
  /* مرايا */
  ctx.fillStyle = shade(col, -0.3);
  rr(ctx, -L * 0.235, -h * 0.4, L * 0.045, h * 0.06, 3); ctx.fill();
  /* عجل */
  wheel(-L * 0.29);
  wheel(L * 0.29);
  /* عتبة */
  ctx.fillStyle = '#1a1f2b';
  rr(ctx, -L * 0.34, h * 0.1, L * 0.68, h * 0.06, h * 0.03); ctx.fill();
}

function drawTree(ctx, s, col) {
  const w = s * 0.13;
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-w * 0.6, s * 0.5);
  ctx.quadraticCurveTo(-w * 0.35, s * 0.1, -w * 0.45, -s * 0.05);
  ctx.lineTo(w * 0.45, -s * 0.05);
  ctx.quadraticCurveTo(w * 0.35, s * 0.1, w * 0.6, s * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = w * 0.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.02);
  ctx.quadraticCurveTo(-s * 0.12, -s * 0.12, -s * 0.2, -s * 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.05);
  ctx.quadraticCurveTo(s * 0.1, -s * 0.18, s * 0.18, -s * 0.24);
  ctx.stroke();

  const blobs = [[0, -s * 0.34, s * 0.26], [-s * 0.22, -s * 0.22, s * 0.2], [s * 0.22, -s * 0.24, s * 0.19],
    [-s * 0.1, -s * 0.42, s * 0.17], [s * 0.1, -s * 0.44, s * 0.15]];
  blobs.forEach(([x, y, r], i) => circle(ctx, x, y, r, i % 2 ? shade(col, -0.07) : col));
  ctx.fillStyle = shade(col, 0.14);
  blobs.slice(0, 3).forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.ellipse(x - r * 0.2, y - r * 0.35, r * 0.42, r * 0.26, -0.4, 0, 7);
    ctx.fill();
  });
}

function drawBuilding(ctx, s, col) {
  const w = s * 0.56, h = s;
  ctx.fillStyle = col;
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.04); ctx.fill();
  ctx.fillStyle = shade(col, -0.12);
  rr(ctx, w * 0.36, -h / 2, w * 0.14, h, 2); ctx.fill();
  /* سقف */
  ctx.fillStyle = shade(col, 0.12);
  rr(ctx, -w * 0.54, -h / 2 - h * 0.03, w * 1.08, h * 0.035, 3); ctx.fill();
  /* خزان */
  ctx.fillStyle = shade(col, -0.2);
  rr(ctx, -w * 0.3, -h / 2 - h * 0.09, w * 0.16, h * 0.07, 3); ctx.fill();
  /* هوائي */
  ctx.strokeStyle = shade(col, -0.3);
  ctx.lineWidth = Math.max(1.5, w * 0.012);
  ctx.beginPath(); ctx.moveTo(w * 0.24, -h / 2 - h * 0.03); ctx.lineTo(w * 0.24, -h / 2 - h * 0.12); ctx.stroke();

  const rnd = srand(31);
  const cols = 3, rows = 6;
  const pw = (w * 0.8) / cols, ph = (h * 0.72) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = rnd() > 0.45;
      const x = -w * 0.4 + c * pw + pw * 0.14, y = -h * 0.42 + r * ph + ph * 0.18;
      const ww = pw * 0.62, wh = ph * 0.58;
      ctx.fillStyle = lit ? '#ffe9a0' : shade(col, -0.32);
      ctx.fillRect(x, y, ww, wh);
      if (lit) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, ww, wh * 0.25); }
      ctx.strokeStyle = shade(col, -0.42);
      ctx.lineWidth = Math.max(1, w * 0.006);
      ctx.strokeRect(x, y, ww, wh);
      if (c === 0 && r % 2 === 0) {
        ctx.fillStyle = shade(col, -0.3);
        rr(ctx, x - pw * 0.06, y + wh * 1.1, ww + pw * 0.12, ph * 0.12, 2); ctx.fill();
      }
    }
  }
  /* باب */
  ctx.fillStyle = shade(col, -0.4);
  rr(ctx, -w * 0.09, h * 0.5 - h * 0.11, w * 0.18, h * 0.11, 3); ctx.fill();
  circle(ctx, w * 0.05, h * 0.5 - h * 0.055, w * 0.014, '#e8d9a0');
  /* مظلة */
  ctx.fillStyle = shade(col, 0.18);
  rr(ctx, -w * 0.13, h * 0.5 - h * 0.135, w * 0.26, h * 0.02, 2); ctx.fill();
}

function drawSun(ctx, s, col, spin) {
  const r = s * 0.3;
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
  g.addColorStop(0, '#fff9d8'); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.1));
  ctx.save();
  ctx.rotate((spin * Math.PI) / 180);
  ctx.strokeStyle = shade(col, 0.08);
  ctx.lineWidth = s * 0.028;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const r1 = r * 1.32, r2 = r * (1.6 + (i % 2) * 0.18);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.restore();
  circle(ctx, 0, 0, r, g);
}

function drawMoon(ctx, s, col) {
  const r = s * 0.32;
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r);
  g.addColorStop(0, '#fffdf0'); g.addColorStop(1, shade(col, -0.06));
  circle(ctx, 0, 0, r, g);
  ctx.fillStyle = shade(col, -0.13);
  circle(ctx, -r * 0.32, -r * 0.22, r * 0.17, shade(col, -0.13));
  circle(ctx, r * 0.26, r * 0.3, r * 0.12, shade(col, -0.13));
  circle(ctx, r * 0.32, -r * 0.42, r * 0.08, shade(col, -0.13));
  circle(ctx, -r * 0.05, r * 0.5, r * 0.07, shade(col, -0.1));
}

function drawBall(ctx, s, col) {
  const r = s / 2;
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.15, 0, 0, r);
  g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.12));
  circle(ctx, 0, 0, r, g);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = Math.max(2, r * 0.06);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.42, r * 0.24, r * 0.14, -0.5, 0, 7); ctx.fill();
}

function drawBalloon(ctx, s, col) {
  const r = s * 0.34;
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.15, 0, 0, r * 1.2);
  g.addColorStop(0, shade(col, 0.24)); g.addColorStop(1, shade(col, -0.12));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, -s * 0.1, r, r * 1.15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = shade(col, -0.25);
  ctx.beginPath();
  ctx.moveTo(-r * 0.16, s * 0.18); ctx.lineTo(r * 0.16, s * 0.18); ctx.lineTo(0, s * 0.26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, -0.35);
  ctx.lineWidth = Math.max(1.5, s * 0.012);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.26);
  ctx.bezierCurveTo(s * 0.12, s * 0.36, -s * 0.12, s * 0.44, 0, s * 0.52);
  ctx.stroke();
}

function drawBubble(ctx, s, col) {
  const w = s, h = s * 0.68;
  ctx.fillStyle = col;
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.26); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-w * 0.14, h * 0.4);
  ctx.quadraticCurveTo(-w * 0.1, h * 0.62, -w * 0.02, h * 0.63);
  ctx.quadraticCurveTo(w * 0.04, h * 0.55, w * 0.14, h * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  rr(ctx, -w * 0.42, -h * 0.36, w * 0.84, h * 0.18, h * 0.09); ctx.fill();
}

function drawArrow(ctx, s, col) {
  const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0);
  g.addColorStop(0, shade(col, -0.12)); g.addColorStop(1, shade(col, 0.14));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-s / 2, -s * 0.09);
  ctx.lineTo(s * 0.06, -s * 0.09);
  ctx.lineTo(s * 0.06, -s * 0.26);
  ctx.lineTo(s / 2, 0);
  ctx.lineTo(s * 0.06, s * 0.26);
  ctx.lineTo(s * 0.06, s * 0.09);
  ctx.lineTo(-s / 2, s * 0.09);
  ctx.closePath(); ctx.fill();
}

function drawBox(ctx, s, col) {
  const w = s * 0.5, h = s * 0.5;
  ctx.fillStyle = col;
  rr(ctx, -w / 2, -h * 0.15, w, h * 0.65, w * 0.05); ctx.fill();
  ctx.fillStyle = shade(col, 0.16);
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.15); ctx.lineTo(-w * 0.2, -h * 0.55);
  ctx.lineTo(w * 0.8, -h * 0.55); ctx.lineTo(w / 2, -h * 0.15);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(col, 0.3);
  ctx.beginPath();
  ctx.moveTo(w / 2, -h * 0.15); ctx.lineTo(w * 0.8, -h * 0.55);
  ctx.lineTo(w * 0.8, h * 0.1); ctx.lineTo(w / 2, h * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(col, 0.45);
  rr(ctx, -w * 0.06, -h * 0.15, w * 0.12, h * 0.65, 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-w * 0.06, -h * 0.55); ctx.lineTo(w * 0.06, -h * 0.55);
  ctx.lineTo(w * 0.06, -h * 0.15); ctx.lineTo(-w * 0.06, -h * 0.15);
  ctx.closePath(); ctx.fill();
}

function cloudShape(ctx, x, y, s, col, shadeCol) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y + s * 0.1, s * 0.42, 0, 7);
  ctx.arc(x - s * 0.1, y - s * 0.22, s * 0.55, 0, 7);
  ctx.arc(x + s * 0.45, y + s * 0.02, s * 0.46, 0, 7);
  ctx.arc(x + s * 0.05, y + s * 0.28, s * 0.5, 0, 7);
  ctx.fill();
  if (shadeCol) {
    ctx.fillStyle = shadeCol;
    ctx.beginPath();
    ctx.ellipse(x + s * 0.05, y + s * 0.42, s * 0.95, s * 0.16, 0, 0, 7);
    ctx.fill();
  }
}

function palm(ctx, x, baseY, h, trunkCol, leafCol) {
  ctx.strokeStyle = trunkCol;
  ctx.lineWidth = Math.max(3, h * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x - h * 0.09, baseY - h * 0.5, x + h * 0.04, baseY - h);
  ctx.stroke();
  const tx = x + h * 0.04, ty = baseY - h;
  ctx.fillStyle = leafCol;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.84;
    const L = h * (0.42 + (i % 2) * 0.08);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - h * 0.1,
      tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.75 + h * 0.04);
    ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.55, ty + Math.sin(a) * L * 0.5 + h * 0.03, tx, ty);
    ctx.fill();
  }
  circle(ctx, tx, ty + h * 0.01, h * 0.045, shade(leafCol, -0.1));
}

function streetLamp(ctx, x, baseY, h, poleCol, glowCol) {
  ctx.strokeStyle = poleCol;
  ctx.lineWidth = Math.max(2, h * 0.05);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - h);
  ctx.quadraticCurveTo(x, baseY - h * 1.12, x + h * 0.22, baseY - h * 1.12);
  ctx.stroke();
  const lx = x + h * 0.24, ly = baseY - h * 1.08;
  const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, h * 0.9);
  g.addColorStop(0, glowCol); g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(lx, ly, h * 0.9, 0, 7); ctx.fill();
  circle(ctx, lx, ly, h * 0.055, '#fff6d8');
}

function windowsGrid(ctx, x, y, w, h, rnd, lit, winCol, frameCol) {
  const cols = Math.max(2, Math.round(w / (w * 0.28)));
  const cw = w / cols;
  const rows = Math.max(2, Math.round(h / (w * 0.34)));
  const ch = h / rows;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const wx = x + c * cw + cw * 0.22, wy = y + r * ch + ch * 0.2;
      const ww = cw * 0.56, wh = ch * 0.56;
      const on = rnd() < lit;
      ctx.fillStyle = on ? winCol : shade(frameCol, -0.22);
      ctx.fillRect(wx, wy, ww, wh);
      if (on) {
        ctx.fillStyle = 'rgba(255,255,255,.32)';
        ctx.fillRect(wx, wy, ww, wh * 0.22);
      }
      ctx.strokeStyle = shade(frameCol, -0.32);
      ctx.lineWidth = Math.max(1, cw * 0.03);
      ctx.strokeRect(wx, wy, ww, wh);
    }
  }
}


TYPES.bg = {
  label: 'خلفية',
  props: T_PROPS.concat([
    { key: 'kind', label: 'المشهد', kind: 'select', options: [
      ['night', 'مدينة بالليل'], ['sunset', 'غروب'], ['day', 'نهار'], ['space', 'فضاء'], ['neon', 'نيون'], ['room', 'أوضة'], ['street', 'شارع مصري'], ['cafe', 'قهوة'], ['home', 'بيت من جوه'], ['school', 'ساحة مدرسة'], ['office', 'مكتب'], ['market', 'سوق'], ['nile', 'النيل'], ['desert', 'صحرا'], ['bedroom', 'أوضة نوم'], ['metro', 'محطة مترو']
    ] },
    { key: 'par', label: 'عمق الحركة', kind: 'num', min: 0, max: 2, step: 0.01 }
  ]),
  create: (proj, opts) => ({
    p: { x: proj.w / 2, y: proj.h / 2, scale: 1, rot: 0, opacity: 1, kind: (opts && opts.kind) || 'night', par: 1 }
  }),
  bounds: (L, P) => ({ w: 400, h: 300 }),
  draw: (ctx, L, P, proj) => {
    const W = proj.w, H = proj.h;
    const off = (P.x - W / 2) * (P.par === undefined ? 1 : P.par);
    ctx.save();
    ctx.translate(off * 0.5, 0);
    const f = BG[P.kind] || BG.night;
    f(ctx, W, H, off);
    ctx.restore();
  }
};

const BG = {
  night(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#060a1e'); g.addColorStop(0.38, '#14204a'); g.addColorStop(0.68, '#2a1e50'); g.addColorStop(1, '#150f28');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);

    const rnd = srand(99);
    for (let i = 0; i < 130; i++) {
      const x = (rnd() - 0.5) * W, y = (rnd() - 0.5) * H * 0.8;
      ctx.globalAlpha = 0.2 + rnd() * 0.8;
      circle(ctx, x - off * 0.12, y, rnd() * 2.3 + 0.5, '#ffffff');
    }
    ctx.globalAlpha = 1;

    const mx = W * 0.27, my = -H * 0.31, mr = W * 0.062;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, W * 0.34);
    mg.addColorStop(0, '#fff8d0aa'); mg.addColorStop(0.35, '#ffe98a2a'); mg.addColorStop(1, '#ffe98a00');
    ctx.fillStyle = mg; ctx.fillRect(-W / 2, -H / 2, W, H);
    circle(ctx, mx, my, mr, '#fff6cf');
    circle(ctx, mx - mr * 0.3, my - mr * 0.25, mr * 0.17, '#ecdfa8');
    circle(ctx, mx + mr * 0.28, my + mr * 0.3, mr * 0.12, '#ecdfa8');

    const bands = [
      { k: 0.14, base: H * 0.28, hMin: 0.05, hMax: 0.15, col: '#1b2650', win: '#ffe0a0', lit: 0.3, wMin: 0.05, wMax: 0.09, gap: 0.006 },
      { k: 0.34, base: H * 0.36, hMin: 0.07, hMax: 0.21, col: '#131c38', win: '#ffd680', lit: 0.42, wMin: 0.06, wMax: 0.11, gap: 0.01 },
      { k: 0.8, base: H * 0.455, hMin: 0.09, hMax: 0.26, col: '#0a1122', win: '#ffe9a6', lit: 0.5, wMin: 0.075, wMax: 0.13, gap: 0.016 }
    ];
    bands.forEach((b, bi) => {
      const r2 = srand(11 + bi * 7);
      let x = -W / 2 - 80;
      while (x < W / 2 + 80) {
        const bw = W * (b.wMin + r2() * (b.wMax - b.wMin));
        const bh = H * (b.hMin + r2() * (b.hMax - b.hMin));
        const bx = x - off * b.k;
        const by = b.base - bh;
        ctx.fillStyle = b.col;
        ctx.fillRect(bx, by, bw, H / 2 - by + H);
        if (bi >= 1) {
          windowsGrid(ctx, bx + bw * 0.08, by + bh * 0.06, bw * 0.84, bh * 0.82, r2, b.lit, b.win, b.col);
          if (r2() > 0.5) {
            ctx.fillStyle = shade(b.col, 0.06);
            rr(ctx, bx + bw * 0.18, by + bh * 0.3, bw * 0.3, bh * 0.05, 2); ctx.fill();
          }
        }
        if (bi === 2) {
          ctx.fillStyle = b.col;
          if (r2() > 0.55) ctx.fillRect(bx + bw * 0.42, by - H * 0.028, Math.max(2, bw * 0.05), H * 0.028);
          if (r2() > 0.7) {
            ctx.fillStyle = shade(b.col, 0.08);
            rr(ctx, bx + bw * 0.15, by - H * 0.012, bw * 0.22, H * 0.014, 2); ctx.fill();
          }
        }
        x += bw + W * b.gap;
      }
    });

    const roadY = H / 2 - H * 0.115;
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(-W / 2 - 80, roadY, W + 160, H);
    ctx.fillStyle = '#18213a';
    ctx.fillRect(-W / 2 - 80, roadY, W + 160, H * 0.014);
    streetLamp(ctx, -W * 0.26 - off * 0.9, roadY + H * 0.004, H * 0.17, '#2b3554', 'rgba(255,214,128,.22)');
    streetLamp(ctx, W * 0.2 - off * 0.9, roadY + H * 0.004, H * 0.17, '#2b3554', 'rgba(255,214,128,.22)');
    palm(ctx, W * 0.4 - off * 0.95, roadY + H * 0.006, H * 0.2, '#1a2236', '#16223a');
    ctx.strokeStyle = '#3d4a6e';
    ctx.lineWidth = Math.max(2, H * 0.004);
    ctx.setLineDash([W * 0.05, W * 0.045]);
    ctx.beginPath();
    ctx.moveTo(-W / 2, roadY + H * 0.07);
    ctx.lineTo(W / 2, roadY + H * 0.07);
    ctx.stroke();
    ctx.setLineDash([]);
  },

  sunset(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#241a4e'); g.addColorStop(0.3, '#7c2f6b'); g.addColorStop(0.55, '#e8632f');
    g.addColorStop(0.72, '#ffb35c'); g.addColorStop(1, '#ffd79a');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);

    for (let i = 0; i < 3; i++) {
      const cw = W * (0.5 + i * 0.12), cy = -H * (0.22 + i * 0.05);
      ctx.globalAlpha = 0.32 - i * 0.08;
      cloudShape(ctx, -W * 0.2 + i * W * 0.28 - off * (0.2 + i * 0.1), cy, cw * 0.3, '#ffd2a8', '#e0876a');
    }
    ctx.globalAlpha = 1;

    const sunY = H * 0.03;
    const sg = ctx.createRadialGradient(0, sunY, 10, 0, sunY, W * 0.5);
    sg.addColorStop(0, '#fff6cf'); sg.addColorStop(0.18, '#ffdd88cc'); sg.addColorStop(1, '#ffcf6e00');
    ctx.fillStyle = sg; ctx.fillRect(-W / 2, -H / 2, W, H);
    circle(ctx, 0, sunY, W * 0.135, '#fff4c2');

    ctx.fillStyle = '#6b2b58';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 60, H / 2);
    ctx.quadraticCurveTo(-W * 0.22, H * 0.16, W * 0.02, H / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a1c42';
    ctx.beginPath();
    ctx.moveTo(W / 2 + 60, H / 2);
    ctx.quadraticCurveTo(W * 0.24, H * 0.2, -W * 0.04, H / 2);
    ctx.closePath(); ctx.fill();

    palm(ctx, -W * 0.3 - off * 0.6, H * 0.5, H * 0.26, '#3a1330', '#4a1b3c');
    palm(ctx, W * 0.28 - off * 0.6, H * 0.5, H * 0.21, '#3a1330', '#4a1b3c');
    palm(ctx, -W * 0.05 - off * 0.6, H * 0.5, H * 0.17, '#42163a', '#521f45');

    ctx.fillStyle = '#22102a';
    ctx.fillRect(-W / 2 - 60, H / 2 - H * 0.075, W + 120, H * 0.09);
    ctx.strokeStyle = '#2b1330'; ctx.lineWidth = Math.max(2, H * 0.003); ctx.lineCap = 'round';
    [[-W * 0.34, -H * 0.3], [-W * 0.24, -H * 0.35], [W * 0.3, -H * 0.24], [W * 0.36, -H * 0.31]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.moveTo(x - 16, y);
      ctx.quadraticCurveTo(x - 8, y - 9, x, y);
      ctx.quadraticCurveTo(x + 8, y - 9, x + 16, y);
      ctx.stroke();
    });
  },

  day(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#2f8ee0'); g.addColorStop(0.5, '#7cc4f5'); g.addColorStop(1, '#dff2ff');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);

    const sg = ctx.createRadialGradient(W * 0.32, -H * 0.34, 5, W * 0.32, -H * 0.34, W * 0.4);
    sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.2, '#ffe98a88'); sg.addColorStop(1, '#ffe98a00');
    ctx.fillStyle = sg; ctx.fillRect(-W / 2, -H / 2, W, H);
    circle(ctx, W * 0.32, -H * 0.34, W * 0.085, '#fffce8');

    [[-W * 0.3, -H * 0.3, 0.95], [W * 0.08, -H * 0.4, 0.62], [W * 0.34, -H * 0.12, 0.5], [-W * 0.05, -H * 0.06, 0.44]].forEach(([x, y, s], i) => {
      cloudShape(ctx, x - off * (0.3 + i * 0.1), y, W * 0.1 * s, '#ffffff', '#dbe9f7');
    });

    ctx.fillStyle = '#8fd06a';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 60, H / 2);
    ctx.quadraticCurveTo(-W * 0.28, H * 0.02, -W * 0.02, H * 0.24);
    ctx.quadraticCurveTo(W * 0.26, H * 0.46, W / 2 + 60, H * 0.1);
    ctx.lineTo(W / 2 + 60, H / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6cb74c';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 60, H / 2);
    ctx.quadraticCurveTo(-W * 0.1, H * 0.34, W * 0.34, H / 2);
    ctx.closePath(); ctx.fill();

    for (let i = 0; i < 4; i++) {
      const tx = -W * 0.34 + i * W * 0.22 - off * 0.5, ty = H * 0.3 + (i % 2) * H * 0.05;
      ctx.fillStyle = '#5b3a24';
      rr(ctx, tx - W * 0.006, ty, W * 0.012, H * 0.05, 3); ctx.fill();
      circle(ctx, tx, ty - H * 0.005, W * 0.035, i % 2 ? '#4f9c3a' : '#63b348');
      circle(ctx, tx - W * 0.02, ty + H * 0.008, W * 0.026, '#57a641');
      circle(ctx, tx + W * 0.02, ty + H * 0.008, W * 0.026, '#57a641');
    }
  },

  space(ctx, W, H, off) {
    ctx.fillStyle = '#04060f'; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);
    const neb = ctx.createRadialGradient(-W * 0.2, -H * 0.2, 10, -W * 0.2, -H * 0.2, W * 0.75);
    neb.addColorStop(0, '#5b2a8f66'); neb.addColorStop(0.5, '#3a1a6a22'); neb.addColorStop(1, '#5b2a8f00');
    ctx.fillStyle = neb; ctx.fillRect(-W / 2, -H / 2, W, H);
    const neb2 = ctx.createRadialGradient(W * 0.32, H * 0.18, 10, W * 0.32, H * 0.18, W * 0.65);
    neb2.addColorStop(0, '#1c6f9c55'); neb2.addColorStop(1, '#1c6f9c00');
    ctx.fillStyle = neb2; ctx.fillRect(-W / 2, -H / 2, W, H);

    const rnd = srand(7);
    for (let i = 0; i < 190; i++) {
      const x = (rnd() - 0.5) * W, y = (rnd() - 0.5) * H;
      ctx.globalAlpha = 0.25 + rnd() * 0.75;
      circle(ctx, x, y, rnd() * 2.2 + 0.5, '#ffffff');
    }
    ctx.globalAlpha = 1;
    const sx = -W * 0.3, sy = -H * 0.3;
    ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + W * 0.09, sy + H * 0.035); ctx.stroke();
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(sx + W * 0.1, sy + H * 0.039); ctx.lineTo(sx + W * 0.16, sy + H * 0.062); ctx.stroke();

    const px = W * 0.28, py = H * 0.16, pr = W * 0.24;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(px, py, pr * 1.75, pr * 0.45, -0.32, 0, 7);
    ctx.strokeStyle = '#9fe0ff66'; ctx.lineWidth = pr * 0.1; ctx.stroke();
    ctx.restore();
    const pg = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
    pg.addColorStop(0, '#8fd9ff'); pg.addColorStop(0.55, '#2b6fd6'); pg.addColorStop(1, '#0e2f66');
    circle(ctx, px, py, pr, pg);
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#0a1a3a';
    for (let i = 0; i < 5; i++) {
      const a = rnd() * 6.28, d = rnd() * pr * 0.7;
      ctx.beginPath(); ctx.ellipse(px + Math.cos(a) * d, py + Math.sin(a) * d, pr * 0.18, pr * 0.12, a, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(px, py, pr * 1.75, pr * 0.45, -0.32, 0, Math.PI); ctx.clip();
    ctx.strokeStyle = '#bfeaff88'; ctx.lineWidth = pr * 0.1; ctx.stroke();
    ctx.restore();
    circle(ctx, -W * 0.34, H * 0.3, W * 0.045, '#8d93a8');
    circle(ctx, -W * 0.36, H * 0.29, W * 0.012, '#6d7285');
  },

  neon(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#160a2e'); g.addColorStop(0.5, '#4a1160'); g.addColorStop(0.72, '#ff2e88'); g.addColorStop(1, '#1a0a26');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);
    const rnd = srand(41);
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.3 + rnd() * 0.6;
      circle(ctx, (rnd() - 0.5) * W, -H / 2 + rnd() * H * 0.45, rnd() * 1.8 + 0.5, '#ffffff');
    }
    ctx.globalAlpha = 1;
    const horizon = H * 0.1;
    ctx.save();
    ctx.beginPath(); ctx.rect(-W / 2, -H / 2, W, horizon + H / 2); ctx.clip();
    const sg = ctx.createLinearGradient(0, horizon - W * 0.36, 0, horizon);
    sg.addColorStop(0, '#ffe66d'); sg.addColorStop(0.6, '#ff9a4d'); sg.addColorStop(1, '#ff3d81');
    circle(ctx, 0, horizon - W * 0.1, W * 0.27, sg);
    ctx.fillStyle = '#4a1160';
    for (let i = 0; i < 7; i++) ctx.fillRect(-W / 2, horizon - W * 0.28 + i * W * 0.05, W, W * 0.008 + i * 2.4);
    ctx.restore();

    ctx.fillStyle = '#1d0a2c';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 60, horizon);
    ctx.lineTo(-W * 0.34, horizon - H * 0.1);
    ctx.lineTo(-W * 0.22, horizon - H * 0.04);
    ctx.lineTo(-W * 0.05, horizon - H * 0.13);
    ctx.lineTo(W * 0.1, horizon - H * 0.05);
    ctx.lineTo(W * 0.3, horizon - H * 0.11);
    ctx.lineTo(W / 2 + 60, horizon);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#ff5eb444'; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const y = horizon + Math.pow(i / 15, 2.3) * (H / 2 - horizon);
      ctx.beginPath(); ctx.moveTo(-W / 2, y); ctx.lineTo(W / 2, y); ctx.stroke();
    }
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(i * W * 0.08, horizon);
      ctx.lineTo(i * W * 0.44, H / 2);
      ctx.stroke();
    }
  },

  room(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#4a3757'); g.addColorStop(1, '#2b1f34');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 80, -H / 2, W + 160, H);
    ctx.strokeStyle = '#543e61'; ctx.lineWidth = 3;
    for (let i = 1; i < 7; i++) {
      const x = -W / 2 + (W / 7) * i;
      ctx.beginPath(); ctx.moveTo(x, -H / 2); ctx.lineTo(x, H * 0.22); ctx.stroke();
    }
    const fy = H * 0.22;
    ctx.fillStyle = '#5b4230';
    ctx.fillRect(-W / 2 - 80, fy, W + 160, H / 2 - fy);
    ctx.strokeStyle = '#4a3527'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-W / 2, fy + 18 + i * (H * 0.05)); ctx.lineTo(W / 2, fy + 18 + i * (H * 0.05)); ctx.stroke();
    }
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(-W / 2 - 80, fy - H * 0.012, W + 160, H * 0.014);

    ctx.fillStyle = '#7b3f52';
    rr(ctx, -W * 0.34, H * 0.34, W * 0.68, H * 0.13, 14); ctx.fill();
    ctx.strokeStyle = '#a45c72'; ctx.lineWidth = 4;
    rr(ctx, -W * 0.31, H * 0.355, W * 0.62, H * 0.1, 10); ctx.stroke();

    const wx = -W * 0.24, wy = -H * 0.3, ww = W * 0.4, wh = H * 0.32;
    ctx.fillStyle = '#20182a';
    rr(ctx, wx - 8, wy - 8, ww + 16, wh + 16, 8); ctx.fill();
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#0d1b3d'); sky.addColorStop(1, '#33588f');
    ctx.fillStyle = sky; rr(ctx, wx, wy, ww, wh, 5); ctx.fill();
    const rnd = srand(23);
    for (let i = 0; i < 26; i++) {
      ctx.globalAlpha = 0.5 + rnd() * 0.5;
      circle(ctx, wx + 8 + rnd() * (ww - 16), wy + 8 + rnd() * (wh - 16), rnd() * 1.9 + 0.6, '#fff');
    }
    ctx.globalAlpha = 1;
    circle(ctx, wx + ww * 0.72, wy + wh * 0.26, ww * 0.055, '#fff6cf');
    ctx.fillStyle = '#2a2038';
    ctx.fillRect(wx + ww / 2 - 4, wy, 8, wh);
    ctx.fillRect(wx, wy + wh / 2 - 4, ww, 8);
    ctx.fillStyle = '#8e4a63';
    ctx.beginPath();
    ctx.moveTo(wx - 14, wy - 12);
    ctx.quadraticCurveTo(wx + ww * 0.1, wy + wh * 0.4, wx - 6, wy + wh + 14);
    ctx.lineTo(wx - 26, wy + wh + 14);
    ctx.lineTo(wx - 26, wy - 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a3e55';
    ctx.beginPath();
    ctx.moveTo(wx + ww + 14, wy - 12);
    ctx.quadraticCurveTo(wx + ww * 0.9, wy + wh * 0.4, wx + ww + 6, wy + wh + 14);
    ctx.lineTo(wx + ww + 26, wy + wh + 14);
    ctx.lineTo(wx + ww + 26, wy - 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3550';
    rr(ctx, wx - 30, wy - 22, ww + 60, 12, 6); ctx.fill();

    ctx.fillStyle = '#3f5f74';
    rr(ctx, W * 0.1, fy - H * 0.02, W * 0.4, H * 0.14, 12); ctx.fill();
    ctx.fillStyle = '#4d7189';
    rr(ctx, W * 0.1, fy - H * 0.1, W * 0.4, H * 0.1, 12); ctx.fill();
    ctx.fillStyle = '#3f5f74';
    rr(ctx, W * 0.08, fy - H * 0.06, W * 0.04, H * 0.14, 8); ctx.fill();
    rr(ctx, W * 0.48, fy - H * 0.06, W * 0.04, H * 0.14, 8); ctx.fill();

    ctx.strokeStyle = '#2a2030'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W * 0.33, -H / 2); ctx.lineTo(W * 0.33, -H * 0.34); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(W * 0.3, -H * 0.34); ctx.lineTo(W * 0.36, -H * 0.34);
    ctx.lineTo(W * 0.35, -H * 0.29); ctx.lineTo(W * 0.31, -H * 0.29);
    ctx.closePath(); ctx.fill();
    const lg = ctx.createRadialGradient(W * 0.33, -H * 0.3, 4, W * 0.33, -H * 0.3, W * 0.3);
    lg.addColorStop(0, '#ffe9a83a'); lg.addColorStop(1, '#ffe9a800');
    ctx.fillStyle = lg; ctx.fillRect(-W / 2, -H / 2, W, H);
  }
,
  /* ---------- مشاهد كاملة بثلاث طبقات (بعيد / وسط / قريب) ---------- */
  street(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#8fc7ea'); g.addColorStop(0.55, '#cfe6f5'); g.addColorStop(1, '#f2e7cf');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.25, 0);
    for (let i = -2; i < 7; i++) {
      const bx = -W * 0.6 + i * W * 0.26, bh = H * (0.2 + ((i * 37) % 5) * 0.035);
      ctx.fillStyle = i % 2 ? '#c3cfdc' : '#b3c1d1';
      rr(ctx, bx, -H * 0.05 - bh, W * 0.2, bh, 6); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.65, 0);
    const rnd = srand(7);
    for (let i = -1; i < 5; i++) {
      const bx = -W * 0.55 + i * W * 0.3, bh = H * (0.34 + rnd() * 0.14), bw = W * 0.24;
      ctx.fillStyle = i % 2 ? '#e8d9c0' : '#dccbb0';
      rr(ctx, bx, -H * 0.02 - bh, bw, bh, 4); ctx.fill();
      windowsGrid(ctx, bx + bw * 0.12, -H * 0.02 - bh + bh * 0.12, bw * 0.76, bh * 0.72, rnd, 0.5, '#f6e2a8', '#b9a488');
      ctx.fillStyle = 'rgba(60,50,40,.12)';
      rr(ctx, bx, -H * 0.02 - bh, bw, bh * 0.08, 4); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#b9b2a4'; ctx.fillRect(-W / 2 - 100, H * 0.34, W + 200, H * 0.2);
    ctx.fillStyle = '#9a9384'; ctx.fillRect(-W / 2 - 100, H * 0.34, W + 200, H * 0.012);
    streetLamp(ctx, -W * 0.22, H * 0.36, H * 0.3, '#6b6f76', '#ffe9a8');
    drawTree(ctx, W * 0.3, '#3f8f52');
    ctx.restore();
  },

  cafe(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#3a2a20'); g.addColorStop(0.6, '#5a4132'); g.addColorStop(1, '#3a2a20');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#6b4d3a'; ctx.fillRect(-W / 2 - 100, -H * 0.42, W + 200, H * 0.5);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#4e372a'; rr(ctx, -W * 0.42 + i * W * 0.22, -H * 0.36, W * 0.16, H * 0.02, 2); ctx.fill();
      for (let j = 0; j < 4; j++) circle(ctx, -W * 0.38 + i * W * 0.22 + j * W * 0.035, -H * 0.4, W * 0.016, j % 2 ? '#d9a05b' : '#8ec4a6');
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.6, 0);
    ctx.fillStyle = '#8a5c3a'; rr(ctx, -W * 0.34, H * 0.16, W * 0.3, H * 0.03, 6); ctx.fill();
    ctx.fillRect(-W * 0.32, H * 0.19, W * 0.02, H * 0.16);
    ctx.fillRect(-W * 0.06, H * 0.19, W * 0.02, H * 0.16);
    circle(ctx, -W * 0.24, H * 0.13, W * 0.028, '#f3ece0');
    ctx.fillStyle = '#7d4b32'; rr(ctx, W * 0.02, H * 0.1, W * 0.12, H * 0.2, 8); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    circle(ctx, W * 0.26, H * 0.34, W * 0.045, '#f7f2e6');
    circle(ctx, W * 0.26, H * 0.335, W * 0.032, '#7a4a2a');
    const lg = ctx.createRadialGradient(0, -H * 0.34, 10, 0, -H * 0.34, W * 0.5);
    lg.addColorStop(0, '#ffd88a44'); lg.addColorStop(1, '#ffd88a00');
    ctx.fillStyle = lg; ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.strokeStyle = '#2b1f18'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -H / 2); ctx.lineTo(0, -H * 0.36); ctx.stroke();
    circle(ctx, 0, -H * 0.34, W * 0.035, '#ffe0a0');
    ctx.restore();
  },

  home(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#efe6d8'); g.addColorStop(1, '#d9cbb8');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#cbb99f'; ctx.fillRect(-W / 2 - 100, H * 0.2, W + 200, H * 0.3);
    ctx.fillStyle = '#a7d3ea'; rr(ctx, -W * 0.3, -H * 0.34, W * 0.26, H * 0.22, 6); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.strokeRect(-W * 0.3, -H * 0.34, W * 0.26, H * 0.22);
    ctx.beginPath(); ctx.moveTo(-W * 0.17, -H * 0.34); ctx.lineTo(-W * 0.17, -H * 0.12);
    ctx.moveTo(-W * 0.3, -H * 0.23); ctx.lineTo(-W * 0.04, -H * 0.23); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.65, 0);
    ctx.fillStyle = '#8b6b4a'; rr(ctx, W * 0.04, -H * 0.06, W * 0.3, H * 0.1, 6); ctx.fill();
    ctx.fillStyle = '#6f533a'; rr(ctx, W * 0.04, H * 0.04, W * 0.3, H * 0.04, 4); ctx.fill();
    for (let i = 0; i < 5; i++) circle(ctx, -W * 0.3 + i * W * 0.02, -H * 0.16, W * 0.03, '#5c8f52');
    ctx.fillStyle = '#b4703f'; rr(ctx, -W * 0.32, -H * 0.06, W * 0.06, H * 0.07, 4); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#7d5a3c'; rr(ctx, -W * 0.22, H * 0.26, W * 0.44, H * 0.06, 8); ctx.fill();
    ctx.fillStyle = '#95714c'; rr(ctx, -W * 0.2, H * 0.32, W * 0.4, H * 0.1, 6); ctx.fill();
    ctx.restore();
  },

  school(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#9fd0f0'); g.addColorStop(1, '#e8f2d8');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.22, 0);
    cloudShape(ctx, -W * 0.25, -H * 0.3, W * 0.12, '#ffffff', null);
    cloudShape(ctx, W * 0.22, -H * 0.36, W * 0.09, '#ffffff', null);
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.62, 0);
    ctx.fillStyle = '#e9dfc8'; rr(ctx, -W * 0.42, -H * 0.2, W * 0.84, H * 0.34, 6); ctx.fill();
    ctx.fillStyle = '#c9bda2'; rr(ctx, -W * 0.42, -H * 0.22, W * 0.84, H * 0.05, 6); ctx.fill();
    const rnd = srand(21);
    windowsGrid(ctx, -W * 0.36, -H * 0.12, W * 0.72, H * 0.18, rnd, 0.4, '#bfe0ef', '#9c9078');
    ctx.fillStyle = '#8a6f52'; rr(ctx, -W * 0.06, 0, W * 0.12, H * 0.14, 4); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#a9b59a'; ctx.fillRect(-W / 2 - 100, H * 0.3, W + 200, H * 0.24);
    ctx.fillStyle = '#8f9c80'; ctx.fillRect(-W / 2 - 100, H * 0.3, W + 200, H * 0.012);
    ctx.strokeStyle = '#6b6f76'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-W * 0.3, H * 0.34); ctx.lineTo(-W * 0.3, H * 0.16);
    ctx.moveTo(W * 0.3, H * 0.34); ctx.lineTo(W * 0.3, H * 0.16); ctx.stroke();
    ctx.fillStyle = '#6b6f76'; rr(ctx, -W * 0.36, H * 0.14, W * 0.12, H * 0.025, 4); ctx.fill();
    ctx.restore();
  },

  office(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#dfe7ee'); g.addColorStop(1, '#c3cedb');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#b9c6d4'; ctx.fillRect(-W / 2 - 100, -H * 0.36, W + 200, H * 0.42);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#a9b8c8'; ctx.fillRect(-W * 0.42 + i * W * 0.24, -H * 0.36, W * 0.006, H * 0.42);
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.62, 0);
    ctx.fillStyle = '#8f9aa8'; rr(ctx, -W * 0.36, H * 0.02, W * 0.5, H * 0.03, 4); ctx.fill();
    ctx.fillStyle = '#3c4a5c'; rr(ctx, -W * 0.2, -H * 0.06, W * 0.16, H * 0.09, 3); ctx.fill();
    ctx.fillStyle = '#5f7185'; rr(ctx, -W * 0.32, H * 0.05, W * 0.42, H * 0.16, 4); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#5c6b7d'; rr(ctx, W * 0.16, H * 0.16, W * 0.2, H * 0.22, 6); ctx.fill();
    ctx.fillStyle = '#7b8b9d'; rr(ctx, W * 0.18, H * 0.06, W * 0.16, H * 0.1, 6); ctx.fill();
    ctx.restore();
  },

  market(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#f2d9a8'); g.addColorStop(1, '#e3b57e');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.22, 0);
    const cols = ['#c94f4f', '#3f8f6a', '#c9a13f', '#4f6ec9', '#b45fa8'];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(-W * 0.5 + i * W * 0.14, -H * 0.28);
      ctx.lineTo(-W * 0.43 + i * W * 0.14, -H * 0.2);
      ctx.lineTo(-W * 0.57 + i * W * 0.14, -H * 0.2);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.62, 0);
    for (let i = 0; i < 3; i++) {
      const bx = -W * 0.4 + i * W * 0.3;
      ctx.fillStyle = '#9c7346'; rr(ctx, bx, H * 0.08, W * 0.22, H * 0.06, 4); ctx.fill();
      ctx.fillStyle = '#7d5a36'; ctx.fillRect(bx + W * 0.02, H * 0.14, W * 0.02, H * 0.14);
      ctx.fillRect(bx + W * 0.18, H * 0.14, W * 0.02, H * 0.14);
      for (let j = 0; j < 4; j++) circle(ctx, bx + W * 0.03 + j * W * 0.045, H * 0.05, W * 0.018, j % 2 ? '#d9542f' : '#e8b23a');
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#cbb183'; ctx.fillRect(-W / 2 - 100, H * 0.32, W + 200, H * 0.22);
    ctx.fillStyle = '#b49a6d'; ctx.fillRect(-W / 2 - 100, H * 0.32, W + 200, H * 0.012);
    ctx.restore();
  },

  nile(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#ffcf8a'); g.addColorStop(0.42, '#f7a86a'); g.addColorStop(1, '#4a6f8f');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.18, 0);
    circle(ctx, -W * 0.2, -H * 0.28, W * 0.09, '#fff0c2');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.6, 0);
    ctx.fillStyle = '#3f5a70';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 100, H * 0.16);
    for (let x = -W / 2 - 100; x < W / 2 + 100; x += W * 0.08) {
      ctx.lineTo(x, H * 0.16 - Math.sin(x * 0.02) * H * 0.02);
    }
    ctx.lineTo(W / 2 + 100, H / 2); ctx.lineTo(-W / 2 - 100, H / 2); ctx.closePath(); ctx.fill();
    palm(ctx, -W * 0.34, H * 0.18, H * 0.26, '#6b4a2f', '#2f7a4a');
    palm(ctx, W * 0.28, H * 0.17, H * 0.22, '#6b4a2f', '#2f7a4a');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#1f3b4f';
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 100, H * 0.4);
    for (let x = -W / 2 - 100; x < W / 2 + 100; x += W * 0.05) {
      ctx.lineTo(x, H * 0.4 + Math.sin(x * 0.03) * H * 0.012);
    }
    ctx.lineTo(W / 2 + 100, H / 2); ctx.lineTo(-W / 2 - 100, H / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1f16';
    ctx.beginPath(); ctx.moveTo(-W * 0.1, H * 0.36); ctx.lineTo(W * 0.22, H * 0.36);
    ctx.lineTo(W * 0.16, H * 0.42); ctx.lineTo(-W * 0.16, H * 0.42); ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  desert(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#ffd9a0'); g.addColorStop(0.5, '#f5b877'); g.addColorStop(1, '#e0a25f');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.18, 0);
    circle(ctx, W * 0.16, -H * 0.3, W * 0.08, '#fff3cf');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.58, 0);
    ctx.fillStyle = '#e0b57c';
    ctx.beginPath(); ctx.moveTo(-W / 2 - 100, H * 0.06);
    for (let x = -W / 2 - 100; x < W / 2 + 100; x += W * 0.06) ctx.lineTo(x, H * 0.06 - Math.sin(x * 0.012) * H * 0.09);
    ctx.lineTo(W / 2 + 100, H / 2); ctx.lineTo(-W / 2 - 100, H / 2); ctx.closePath(); ctx.fill();
    palm(ctx, W * 0.24, H * 0.1, H * 0.24, '#8a6134', '#3f8f52');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#d7a76a';
    ctx.beginPath(); ctx.moveTo(-W / 2 - 100, H * 0.3);
    for (let x = -W / 2 - 100; x < W / 2 + 100; x += W * 0.05) ctx.lineTo(x, H * 0.3 - Math.sin(x * 0.02) * H * 0.045);
    ctx.lineTo(W / 2 + 100, H / 2); ctx.lineTo(-W / 2 - 100, H / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c19459';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-W * 0.2 + i * W * 0.22, H * 0.4, W * 0.06, H * 0.012, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  },

  bedroom(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#2b3155'); g.addColorStop(1, '#1a1f38');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#3a4270'; ctx.fillRect(-W / 2 - 100, H * 0.18, W + 200, H * 0.32);
    ctx.fillStyle = '#9fc7e8'; rr(ctx, W * 0.06, -H * 0.34, W * 0.26, H * 0.22, 6); ctx.fill();
    circle(ctx, W * 0.3, -H * 0.4, W * 0.03, '#ffe9a8');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.62, 0);
    ctx.fillStyle = '#5a4a6b'; rr(ctx, -W * 0.4, H * 0.02, W * 0.44, H * 0.06, 6); ctx.fill();
    ctx.fillStyle = '#6f5c85'; rr(ctx, -W * 0.38, H * 0.08, W * 0.4, H * 0.24, 8); ctx.fill();
    ctx.fillStyle = '#e8e2f0'; rr(ctx, -W * 0.34, H * 0.04, W * 0.14, H * 0.05, 8); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#3d3450'; rr(ctx, W * 0.14, H * 0.14, W * 0.2, H * 0.24, 6); ctx.fill();
    const lg = ctx.createRadialGradient(W * 0.24, H * 0.02, 6, W * 0.24, H * 0.02, W * 0.3);
    lg.addColorStop(0, '#ffe0a055'); lg.addColorStop(1, '#ffe0a000');
    ctx.fillStyle = lg; ctx.fillRect(-W / 2, -H / 2, W, H);
    circle(ctx, W * 0.24, H * 0.02, W * 0.035, '#ffe0a0');
    ctx.restore();
  },

  metro(ctx, W, H, off) {
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#20242e'); g.addColorStop(1, '#12151c');
    ctx.fillStyle = g; ctx.fillRect(-W / 2 - 100, -H / 2, W + 200, H);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#2c3240'; ctx.fillRect(-W / 2 - 100, -H * 0.4, W + 200, H * 0.3);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#f0e6c8'; rr(ctx, -W * 0.44 + i * W * 0.2, -H * 0.34, W * 0.16, H * 0.03, 4); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.6, 0);
    ctx.fillStyle = '#3a4250'; ctx.fillRect(-W / 2 - 100, H * 0.1, W + 200, H * 0.06);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#4b5566';
      rr(ctx, -W * 0.42 + i * W * 0.24, H * 0.02, W * 0.16, H * 0.08, 4); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.05, 0);
    ctx.fillStyle = '#c9a13f'; ctx.fillRect(-W / 2 - 100, H * 0.3, W + 200, H * 0.02);
    ctx.fillStyle = '#5a626f'; ctx.fillRect(-W / 2 - 100, H * 0.32, W + 200, H * 0.22);
    ctx.strokeStyle = '#8f98a8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-W * 0.2, H * 0.32); ctx.lineTo(-W * 0.2, -H * 0.2); ctx.stroke();
    ctx.restore();
  }
};
