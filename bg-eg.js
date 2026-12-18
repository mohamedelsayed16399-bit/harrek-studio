/* خلفيات مصرية إضافية (20) — ملف منفصل عشان حجم index.html يفضل صغير */
(function () {
  const H = window.HK;
  if (!H || !H.U || !H.BG) { console.warn('bg-eg: HK not ready'); return; }
  const { bgSky, warmGlow, hexA, circle, rr, srand, cloudShape, palm, bulb, drawTree, clamp, shade, cloth, railing, winRow, windowsGrid, streetLamp } = H.U;
  const EG_GROUND = { pyramids: 0.80, corniche: 0.82, hawsh: 0.80, farm: 0.78, oldcairo: 0.82,
    wedding: 0.80, stadium: 0.82, mosque: 0.82, classroom: 0.82, pharmacy: 0.82,
    bakery: 0.82, gym: 0.84, clinic: 0.82, train: 0.84, beach: 0.78,
    mountain: 0.84, garden: 0.80, mall: 0.82, workshop: 0.84, bridge: 0.82 };
function egY(gf, H) { return -H / 2 + H * gf; }

/* أرضية بمنظور + بلاط */
function egFloor(ctx, W, H, gy, c1, c2, lineCol, cols, rows) {
  const g = ctx.createLinearGradient(0, gy, 0, H / 2);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 10);
  if (!lineCol) return;
  ctx.strokeStyle = lineCol;
  const n = cols || 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const xb = -W * 0.9 + W * 1.8 * t;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(xb, H / 2 + 20); ctx.stroke();
  }
  const m = rows || 5;
  for (let j = 1; j <= m; j++) {
    const p = Math.pow(j / m, 1.9);
    const y = gy + (H / 2 - gy) * p;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, y); ctx.lineTo(W / 2 + 120, y); ctx.stroke();
  }
}
/* حيطة متدرجة */
function egWall(ctx, W, H, gy, top, bot) {
  const g = ctx.createLinearGradient(0, -H / 2, 0, gy);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(-W / 2 - 120, -H / 2 - 10, W + 240, gy + H / 2 + 20);
}
/* ظل أرضي */
function egShadow(ctx, x, y, w, h, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, w);
  g.addColorStop(0, 'rgba(0,0,0,' + (a === undefined ? 0.34 : a) + ')');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w); ctx.translate(-x, -y);
  ctx.beginPath(); ctx.arc(x, y, w, 0, 7); ctx.fill(); ctx.restore();
}
/* هرم بلونين (وش مضيء + وش ظل) */
function egPyr(ctx, cx, baseY, w, h, lit, shade, edge) {
  ctx.fillStyle = lit;
  ctx.beginPath(); ctx.moveTo(cx, baseY - h); ctx.lineTo(cx - w / 2, baseY); ctx.lineTo(cx, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade;
  ctx.beginPath(); ctx.moveTo(cx, baseY - h); ctx.lineTo(cx, baseY); ctx.lineTo(cx + w / 2, baseY); ctx.closePath(); ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1.5, w * 0.006);
    ctx.beginPath(); ctx.moveTo(cx, baseY - h); ctx.lineTo(cx, baseY); ctx.stroke();
  }
}
/* قبة + منارة */
function egDome(ctx, x, y, w, col, hi) {
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, hi || '#ffffff'); g.addColorStop(1, col);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w / 2, y - w * 0.78, x, y - w * 0.78);
  ctx.quadraticCurveTo(x + w / 2, y - w * 0.78, x + w / 2, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x, y - w * 0.78); ctx.lineTo(x - w * 0.03, y - w * 0.95);
  ctx.lineTo(x + w * 0.03, y - w * 0.95); ctx.closePath(); ctx.fill();
  circle(ctx, x, y - w * 0.99, w * 0.035, '#f6d98a');
}
function egMinaret(ctx, x, baseY, h, col, lit) {
  const w = h * 0.11;
  ctx.fillStyle = col;
  ctx.fillRect(x - w / 2, baseY - h * 0.72, w, h * 0.72);
  ctx.fillStyle = lit || col;
  ctx.fillRect(x - w / 2, baseY - h * 0.72, w * 0.34, h * 0.72);
  ctx.fillStyle = col;
  ctx.fillRect(x - w * 0.8, baseY - h * 0.78, w * 1.6, h * 0.06);
  ctx.beginPath(); ctx.moveTo(x - w * 0.7, baseY - h * 0.78);
  ctx.lineTo(x, baseY - h * 0.95); ctx.lineTo(x + w * 0.7, baseY - h * 0.78); ctx.closePath(); ctx.fill();
  circle(ctx, x, baseY - h * 0.99, w * 0.16, '#f6d98a');
  warmGlow(ctx, x, baseY - h * 0.95, h * 0.2, '#ffd98a', 0.5);
}


const BG_EG = {
  /* 1) أهرامات الجيزة وقت الغروب */
  pyramids(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#1d1440'], [0.28, '#5c2f63'], [0.5, '#c05a52'], [0.68, '#f0913f'], [0.82, '#f7b96b'], [1, '#e8a05a']]);
    const sx = W * 0.16 - off * 0.04, sy = egY(0.66, H);
    warmGlow(ctx, sx, sy, W * 0.55, '#ffca7a', 1.15);
    circle(ctx, sx, sy, W * 0.075, '#fff2c8');
    const gy = egY(0.80, H);
    const rnd = srand(411);
    ctx.save(); ctx.translate(-off * 0.12, 0);
    for (let i = 0; i < 26; i++) {
      ctx.globalAlpha = 0.25 + rnd() * 0.3;
      circle(ctx, (rnd() - 0.5) * W * 0.7, -H * 0.42 + rnd() * H * 0.1, rnd() * 1.4 + 0.5, '#ffe8c0');
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.28, 0);
    ctx.fillStyle = '#a9703f';
    ctx.beginPath(); ctx.moveTo(-W * 0.7, gy);
    for (let x = -W * 0.7; x < W * 0.7; x += W * 0.1) {
      ctx.lineTo(x, gy - Math.sin(x * 0.006) * H * 0.018 - H * 0.012);
    }
    ctx.lineTo(W * 0.7, gy); ctx.closePath(); ctx.fill();
    egPyr(ctx, -W * 0.16, gy + 2, W * 0.52, H * 0.30, '#e9b877', '#b8823f', '#f7d9a8');
    egPyr(ctx, W * 0.30, gy + 2, W * 0.34, H * 0.20, '#dda962', '#a9762f', '#eec891');
    egPyr(ctx, W * 0.02, gy + 2, W * 0.20, H * 0.115, '#d5a05a', '#9d6a2c', '#e6c084');
    ctx.restore();
    const g2 = ctx.createLinearGradient(0, gy, 0, H / 2);
    g2.addColorStop(0, '#d99a55'); g2.addColorStop(0.5, '#c9873f'); g2.addColorStop(1, '#8f5c28');
    ctx.fillStyle = g2;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.9, 0);
    ctx.fillStyle = 'rgba(120,78,32,.35)';
    for (let i = 0; i < 12; i++) {
      const y = gy + (H / 2 - gy) * Math.pow(i / 12, 1.6) + 6;
      ctx.beginPath();
      ctx.moveTo(-W / 2 - 120, y);
      for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.12) {
        ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * H * 0.006);
      }
      ctx.lineTo(W / 2 + 120, y + H * 0.012); ctx.lineTo(-W / 2 - 120, y + H * 0.012);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },

  /* 2) كورنيش إسكندرية */
  corniche(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#243b63'], [0.3, '#4b6c92'], [0.52, '#a8bfd0'], [0.6, '#e9d3b0'], [1, '#cfb894']]);
    const seaY = egY(0.58, H), gy = egY(0.82, H);
    const sx = W * 0.30 - off * 0.05, sy = egY(0.44, H);
    warmGlow(ctx, sx, sy, W * 0.5, '#ffe1a8', 0.8);
    circle(ctx, sx, sy, W * 0.062, '#fff4d4');
    const rnd = srand(77);
    ctx.save(); ctx.translate(-off * 0.15, 0);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.1 + i * 0.03) + ')';
      ctx.beginPath();
      ctx.ellipse(-W * 0.3 + i * W * 0.22, -H * 0.30 + (i % 3) * H * 0.03, W * 0.12, H * 0.012, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    const sg = ctx.createLinearGradient(0, seaY, 0, gy);
    sg.addColorStop(0, '#4f7f9a'); sg.addColorStop(0.45, '#2f6480'); sg.addColorStop(1, '#1e4a63');
    ctx.fillStyle = sg;
    ctx.fillRect(-W / 2 - 120, seaY, W + 240, gy - seaY + 4);
    for (let i = 0; i < 40; i++) {
      const y = seaY + (gy - seaY) * rnd();
      const w = W * (0.04 + rnd() * 0.14);
      ctx.globalAlpha = 0.10 + rnd() * 0.28;
      ctx.fillStyle = '#dff1ff';
      rr(ctx, (rnd() - 0.5) * W * 1.2 - off * 0.35, y, w, Math.max(1.5, H * 0.0035), 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(-off * 0.45, 0);
    const mtop = seaY + (gy - seaY) * 0.06;
    const mh = (gy - seaY) * 0.94;
    ctx.fillStyle = '#cfbf9a';
    ctx.fillRect(-W * 0.03, mtop, W * 0.13, mh);
    ctx.fillStyle = '#b9a884';
    ctx.fillRect(-W * 0.03, mtop, W * 0.045, mh);
    ctx.fillStyle = '#e0d2b0';
    ctx.fillRect(-W * 0.045, mtop - H * 0.012, W * 0.16, H * 0.014);
    ctx.fillStyle = '#a89878';
    ctx.fillRect(-W * 0.05, gy - H * 0.012, W * 0.17, H * 0.014);
    ctx.fillStyle = '#4a5a6a';
    ctx.beginPath(); ctx.moveTo(W * 0.24, seaY + 2); ctx.lineTo(W * 0.46, seaY + 2);
    ctx.lineTo(W * 0.44, seaY + H * 0.05); ctx.lineTo(W * 0.26, seaY + H * 0.05); ctx.closePath(); ctx.fill();
    ctx.restore();
    const rg = ctx.createLinearGradient(0, gy, 0, H / 2);
    rg.addColorStop(0, '#6d6a66'); rg.addColorStop(1, '#3f3d3c');
    ctx.fillStyle = rg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = gy + (H / 2 - gy) * (0.25 + i * 0.28);
      ctx.beginPath(); ctx.moveTo(-W / 2 - 120, y); ctx.lineTo(W / 2 + 120, y); ctx.stroke();
    }
    ctx.save(); ctx.translate(-off * 1.0, 0);
    ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = Math.max(3, H * 0.007);
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, gy - H * 0.055); ctx.lineTo(W / 2 + 120, gy - H * 0.055); ctx.stroke();
    for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.055) {
      ctx.lineWidth = Math.max(2, H * 0.005);
      ctx.beginPath(); ctx.moveTo(x, gy - H * 0.055); ctx.lineTo(x, gy - H * 0.005); ctx.stroke();
    }
    ctx.restore();
  },

  /* 3) حوش البيت */
  hawsh(ctx, W, H, off) {
    const gy = egY(0.80, H);
    egWall(ctx, W, H, gy, '#5a4a52', '#8d7a72');
    const rnd = srand(303);
    ctx.save(); ctx.translate(-off * 0.25, 0);
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.05 + rnd() * 0.09;
      ctx.fillStyle = rnd() < 0.5 ? '#2a1e22' : '#e8dcc8';
      const bx = (rnd() - 0.5) * W * 1.2, by = -H / 2 + rnd() * (gy + H / 2);
      rr(ctx, bx, by, W * 0.03, H * 0.012, 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#4a3a3a';
    rr(ctx, -W * 0.16, gy - H * 0.34, W * 0.32, H * 0.34, 6); ctx.fill();
    const dg = ctx.createLinearGradient(0, gy - H * 0.34, 0, gy);
    dg.addColorStop(0, '#7a5a3f'); dg.addColorStop(1, '#4d3524');
    ctx.fillStyle = dg;
    rr(ctx, -W * 0.14, gy - H * 0.32, W * 0.28, H * 0.32, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) {
      const x = -W * 0.14 + (W * 0.28 * i) / 5;
      ctx.beginPath(); ctx.moveTo(x, gy - H * 0.32); ctx.lineTo(x, gy); ctx.stroke();
    }
    circle(ctx, W * 0.115, gy - H * 0.16, W * 0.012, '#d8b45a');
    ctx.fillStyle = '#c9a94a';
    rr(ctx, -W * 0.30, gy - H * 0.36, W * 0.10, H * 0.05, 4); ctx.fill();
    ctx.fillStyle = '#8fb4c9';
    rr(ctx, -W * 0.28, gy - H * 0.31, W * 0.06, H * 0.05, 4); ctx.fill();
    warmGlow(ctx, W * 0.34, gy - H * 0.40, W * 0.22, '#ffca7a', 0.7);
    bulb(ctx, W * 0.34, gy - H * 0.40, W * 0.014, '#ffd28a');
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.8, 0);
    ctx.strokeStyle = '#c8bca8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-W * 0.5, -H * 0.22); ctx.lineTo(W * 0.5, -H * 0.20); ctx.stroke();
    ['#e07a7a', '#7ab0e0', '#e0c87a'].forEach((c, i) => {
      cloth(ctx, -W * 0.30 + i * W * 0.20, -H * 0.215 + i * H * 0.008, W * 0.13, H * 0.10, c);
    });
    ctx.restore();
    egFloor(ctx, W, H, gy, '#b7a58c', '#6f6152', 'rgba(60,45,30,.20)', 6, 5);
    ctx.save(); ctx.translate(-off * 1.0, 0);
    egShadow(ctx, -W * 0.26, gy + H * 0.05, W * 0.10, H * 0.02, 0.3);
    ctx.fillStyle = '#8a5c3a';
    ctx.beginPath(); ctx.moveTo(-W * 0.30, gy + H * 0.05); ctx.lineTo(-W * 0.22, gy + H * 0.05);
    ctx.lineTo(-W * 0.235, gy - H * 0.06); ctx.lineTo(-W * 0.285, gy - H * 0.06); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.42;
      ctx.fillStyle = i % 2 ? '#3f8f4a' : '#4fa85a';
      ctx.beginPath();
      ctx.ellipse(-W * 0.26 + Math.cos(a) * W * 0.045, gy - H * 0.07 + Math.sin(a) * H * 0.035, W * 0.045, H * 0.016, a, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  },

  /* 4) مزرعة */
  farm(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#7ec8e8'], [0.35, '#a9dced'], [0.62, '#e8f2c8'], [1, '#f5e7a8']]);
    const gy = egY(0.78, H);
    const sx = W * 0.34 - off * 0.04, sy = egY(0.30, H);
    warmGlow(ctx, sx, sy, W * 0.42, '#fff3b0', 0.9);
    circle(ctx, sx, sy, W * 0.075, '#fffbe0');
    const rnd = srand(808);
    ctx.save(); ctx.translate(-off * 0.15, 0);
    for (let i = 0; i < 4; i++) {
      cloudShape(ctx, -W * 0.34 + i * W * 0.26 + rnd() * W * 0.06, -H * 0.30 + (i % 2) * H * 0.06, W * (0.05 + rnd() * 0.03), '#ffffff', '#dbeaf4');
    }
    ctx.fillStyle = '#9fb884';
    ctx.beginPath(); ctx.moveTo(-W * 0.7, gy);
    for (let x = -W * 0.7; x < W * 0.7; x += W * 0.1) {
      ctx.lineTo(x, gy - H * 0.03 - Math.sin(x * 0.008) * H * 0.02);
    }
    ctx.lineTo(W * 0.7, gy); ctx.closePath(); ctx.fill();
    palm(ctx, -W * 0.36, gy + H * 0.01, H * 0.30, '#7a5433', '#3f9a4c');
    palm(ctx, W * 0.40, gy + H * 0.01, H * 0.24, '#6b4a2f', '#348a42');
    ctx.fillStyle = '#e8e2c8';
    rr(ctx, W * 0.06, gy - H * 0.10, W * 0.20, H * 0.10, 3); ctx.fill();
    ctx.fillStyle = '#b5544a';
    ctx.beginPath(); ctx.moveTo(W * 0.04, gy - H * 0.10); ctx.lineTo(W * 0.28, gy - H * 0.10);
    ctx.lineTo(W * 0.24, gy - H * 0.145); ctx.lineTo(W * 0.08, gy - H * 0.145); ctx.closePath(); ctx.fill();
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#8fb85a'); fg.addColorStop(0.55, '#6f9c42'); fg.addColorStop(1, '#4e7530');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.9, 0);
    for (let i = 0; i < 9; i++) {
      const t = Math.pow(i / 9, 1.5);
      const y = gy + (H / 2 - gy) * t;
      ctx.fillStyle = i % 2 ? 'rgba(40,70,20,.16)' : 'rgba(190,220,120,.20)';
      ctx.beginPath(); ctx.moveTo(-W / 2 - 120, y); ctx.lineTo(W / 2 + 120, y);
      ctx.lineTo(W / 2 + 120, y + (H / 2 - gy) * 0.055 + 3);
      ctx.lineTo(-W / 2 - 120, y + (H / 2 - gy) * 0.055 + 3); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 46; i++) {
      const x = (rnd() - 0.5) * W * 1.3, y = gy + rnd() * (H / 2 - gy);
      ctx.strokeStyle = 'rgba(60,95,30,.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - H * 0.012); ctx.stroke();
    }
    ctx.restore();
  },

  /* 5) القاهرة القديمة بالليل */
  oldcairo(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#0a1024'], [0.4, '#1b2148'], [0.7, '#3a2b52'], [1, '#5c3a52']]);
    const gy = egY(0.82, H);
    const rnd = srand(1201);
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.2 + rnd() * 0.7;
      circle(ctx, (rnd() - 0.5) * W, -H * 0.46 + rnd() * H * 0.3, rnd() * 1.7 + 0.4, '#ffffff');
    }
    ctx.globalAlpha = 1;
    const mx = -W * 0.28 - off * 0.05, my = -H * 0.34;
    warmGlow(ctx, mx, my, W * 0.26, '#fff0c0', 0.55);
    circle(ctx, mx, my, W * 0.045, '#fff6d8');
    ctx.save(); ctx.translate(-off * 0.35, 0);
    ctx.fillStyle = '#131a34';
    egMinaret(ctx, -W * 0.24, gy - H * 0.04, H * 0.34, '#151c38', '#1f2748');
    egMinaret(ctx, W * 0.30, gy - H * 0.02, H * 0.26, '#141b36', '#1d2544');
    egDome(ctx, W * 0.08, gy - H * 0.05, W * 0.22, '#141c3a', '#232c54');
    egDome(ctx, -W * 0.02, gy - H * 0.03, W * 0.13, '#121a36', '#1e2748');
    ctx.fillStyle = '#101830';
    rr(ctx, -W * 0.45, gy - H * 0.14, W * 0.9, H * 0.14, 3); ctx.fill();
    for (let i = 0; i < 22; i++) {
      const x = -W * 0.44 + rnd() * W * 0.86, y = gy - H * 0.13 + rnd() * H * 0.11;
      ctx.fillStyle = rnd() < 0.55 ? 'rgba(255,205,120,.85)' : 'rgba(90,110,160,.35)';
      rr(ctx, x, y, W * 0.014, H * 0.014, 1); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.85, 0);
    ctx.fillStyle = '#0c1226';
    rr(ctx, -W * 0.5, gy - H * 0.05, W * 1.0, H * 0.05, 3); ctx.fill();
    ctx.fillStyle = '#0a0f20';
    rr(ctx, -W * 0.30, gy - H * 0.10, W * 0.16, H * 0.10, 2); ctx.fill();
    circle(ctx, -W * 0.16, gy - H * 0.085, W * 0.022, '#cfd8e8');
    ctx.strokeStyle = '#0a0f20'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-W * 0.16, gy - H * 0.085); ctx.lineTo(-W * 0.16, gy - H * 0.055); ctx.stroke();
    warmGlow(ctx, W * 0.22, gy - H * 0.12, W * 0.16, '#ffbe6b', 0.6);
    bulb(ctx, W * 0.22, gy - H * 0.12, W * 0.011, '#ffd28a');
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#2a2233'); fg.addColorStop(1, '#120e18');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
  },

  /* 6) قاعة فرح */
  wedding(ctx, W, H, off) {
    const gy = egY(0.80, H);
    egWall(ctx, W, H, gy, '#241028', '#4a1c3a');
    const rnd = srand(515);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    for (let i = 0; i < 6; i++) {
      const x = -W * 0.55 + i * W * 0.22;
      const cg = ctx.createLinearGradient(x, 0, x + W * 0.1, 0);
      cg.addColorStop(0, 'rgba(120,40,70,.9)'); cg.addColorStop(0.5, 'rgba(190,70,110,.85)'); cg.addColorStop(1, 'rgba(90,25,55,.9)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(x, -H / 2);
      ctx.quadraticCurveTo(x + W * 0.03, -H * 0.1, x + W * 0.01, gy);
      ctx.lineTo(x + W * 0.12, gy);
      ctx.quadraticCurveTo(x + W * 0.10, -H * 0.1, x + W * 0.13, -H / 2);
      ctx.closePath(); ctx.fill();
    }
    const sx = 0;
    warmGlow(ctx, sx, -H * 0.34, W * 0.5, '#ffd9a0', 0.85);
    ctx.strokeStyle = '#f6d98a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -H * 0.30, W * 0.20, Math.PI, 0); ctx.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (Math.PI * i) / 10;
      const bx = Math.cos(a) * W * 0.20, by = -H * 0.30 + Math.sin(a) * W * 0.20;
      warmGlow(ctx, bx, by, W * 0.05, '#fff0c8', 0.8);
      circle(ctx, bx, by, W * 0.0075, '#fffbe8');
    }
    for (let i = 0; i < 26; i++) {
      const x = (rnd() - 0.5) * W, y = -H * 0.45 + rnd() * H * 0.35;
      ctx.globalAlpha = 0.3 + rnd() * 0.6;
      circle(ctx, x, y, rnd() * 2.2 + 0.8, ['#ffd9a0', '#ff9ec4', '#9ee0ff'][i % 3]);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.7, 0);
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.34 + i * W * 0.34;
      egShadow(ctx, x, gy + H * 0.02, W * 0.11, H * 0.018, 0.3);
      ctx.fillStyle = '#f6f2ea';
      rr(ctx, x - W * 0.08, gy - H * 0.075, W * 0.16, H * 0.012, 3); ctx.fill();
      ctx.fillStyle = '#eae3d6';
      rr(ctx, x - W * 0.055, gy - H * 0.062, W * 0.11, H * 0.062, 2); ctx.fill();
      ctx.fillStyle = '#d8cfbe';
      rr(ctx, x - W * 0.055, gy - H * 0.062, W * 0.03, H * 0.062, 2); ctx.fill();
      ctx.fillStyle = '#c9a94a';
      rr(ctx, x - W * 0.008, gy - H * 0.075, W * 0.016, H * 0.016, 2); ctx.fill();
    }
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#3a2238'); fg.addColorStop(0.5, '#2a1830'); fg.addColorStop(1, '#170d1c');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.95, 0);
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#ffd9a0';
      rr(ctx, (rnd() - 0.5) * W, gy + rnd() * (H / 2 - gy), W * (0.01 + rnd() * 0.03), H * 0.004, 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  /* 7) استاد كورة */
  stadium(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#0f1c33'], [0.4, '#1c3450'], [1, '#28455f']]);
    const gy = egY(0.62, H), fgy = egY(0.82, H);
    const rnd = srand(606);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#1b2b40';
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, gy); ctx.lineTo(-W / 2 - 120, -H * 0.12);
    ctx.lineTo(W / 2 + 120, -H * 0.12); ctx.lineTo(W / 2 + 120, gy); ctx.closePath(); ctx.fill();
    for (let r = 0; r < 5; r++) {
      const y = -H * 0.10 + r * (gy + H * 0.10) / 5;
      for (let i = 0; i < 60; i++) {
        ctx.globalAlpha = 0.3 + rnd() * 0.5;
        circle(ctx, -W / 2 + rnd() * W, y + rnd() * H * 0.02, W * 0.006, ['#e8d8c0', '#d86a5a', '#7ab0e0', '#f0e0a0'][i % 4]);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0e1626';
    rr(ctx, -W * 0.42, -H * 0.30, W * 0.10, H * 0.20, 3); ctx.fill();
    rr(ctx, W * 0.32, -H * 0.30, W * 0.10, H * 0.20, 3); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const lx = -W * 0.42 + i * (W * 0.28) + W * 0.05;
      warmGlow(ctx, lx, -H * 0.26, W * 0.14, '#eaf4ff', 0.7);
      ctx.fillStyle = '#f4f8ff';
      rr(ctx, lx - W * 0.035, -H * 0.29, W * 0.07, H * 0.018, 2); ctx.fill();
    }
    ctx.restore();
    const pg = ctx.createLinearGradient(0, gy, 0, H / 2);
    pg.addColorStop(0, '#3f8a45'); pg.addColorStop(0.5, '#357a3c'); pg.addColorStop(1, '#25602c');
    ctx.fillStyle = pg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    for (let i = 0; i < 10; i++) {
      const y = gy + (H / 2 - gy) * (i / 10);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)';
      ctx.fillRect(-W / 2 - 120, y, W + 240, (H / 2 - gy) / 10);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(2, H * 0.0035);
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, gy + (fgy - gy) * 0.55); ctx.lineTo(W / 2 + 120, gy + (fgy - gy) * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, gy + (fgy - gy) * 0.62, W * 0.22, H * 0.03, 0, 0, 7); ctx.stroke();
  },

  /* 8) جامع من جوه */
  mosque(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#2a3a4a', '#4a5c6a');
    ctx.save(); ctx.translate(-off * 0.25, 0);
    const rnd = srand(919);
    for (let i = 0; i < 4; i++) {
      const x = -W * 0.52 + i * W * 0.35;
      ctx.fillStyle = i % 2 ? '#3a4c5c' : '#33455a';
      ctx.beginPath();
      ctx.moveTo(x, gy); ctx.lineTo(x, -H * 0.06);
      ctx.quadraticCurveTo(x + W * 0.13, -H * 0.26, x + W * 0.26, -H * 0.06);
      ctx.lineTo(x + W * 0.26, gy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(240,220,170,.5)'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + W * 0.02, gy); ctx.lineTo(x + W * 0.02, -H * 0.05);
      ctx.quadraticCurveTo(x + W * 0.13, -H * 0.24, x + W * 0.24, -H * 0.05);
      ctx.stroke();
      ctx.fillStyle = 'rgba(20,28,38,.5)';
      rr(ctx, x + W * 0.05, gy - H * 0.30, W * 0.16, H * 0.06, 3); ctx.fill();
    }
    ctx.fillStyle = '#1e2a38';
    rr(ctx, -W * 0.10, gy - H * 0.20, W * 0.20, H * 0.20, 4); ctx.fill();
    ctx.fillStyle = '#2b3a4a';
    ctx.beginPath(); ctx.moveTo(-W * 0.10, gy - H * 0.20);
    ctx.quadraticCurveTo(0, gy - H * 0.30, W * 0.10, gy - H * 0.20); ctx.closePath(); ctx.fill();
    warmGlow(ctx, 0, -H * 0.34, W * 0.34, '#ffe2a8', 0.8);
    ctx.strokeStyle = '#c9a94a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -H * 0.5); ctx.lineTo(0, -H * 0.36); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const lx = Math.cos(a) * W * 0.10, ly = -H * 0.36 + Math.sin(a) * W * 0.05;
      warmGlow(ctx, lx, ly, W * 0.06, '#ffe2a8', 0.7);
      circle(ctx, lx, ly, W * 0.009, '#fff4d0');
    }
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#7a3f3f'); fg.addColorStop(1, '#4a2222');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.strokeStyle = 'rgba(240,210,150,.30)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = gy + (H / 2 - gy) * Math.pow(i / 6, 1.6);
      ctx.beginPath(); ctx.moveTo(-W / 2 - 120, y); ctx.lineTo(W / 2 + 120, y); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = -W * 0.4 + i * W * 0.2;
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + (x < 0 ? -W * 0.12 : W * 0.12), H / 2 + 10); ctx.stroke();
    }
  },

  /* 9) فصل مدرسة */
  classroom(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#c9d6d2', '#a8bab6');
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#6b4a2f';
    rr(ctx, -W * 0.34, -H * 0.40, W * 0.44, H * 0.26, 4); ctx.fill();
    ctx.fillStyle = '#2f5c46';
    rr(ctx, -W * 0.32, -H * 0.385, W * 0.40, H * 0.235, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-W * 0.28, -H * 0.30); ctx.lineTo(-W * 0.10, -H * 0.30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-W * 0.28, -H * 0.25); ctx.lineTo(-W * 0.02, -H * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-W * 0.26, -H * 0.20); ctx.lineTo(-W * 0.14, -H * 0.20); ctx.stroke();
    const wg = ctx.createLinearGradient(0, -H * 0.36, 0, -H * 0.14);
    wg.addColorStop(0, '#bfe6f2'); wg.addColorStop(1, '#e8f6fa');
    ctx.fillStyle = wg;
    rr(ctx, W * 0.16, -H * 0.38, W * 0.26, H * 0.24, 3); ctx.fill();
    ctx.strokeStyle = '#8fa8a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W * 0.29, -H * 0.38); ctx.lineTo(W * 0.29, -H * 0.14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.16, -H * 0.26); ctx.lineTo(W * 0.42, -H * 0.26); ctx.stroke();
    ctx.restore();
    egFloor(ctx, W, H, gy, '#b8a48c', '#7d6c58', 'rgba(70,55,40,.16)', 6, 4);
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.30 + i * W * 0.30;
      const s = 1 - i * 0.06;
      egShadow(ctx, x, gy + H * 0.05, W * 0.13 * s, H * 0.022, 0.26);
      ctx.fillStyle = '#c9a06a';
      rr(ctx, x - W * 0.11 * s, gy + H * 0.01, W * 0.22 * s, H * 0.018, 3); ctx.fill();
      ctx.fillStyle = '#8a6b4a';
      rr(ctx, x - W * 0.09 * s, gy + H * 0.028, W * 0.018 * s, H * 0.07, 2); ctx.fill();
      rr(ctx, x + W * 0.07 * s, gy + H * 0.028, W * 0.018 * s, H * 0.07, 2); ctx.fill();
      ctx.fillStyle = '#b0c8d8';
      rr(ctx, x - W * 0.09 * s, gy - H * 0.055, W * 0.18 * s, H * 0.062, 3); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.12)';
      rr(ctx, x + W * 0.02 * s, gy - H * 0.055, W * 0.07 * s, H * 0.062, 3); ctx.fill();
    }
  },

  /* 10) صيدلية */
  pharmacy(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#eef6f6', '#d3e4e6');
    ctx.save(); ctx.translate(-off * 0.22, 0);
    const rnd = srand(4321);
    for (let r = 0; r < 4; r++) {
      const y = -H * 0.42 + r * H * 0.13;
      ctx.fillStyle = '#cfe0e4';
      rr(ctx, -W * 0.44, y + H * 0.105, W * 0.52, H * 0.008, 2); ctx.fill();
      for (let i = 0; i < 14; i++) {
        const x = -W * 0.43 + i * W * 0.037;
        ctx.fillStyle = ['#e07a7a', '#7ab0e0', '#8fd0a0', '#f0d070', '#c9a0e0'][Math.floor(rnd() * 5)];
        const hh = H * (0.028 + rnd() * 0.035);
        rr(ctx, x, y + H * 0.105 - hh, W * 0.030, hh, 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#3f9a6a';
    rr(ctx, W * 0.14, -H * 0.34, W * 0.24, H * 0.10, 4); ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, W * 0.245, -H * 0.325, W * 0.026, H * 0.072, 2); ctx.fill();
    rr(ctx, W * 0.222, -H * 0.298, W * 0.072, H * 0.026, 2); ctx.fill();
    warmGlow(ctx, W * 0.26, -H * 0.29, W * 0.18, '#8fffbe', 0.45);
    ctx.restore();
    ctx.save(); ctx.translate(-off * 0.75, 0);
    ctx.fillStyle = '#dfeaee';
    rr(ctx, -W / 2 - 120, gy - H * 0.11, W + 240, H * 0.11, 3); ctx.fill();
    ctx.fillStyle = '#c3d4da';
    rr(ctx, -W / 2 - 120, gy - H * 0.11, W + 240, H * 0.014, 3); ctx.fill();
    ctx.fillStyle = '#f6fbfc';
    rr(ctx, -W / 2 - 120, gy - H * 0.096, W + 240, H * 0.006, 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = -W * 0.3 + i * W * 0.2;
      ctx.fillStyle = ['#e8f2f4', '#d8ecdc', '#f4e8d8'][i % 3];
      rr(ctx, x, gy - H * 0.088, W * 0.05, H * 0.05, 3); ctx.fill();
    }
    ctx.restore();
    egFloor(ctx, W, H, gy, '#e6f0f2', '#b8cbd0', 'rgba(120,150,160,.18)', 8, 4);
  },

  /* 11) فرن بلدي */
  bakery(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#5a4030', '#8a6a4a');
    ctx.save(); ctx.translate(-off * 0.22, 0);
    const rnd = srand(717);
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.08 + rnd() * 0.1;
      ctx.fillStyle = rnd() < 0.5 ? '#2a1a10' : '#c8a882';
      rr(ctx, (rnd() - 0.5) * W * 1.2, -H / 2 + rnd() * (gy + H / 2), W * 0.05, H * 0.016, 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3a2418';
    ctx.beginPath();
    ctx.moveTo(-W * 0.30, gy); ctx.lineTo(-W * 0.30, -H * 0.20);
    ctx.quadraticCurveTo(0, -H * 0.34, W * 0.30, -H * 0.20);
    ctx.lineTo(W * 0.30, gy); ctx.closePath(); ctx.fill();
    warmGlow(ctx, 0, gy - H * 0.10, W * 0.55, '#ff9a3c', 1.1);
    ctx.fillStyle = '#1a0e08';
    ctx.beginPath();
    ctx.moveTo(-W * 0.22, gy - H * 0.02); ctx.lineTo(-W * 0.22, -H * 0.15);
    ctx.quadraticCurveTo(0, -H * 0.27, W * 0.22, -H * 0.15);
    ctx.lineTo(W * 0.22, gy - H * 0.02); ctx.closePath(); ctx.fill();
    const og = ctx.createRadialGradient(0, gy - H * 0.06, W * 0.02, 0, gy - H * 0.06, W * 0.24);
    og.addColorStop(0, '#ffd08a'); og.addColorStop(0.5, '#f07a2a'); og.addColorStop(1, '#8a2a0a');
    ctx.fillStyle = og;
    ctx.beginPath(); ctx.ellipse(0, gy - H * 0.06, W * 0.20, H * 0.045, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#e8b070';
      ctx.beginPath(); ctx.ellipse(-W * 0.12 + i * W * 0.06, gy - H * 0.062, W * 0.028, H * 0.012, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = Math.max(4, H * 0.008);
    ctx.beginPath(); ctx.moveTo(-W * 0.30, gy - H * 0.02); ctx.lineTo(W * 0.30, gy - H * 0.02); ctx.stroke();
    ctx.restore();
    egFloor(ctx, W, H, gy, '#9a7a5a', '#5c4632', 'rgba(50,32,18,.22)', 6, 4);
    ctx.save(); ctx.translate(-off * 0.8, 0);
    egShadow(ctx, W * 0.26, gy + H * 0.10, W * 0.16, H * 0.022, 0.34);
    ctx.fillStyle = '#a8c0cc';
    rr(ctx, W * 0.10, gy + H * 0.035, W * 0.32, H * 0.016, 3); ctx.fill();
    ctx.fillStyle = '#8fa8b4';
    rr(ctx, W * 0.12, gy + H * 0.050, W * 0.022, H * 0.075, 2); ctx.fill();
    rr(ctx, W * 0.36, gy + H * 0.050, W * 0.022, H * 0.075, 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#e8c07a';
      ctx.beginPath(); ctx.ellipse(W * 0.15 + i * W * 0.072, gy + H * 0.026, W * 0.032, H * 0.017, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c99a52';
      ctx.beginPath(); ctx.ellipse(W * 0.15 + i * W * 0.072, gy + H * 0.030, W * 0.026, H * 0.010, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  },

  /* 12) جيم */
  gym(ctx, W, H, off) {
    const gy = egY(0.84, H);
    egWall(ctx, W, H, gy, '#2b3642', '#41505f');
    ctx.save(); ctx.translate(-off * 0.22, 0);
    const mg = ctx.createLinearGradient(0, -H * 0.44, 0, gy);
    mg.addColorStop(0, '#6f8ba6'); mg.addColorStop(0.55, '#4f6880'); mg.addColorStop(1, '#3a4c60');
    ctx.fillStyle = mg;
    rr(ctx, -W * 0.44, -H * 0.44, W * 0.88, H * 0.44, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-W * 0.44 + (i + 1) * W * 0.176, -H * 0.44);
      ctx.lineTo(-W * 0.44 + (i + 1) * W * 0.176, gy); ctx.stroke();
    }
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#dff0ff';
    rr(ctx, -W * 0.36, -H * 0.42, W * 0.14, H * 0.40, 4); ctx.fill();
    rr(ctx, -W * 0.02, -H * 0.42, W * 0.10, H * 0.40, 4); ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      warmGlow(ctx, -W * 0.26 + i * W * 0.26, -H * 0.46, W * 0.16, '#dff0ff', 0.8);
      ctx.fillStyle = '#f0f8ff';
      rr(ctx, -W * 0.30 + i * W * 0.26, -H * 0.475, W * 0.08, H * 0.008, 2); ctx.fill();
    }
    ctx.fillStyle = '#232b34';
    rr(ctx, -W * 0.42, gy - H * 0.16, W * 0.22, H * 0.16, 4); ctx.fill();
    ctx.strokeStyle = '#4a5560'; ctx.lineWidth = Math.max(4, H * 0.006);
    for (let i = 0; i < 4; i++) {
      const y = gy - H * 0.14 + i * H * 0.035;
      ctx.beginPath(); ctx.moveTo(-W * 0.40, y); ctx.lineTo(-W * 0.22, y); ctx.stroke();
      ctx.fillStyle = '#8a96a2';
      circle(ctx, -W * 0.40, y, W * 0.012, '#8a96a2');
      circle(ctx, -W * 0.22, y, W * 0.012, '#8a96a2');
    }
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#2a3138'); fg.addColorStop(1, '#15191e');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.9, 0);
    /* بنش + بار */
    egShadow(ctx, -W * 0.16, gy + H * 0.075, W * 0.13, H * 0.02, 0.34);
    ctx.fillStyle = '#1b2129';
    rr(ctx, -W * 0.26, gy + H * 0.03, W * 0.20, H * 0.026, 3); ctx.fill();
    ctx.fillStyle = '#2c343d';
    rr(ctx, -W * 0.26, gy + H * 0.055, W * 0.02, H * 0.05, 2); ctx.fill();
    rr(ctx, -W * 0.08, gy + H * 0.055, W * 0.02, H * 0.05, 2); ctx.fill();
    ctx.strokeStyle = '#b9c6d2'; ctx.lineWidth = Math.max(3, H * 0.005);
    ctx.beginPath(); ctx.moveTo(-W * 0.30, gy + H * 0.005); ctx.lineTo(-W * 0.02, gy + H * 0.005); ctx.stroke();
    circle(ctx, -W * 0.30, gy + H * 0.005, W * 0.022, '#2a3138');
    circle(ctx, -W * 0.02, gy + H * 0.005, W * 0.022, '#2a3138');
    ctx.fillStyle = '#c9503f';
    rr(ctx, -W * 0.34, gy + H * 0.02, W * 0.20, H * 0.012, 3); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#3a424a';
      circle(ctx, -W * 0.32 + i * W * 0.07, gy + H * 0.026, W * 0.022, '#3a424a');
      circle(ctx, -W * 0.32 + i * W * 0.07, gy + H * 0.026, W * 0.010, '#5a646e');
    }
    ctx.restore();
  },

  /* 13) عيادة */
  clinic(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#eaf3f8', '#cddde8');
    ctx.fillStyle = '#9ec4d8';
    ctx.fillRect(-W / 2 - 120, gy - H * 0.30, W + 240, H * 0.012);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    ctx.fillStyle = '#8fb0c4';
    rr(ctx, -W * 0.44, -H * 0.34, W * 0.20, H * 0.34, 3); ctx.fill();
    ctx.fillStyle = '#e8f2f8';
    rr(ctx, -W * 0.43, -H * 0.325, W * 0.18, H * 0.31, 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#b9d2e0';
      rr(ctx, -W * 0.43, -H * 0.245 + i * H * 0.10, W * 0.18, H * 0.008, 2); ctx.fill();
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = ['#e07a7a', '#7ab0e0', '#8fd0a0', '#f0d070'][(i + k) % 4];
        rr(ctx, -W * 0.415 + k * W * 0.033, -H * 0.315 + i * H * 0.10, W * 0.022, H * 0.055, 2); ctx.fill();
      }
    }
    const wg = ctx.createLinearGradient(0, -H * 0.40, 0, -H * 0.16);
    wg.addColorStop(0, '#cfeaf6'); wg.addColorStop(1, '#f0fafd');
    ctx.fillStyle = wg;
    rr(ctx, W * 0.10, -H * 0.42, W * 0.30, H * 0.26, 3); ctx.fill();
    ctx.strokeStyle = '#b0c8d4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W * 0.25, -H * 0.42); ctx.lineTo(W * 0.25, -H * 0.16); ctx.stroke();
    ctx.fillStyle = '#4a9ac0';
    rr(ctx, W * 0.14, -H * 0.44, W * 0.24, H * 0.03, 3); ctx.fill();
    ctx.fillStyle = '#e0554a';
    rr(ctx, -W * 0.06, -H * 0.46, W * 0.10, H * 0.06, 3); ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, -W * 0.025, -H * 0.452, W * 0.012, H * 0.044, 1); ctx.fill();
    rr(ctx, -W * 0.04, -H * 0.442, W * 0.042, H * 0.012, 1); ctx.fill();
    ctx.restore();
    egFloor(ctx, W, H, gy, '#e8f2f6', '#b8cdd8', 'rgba(130,165,185,.18)', 8, 4);
    ctx.save(); ctx.translate(-off * 0.75, 0);
    egShadow(ctx, -W * 0.02, gy + H * 0.06, W * 0.20, H * 0.022, 0.22);
    ctx.fillStyle = '#9fbccd';
    rr(ctx, -W * 0.24, gy - H * 0.03, W * 0.44, H * 0.08, 4); ctx.fill();
    ctx.fillStyle = '#5f9ec4';
    rr(ctx, -W * 0.26, gy - H * 0.062, W * 0.46, H * 0.042, 6); ctx.fill();
    ctx.fillStyle = '#7fb6d6';
    rr(ctx, -W * 0.26, gy - H * 0.062, W * 0.46, H * 0.014, 6); ctx.fill();
    ctx.fillStyle = '#f2f8fb';
    rr(ctx, -W * 0.30, gy - H * 0.075, W * 0.10, H * 0.03, 6); ctx.fill();
    ctx.strokeStyle = '#7f96a4'; ctx.lineWidth = Math.max(3, H * 0.005);
    ctx.beginPath(); ctx.moveTo(-W * 0.22, gy - H * 0.03); ctx.lineTo(-W * 0.22, gy + H * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.14, gy - H * 0.03); ctx.lineTo(W * 0.14, gy + H * 0.05); ctx.stroke();
    ctx.restore();
  },

  /* 14) قطر من جوه */
  train(ctx, W, H, off) {
    const gy = egY(0.84, H);
    egWall(ctx, W, H, gy, '#dfe6ec', '#b9c6d0');
    ctx.save(); ctx.translate(-off * 0.15, 0);
    ctx.fillStyle = '#9fb2c0';
    rr(ctx, -W / 2 - 120, -H * 0.44, W + 240, H * 0.30, 6); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.42 + i * W * 0.28;
      const wg = ctx.createLinearGradient(0, -H * 0.42, 0, -H * 0.18);
      wg.addColorStop(0, '#bfe6f4'); wg.addColorStop(0.5, '#8fc6dd'); wg.addColorStop(1, '#5f96b0');
      ctx.fillStyle = wg;
      rr(ctx, x, -H * 0.42, W * 0.24, H * 0.22, 5); ctx.fill();
      ctx.fillStyle = 'rgba(60,110,80,.45)';
      for (let k = 0; k < 5; k++) {
        rr(ctx, x + k * W * 0.05 - off * 0.5, -H * 0.36 + (k % 2) * H * 0.03, W * 0.022, H * 0.16, 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.20)';
      rr(ctx, x + W * 0.02, -H * 0.41, W * 0.06, H * 0.20, 4); ctx.fill();
      ctx.strokeStyle = '#8fa4b2'; ctx.lineWidth = 4;
      rr(ctx, x, -H * 0.42, W * 0.24, H * 0.22, 5); ctx.stroke();
    }
    ctx.fillStyle = '#c3d2dc';
    rr(ctx, -W / 2 - 120, -H * 0.14, W + 240, H * 0.05, 3); ctx.fill();
    ctx.restore();
    egFloor(ctx, W, H, gy, '#a8b8c4', '#5c6a76', 'rgba(40,55,70,.18)', 7, 4);
    for (let i = 0; i < 2; i++) {
      const x = -W * 0.34 + i * W * 0.68;
      egShadow(ctx, x, gy + H * 0.04, W * 0.12, H * 0.018, 0.24);
      ctx.fillStyle = '#3f6fb0';
      rr(ctx, x - W * 0.10, gy - H * 0.10, W * 0.20, H * 0.11, 6); ctx.fill();
      ctx.fillStyle = '#4f80c4';
      rr(ctx, x - W * 0.10, gy - H * 0.13, W * 0.20, H * 0.06, 6); ctx.fill();
      ctx.fillStyle = '#d8e4ee';
      rr(ctx, x - W * 0.07, gy - H * 0.125, W * 0.14, H * 0.02, 4); ctx.fill();
    }
    ctx.strokeStyle = '#9fb2c0'; ctx.lineWidth = Math.max(5, H * 0.007);
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.30 + i * W * 0.30;
      ctx.beginPath(); ctx.moveTo(x, -H * 0.14); ctx.lineTo(x, gy - H * 0.02); ctx.stroke();
    }
    ctx.fillStyle = '#c3d2dc';
    rr(ctx, -W / 2 - 120, -H * 0.50, W + 240, H * 0.06, 4); ctx.fill();
  },

  /* 15) شاطئ */
  beach(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#4fa8d8'], [0.35, '#8fd0ea'], [0.6, '#d8f0f6'], [1, '#f6f0dc']]);
    const sy = egY(0.56, H), gy = egY(0.78, H);
    const sx = W * 0.30 - off * 0.04;
    warmGlow(ctx, sx, -H * 0.32, W * 0.45, '#fff8d0', 0.8);
    circle(ctx, sx, -H * 0.32, W * 0.07, '#fffbe4');
    const rnd = srand(2468);
    ctx.save(); ctx.translate(-off * 0.2, 0);
    for (let i = 0; i < 3; i++) cloudShape(ctx, -W * 0.30 + i * W * 0.30, -H * 0.36 + (i % 2) * H * 0.05, W * 0.055, '#ffffff', '#dceefa');
    const sg = ctx.createLinearGradient(0, sy, 0, gy);
    sg.addColorStop(0, '#2f9ac0'); sg.addColorStop(0.5, '#2b88b4'); sg.addColorStop(1, '#5fc0cc');
    ctx.fillStyle = sg;
    ctx.fillRect(-W / 2 - 120, sy, W + 240, gy - sy + 4);
    for (let i = 0; i < 34; i++) {
      ctx.globalAlpha = 0.2 + rnd() * 0.4;
      ctx.fillStyle = '#e8fbff';
      rr(ctx, (rnd() - 0.5) * W * 1.3, sy + rnd() * (gy - sy), W * (0.03 + rnd() * 0.1), Math.max(1.5, H * 0.003), 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    const sg2 = ctx.createLinearGradient(0, gy - H * 0.03, 0, H / 2);
    sg2.addColorStop(0, '#f6e6c0'); sg2.addColorStop(0.4, '#e8d0a0'); sg2.addColorStop(1, '#cfae76');
    ctx.fillStyle = sg2;
    ctx.beginPath();
    ctx.moveTo(-W / 2 - 120, gy);
    for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.08) {
      ctx.lineTo(x, gy - Math.sin(x * 0.012) * H * 0.008);
    }
    ctx.lineTo(W / 2 + 120, H / 2 + 20); ctx.lineTo(-W / 2 - 120, H / 2 + 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, gy + 2);
    for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.05) {
      ctx.lineTo(x, gy + 2 + Math.sin(x * 0.02) * H * 0.004);
    }
    ctx.lineTo(W / 2 + 120, gy + H * 0.012); ctx.lineTo(-W / 2 - 120, gy + H * 0.012);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(-off * 0.9, 0);
    egShadow(ctx, W * 0.28, gy + H * 0.07, W * 0.13, H * 0.02, 0.24);
    ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = Math.max(4, H * 0.006);
    ctx.beginPath(); ctx.moveTo(W * 0.28, gy + H * 0.07); ctx.lineTo(W * 0.28, gy - H * 0.14); ctx.stroke();
    const ug = ctx.createLinearGradient(W * 0.28 - W * 0.2, 0, W * 0.28 + W * 0.2, 0);
    ug.addColorStop(0, '#e0554a'); ug.addColorStop(0.5, '#f0796a'); ug.addColorStop(1, '#c9453c');
    ctx.fillStyle = ug;
    ctx.beginPath(); ctx.moveTo(W * 0.28 - W * 0.20, gy - H * 0.13);
    ctx.quadraticCurveTo(W * 0.28, gy - H * 0.20, W * 0.28 + W * 0.20, gy - H * 0.13);
    ctx.lineTo(W * 0.28, gy - H * 0.15); ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  /* 16) جبل سيناء */
  mountain(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#2a2050'], [0.3, '#6a3a60'], [0.55, '#c06a52'], [0.75, '#f0a05a'], [1, '#f6c88a']]);
    const gy = egY(0.84, H);
    const sx = W * 0.22 - off * 0.04, sy = egY(0.50, H);
    warmGlow(ctx, sx, sy, W * 0.6, '#ffd08a', 1.0);
    circle(ctx, sx, sy, W * 0.065, '#fff2c8');
    const rnd = srand(3636);
    const ridge = (col, base, amp, k, par) => {
      ctx.save(); ctx.translate(-off * par, 0);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-W / 2 - 120, base);
      for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.06) {
        ctx.lineTo(x, base - Math.abs(Math.sin(x * k + par * 3)) * amp - rnd() * amp * 0.25);
      }
      ctx.lineTo(W / 2 + 120, H / 2 + 20); ctx.lineTo(-W / 2 - 120, H / 2 + 20);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    ridge('#6a4a5e', egY(0.66, H), H * 0.16, 0.006, 0.15);
    ridge('#4a3348', egY(0.74, H), H * 0.14, 0.009, 0.35);
    ridge('#2e2036', egY(0.80, H), H * 0.09, 0.013, 0.6);
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#4a3542'); fg.addColorStop(1, '#1e1626');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.95, 0);
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath();
      ctx.ellipse((rnd() - 0.5) * W * 1.3, gy + rnd() * (H / 2 - gy), W * (0.01 + rnd() * 0.03), H * 0.006, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  },

  /* 17) جنينة */
  garden(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#8fd0e8'], [0.4, '#b8e4f0'], [0.62, '#e8f4d8'], [1, '#f0eec8']]);
    const gy = egY(0.80, H);
    const sx = W * 0.28 - off * 0.04;
    warmGlow(ctx, sx, -H * 0.34, W * 0.4, '#fff4c0', 0.7);
    circle(ctx, sx, -H * 0.34, W * 0.06, '#fffbe6');
    const rnd = srand(1717);
    ctx.save(); ctx.translate(-off * 0.25, 0);
    ctx.fillStyle = '#6aa84f';
    ctx.fillRect(-W / 2 - 120, gy - H * 0.16, W + 240, H * 0.16);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(40,90,40,.35)' : 'rgba(150,200,110,.35)';
      circle(ctx, (rnd() - 0.5) * W * 1.2, gy - H * 0.16 + rnd() * H * 0.16, W * (0.008 + rnd() * 0.02), rnd() < 0.5 ? 'rgba(40,90,40,.30)' : 'rgba(150,200,110,.30)');
    }
    [[-W * 0.32, gy - H * 0.10, H * 0.34, '#3f8f4a'], [W * 0.34, gy - H * 0.08, H * 0.28, '#348a42']].forEach(t => {
      ctx.save(); ctx.translate(t[0], t[1] - t[2] * 0.5); drawTree(ctx, t[2], t[3]); ctx.restore();
    });
    for (let i = 0; i < 24; i++) {
      const x = (rnd() - 0.5) * W * 1.2;
      const y = gy - H * 0.13 + rnd() * H * 0.12;
      circle(ctx, x, y, W * 0.008, ['#e0557d', '#f0c050', '#f07a3c', '#c9a0e0'][i % 4]);
    }
    ctx.restore();
    const pg = ctx.createLinearGradient(0, gy, 0, H / 2);
    pg.addColorStop(0, '#b8a888'); pg.addColorStop(1, '#8a7a5e');
    ctx.fillStyle = pg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.85, 0);
    ctx.fillStyle = 'rgba(240,235,210,.55)';
    ctx.beginPath();
    ctx.moveTo(-W * 0.05, gy); ctx.lineTo(W * 0.05, gy);
    ctx.lineTo(W * 0.34, H / 2 + 20); ctx.lineTo(-W * 0.34, H / 2 + 20); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = 'rgba(120,110,90,.35)';
      ctx.beginPath();
      ctx.ellipse((rnd() - 0.5) * W, gy + rnd() * (H / 2 - gy), W * (0.01 + rnd() * 0.02), H * 0.005, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  },

  /* 18) مول */
  mall(ctx, W, H, off) {
    const gy = egY(0.82, H);
    egWall(ctx, W, H, gy, '#e8ecf2', '#cfd6e0');
    ctx.save(); ctx.translate(-off * 0.2, 0);
    for (let i = 0; i < 4; i++) {
      const x = -W * 0.48 + i * W * 0.26;
      ctx.fillStyle = ['#2f3a4a', '#3a2f4a', '#2f4a44', '#4a3a2f'][i];
      rr(ctx, x, -H * 0.36, W * 0.22, H * 0.30, 3); ctx.fill();
      const lg = ctx.createLinearGradient(0, -H * 0.36, 0, -H * 0.06);
      lg.addColorStop(0, 'rgba(255,240,210,.55)'); lg.addColorStop(1, 'rgba(255,240,210,.05)');
      ctx.fillStyle = lg;
      rr(ctx, x + W * 0.02, -H * 0.34, W * 0.18, H * 0.26, 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      rr(ctx, x + W * 0.02, -H * 0.38, W * 0.18, H * 0.025, 3); ctx.fill();
      ctx.fillStyle = 'rgba(60,70,90,.55)';
      rr(ctx, x + W * 0.05, -H * 0.375, W * 0.12, H * 0.014, 2); ctx.fill();
    }
    ctx.fillStyle = '#b8c4d0';
    rr(ctx, -W * 0.48, -H * 0.055, W * 0.96, H * 0.02, 3); ctx.fill();
    for (let i = 0; i < 4; i++) {
      warmGlow(ctx, -W * 0.33 + i * W * 0.22, -H * 0.46, W * 0.14, '#fff4d8', 0.9);
      ctx.fillStyle = '#fffaf0';
      rr(ctx, -W * 0.37 + i * W * 0.22, -H * 0.475, W * 0.08, H * 0.012, 4); ctx.fill();
    }
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#dfe6ee'); fg.addColorStop(0.5, '#c2ccd8'); fg.addColorStop(1, '#98a6b6');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.9, 0);
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#fff6e0';
      rr(ctx, -W * 0.34 + i * W * 0.18, gy + H * 0.01, W * 0.06, H * 0.10, 4); ctx.fill();
    }
    ctx.globalAlpha = 1;
    [[-W * 0.34, gy + H * 0.03], [W * 0.24, gy + H * 0.03]].forEach(p => {
      egShadow(ctx, p[0], p[1] + H * 0.055, W * 0.075, H * 0.014, 0.26);
      ctx.fillStyle = '#a88b6a';
      rr(ctx, p[0] - W * 0.06, p[1], W * 0.12, H * 0.055, 4); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.4;
        ctx.fillStyle = i % 2 ? '#3f8f4a' : '#4fa85a';
        ctx.beginPath();
        ctx.ellipse(p[0] + Math.cos(a) * W * 0.035, p[1] - H * 0.008 + Math.sin(a) * H * 0.02, W * 0.035, H * 0.012, a, 0, 7);
        ctx.fill();
      }
    });
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const y = gy + (H / 2 - gy) * Math.pow(i / 4, 1.7);
      ctx.beginPath(); ctx.moveTo(-W / 2 - 120, y); ctx.lineTo(W / 2 + 120, y); ctx.stroke();
    }
    ctx.restore();
  },

  /* 19) ورشة/جراج */
  workshop(ctx, W, H, off) {
    const gy = egY(0.84, H);
    egWall(ctx, W, H, gy, '#4a5058', '#6a7078');
    ctx.save(); ctx.translate(-off * 0.22, 0);
    ctx.fillStyle = '#9aa2aa';
    rr(ctx, -W * 0.46, -H * 0.44, W * 0.42, H * 0.34, 3); ctx.fill();
    ctx.fillStyle = '#7d848c';
    rr(ctx, -W * 0.46, -H * 0.44, W * 0.42, H * 0.02, 3); ctx.fill();
    const rnd = srand(2323);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = 'rgba(40,44,50,.35)';
      circle(ctx, -W * 0.41 + rnd() * W * 0.34, -H * 0.39 + rnd() * H * 0.28, W * 0.0035, 'rgba(40,44,50,.35)');
    }
    ctx.strokeStyle = '#5a6068'; ctx.lineWidth = Math.max(3, H * 0.005);
    [[0.06, 0.12], [0.16, 0.28], [0.27, 0.10], [0.09, 0.30], [0.24, 0.20], [0.35, 0.30], [0.33, 0.06]].forEach((p, i) => {
      const x = -W * 0.43 + p[0] * W, y = -H * 0.41 + p[1] * H;
      if (i % 3 === 0) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + H * 0.07); ctx.stroke();
        ctx.fillStyle = '#c9a13f';
        rr(ctx, x - W * 0.016, y + H * 0.07, W * 0.032, H * 0.038, 2); ctx.fill();
        ctx.fillStyle = '#8a6b1f';
        rr(ctx, x - W * 0.016, y + H * 0.07, W * 0.032, H * 0.010, 2); ctx.fill();
      } else if (i % 3 === 1) {
        ctx.beginPath(); ctx.arc(x, y + H * 0.02, W * 0.022, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y + H * 0.02, W * 0.008, 0, 7); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(x - W * 0.02, y); ctx.lineTo(x + W * 0.02, y + H * 0.03); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + W * 0.02, y); ctx.lineTo(x - W * 0.02, y + H * 0.03); ctx.stroke();
      }
    });
    ctx.fillStyle = '#3a4048';
    rr(ctx, W * 0.06, -H * 0.50, W * 0.38, H * 0.035, 3); ctx.fill();
    ctx.fillStyle = '#c9d6e2';
    rr(ctx, W * 0.10, -H * 0.465, W * 0.30, H * 0.012, 3); ctx.fill();
    warmGlow(ctx, W * 0.25, -H * 0.45, W * 0.40, '#eaf4ff', 0.9);
    ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.25, -H * 0.50); ctx.lineTo(W * 0.25, -H * 0.465); ctx.stroke();
    ctx.restore();
    const fg = ctx.createLinearGradient(0, gy, 0, H / 2);
    fg.addColorStop(0, '#5a5f66'); fg.addColorStop(1, '#33383e');
    ctx.fillStyle = fg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.9, 0);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(20,22,26,.35)';
      ctx.beginPath();
      ctx.ellipse((rnd() - 0.5) * W * 1.1, gy + rnd() * (H / 2 - gy), W * (0.02 + rnd() * 0.05), H * 0.008, 0, 0, 7);
      ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.28 + i * W * 0.14;
      circle(ctx, x, gy + H * 0.06, W * 0.045, '#1e2126');
      circle(ctx, x, gy + H * 0.06, W * 0.020, '#3a3f46');
    }
    /* ترابيزة شغل */
    egShadow(ctx, W * 0.26, gy + H * 0.085, W * 0.14, H * 0.02, 0.34);
    ctx.fillStyle = '#7d848c';
    rr(ctx, W * 0.14, gy + H * 0.03, W * 0.28, H * 0.022, 3); ctx.fill();
    ctx.fillStyle = '#5f666e';
    rr(ctx, W * 0.15, gy + H * 0.052, W * 0.02, H * 0.055, 2); ctx.fill();
    rr(ctx, W * 0.39, gy + H * 0.052, W * 0.02, H * 0.055, 2); ctx.fill();
    ctx.fillStyle = '#c9503f';
    rr(ctx, W * 0.20, gy + H * 0.006, W * 0.16, H * 0.024, 3); ctx.fill();
    ctx.fillStyle = '#8a2f24';
    rr(ctx, W * 0.20, gy + H * 0.006, W * 0.16, H * 0.008, 3); ctx.fill();
    ctx.restore();
  },

  /* 20) كوبري على النيل بالليل */
  bridge(ctx, W, H, off) {
    bgSky(ctx, W, H, [[0, '#080e22'], [0.35, '#16224a'], [0.6, '#2a2a52'], [1, '#3c2a4a']]);
    const wy = egY(0.66, H), gy = egY(0.82, H);
    const rnd = srand(9191);
    for (let i = 0; i < 80; i++) {
      ctx.globalAlpha = 0.2 + rnd() * 0.7;
      circle(ctx, (rnd() - 0.5) * W, -H * 0.46 + rnd() * H * 0.24, rnd() * 1.6 + 0.4, '#ffffff');
    }
    ctx.globalAlpha = 1;
    const mx = W * 0.26 - off * 0.05, my = -H * 0.36;
    warmGlow(ctx, mx, my, W * 0.3, '#fff0c0', 0.5);
    circle(ctx, mx, my, W * 0.045, '#fff6d8');
    ctx.save(); ctx.translate(-off * 0.3, 0);
    for (let i = 0; i < 16; i++) {
      const x = -W * 0.5 + i * W * 0.065;
      const hh = H * (0.06 + rnd() * 0.14);
      ctx.fillStyle = '#111a30';
      rr(ctx, x, wy - hh, W * 0.055, hh, 2); ctx.fill();
      for (let k = 0; k < 5; k++) {
        if (rnd() < 0.6) {
          ctx.fillStyle = 'rgba(255,210,130,.85)';
          rr(ctx, x + W * 0.008 + (k % 2) * W * 0.024, wy - hh + H * 0.012 + Math.floor(k / 2) * H * 0.022, W * 0.012, H * 0.010, 1); ctx.fill();
        }
      }
    }
    ctx.restore();
    const wg = ctx.createLinearGradient(0, wy, 0, gy);
    wg.addColorStop(0, '#101a34'); wg.addColorStop(0.5, '#16264a'); wg.addColorStop(1, '#0c1428');
    ctx.fillStyle = wg;
    ctx.fillRect(-W / 2 - 120, wy, W + 240, gy - wy + 4);
    ctx.save(); ctx.translate(-off * 0.5, 0);
    for (let i = 0; i < 30; i++) {
      ctx.globalAlpha = 0.15 + rnd() * 0.45;
      ctx.fillStyle = ['#ffd28a', '#a0d0ff', '#ffb0c0'][i % 3];
      rr(ctx, (rnd() - 0.5) * W * 1.1, wy + rnd() * (gy - wy), W * (0.012 + rnd() * 0.03), Math.max(1.5, H * 0.004), 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    const dg = ctx.createLinearGradient(0, gy, 0, H / 2);
    dg.addColorStop(0, '#3a3a44'); dg.addColorStop(1, '#20202a');
    ctx.fillStyle = dg;
    ctx.fillRect(-W / 2 - 120, gy, W + 240, H / 2 - gy + 20);
    ctx.save(); ctx.translate(-off * 0.85, 0);
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.36 + i * W * 0.36;
      warmGlow(ctx, x, gy - H * 0.16, W * 0.16, '#ffcf8a', 0.75);
      ctx.fillStyle = '#2a2a34';
      rr(ctx, x - W * 0.008, gy - H * 0.15, W * 0.016, H * 0.15, 3); ctx.fill();
      circle(ctx, x, gy - H * 0.155, W * 0.020, '#fff0c8');
    }
    ctx.restore();
    ctx.save(); ctx.translate(-off * 1.0, 0);
    ctx.strokeStyle = '#c8d2dc'; ctx.lineWidth = Math.max(3, H * 0.006);
    ctx.beginPath(); ctx.moveTo(-W / 2 - 120, gy - H * 0.045); ctx.lineTo(W / 2 + 120, gy - H * 0.045); ctx.stroke();
    for (let x = -W / 2 - 120; x < W / 2 + 120; x += W * 0.05) {
      ctx.lineWidth = Math.max(2, H * 0.004);
      ctx.beginPath(); ctx.moveTo(x, gy - H * 0.045); ctx.lineTo(x, gy); ctx.stroke();
    }
    ctx.restore();
  }
};

  Object.assign(H.GROUND, { night: 0.80, sunset: 0.80, day: 0.80, space: 0.86, neon: 0.82, room: 0.80, street: 0.82,
    cafe: 0.80, home: 0.80, school: 0.80, office: 0.80, market: 0.82, nile: 0.80, desert: 0.80, bedroom: 0.80,
    metro: 0.82, hara: 0.84, roof: 0.82, shop: 0.82, micro: 0.84, kitchen: 0.80, paint_street: 0.80, paint_room: 0.80, photo: 0.80 });
  Object.assign(H.GROUND, EG_GROUND);
  Object.assign(H.BG, BG_EG);
  const kp = H.TYPES.bg.props.find(x => x.key === 'kind');
  const opts = (kp && kp.options) || [];
  const add = [
  ['pyramids', 'أهرامات الجيزة'], ['corniche', 'كورنيش إسكندرية'], ['hawsh', 'حوش البيت'], ['farm', 'مزرعة'],
  ['oldcairo', 'القاهرة القديمة'], ['wedding', 'قاعة فرح'], ['stadium', 'استاد كورة'], ['mosque', 'جامع من جوه'],
  ['classroom', 'فصل مدرسة'], ['pharmacy', 'صيدلية'], ['bakery', 'فرن بلدي'], ['gym', 'جيم'],
  ['clinic', 'عيادة'], ['train', 'قطر من جوه'], ['beach', 'شاطئ'], ['mountain', 'جبل سيناء'],
  ['garden', 'جنينة'], ['mall', 'مول'], ['workshop', 'ورشة/جراج'], ['bridge', 'كوبري على النيل']
  ];
  add.forEach(o => { if (!opts.some(x => x[0] === o[0])) opts.push(o); });
  try { if (H.renderAll) H.renderAll(); } catch (e) {}
})();
