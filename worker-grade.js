/* ===== تدرّج لوني وفينييت =====
   بيتطبق جوه drawProject، يعني المعاينة والتصدير بيشوفوا نفس الحاجة بالحرف. */
(function () {
  'use strict';

  const GRADES = [
    { key: 'none',   label: 'بدون' },
    { key: 'warm',   label: 'دافئ' },
    { key: 'cine',   label: 'سينمائي' },
    { key: 'pastel', label: 'باستيل' },
    { key: 'vivid',  label: 'زاهي' }
  ];

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  /* التدرّج نفسه: مصفوفة محطات + وضع الدمج */
  function paintGrade(ctx, W, H, k, amt) {
    let g = null, comp = 'overlay';
    if (k === 'warm') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#ffb066'); g.addColorStop(0.5, '#ff8a5c'); g.addColorStop(1, '#3a1c46');
      comp = 'soft-light';
    } else if (k === 'cine') {
      g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0e3b52'); g.addColorStop(0.45, '#2a2a35'); g.addColorStop(1, '#ff9a4d');
      comp = 'overlay';
    } else if (k === 'pastel') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#cfe6ff'); g.addColorStop(1, '#ffe0ee');
      comp = 'screen';
    } else if (k === 'vivid') {
      g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#3d6bff'); g.addColorStop(0.5, '#ff3d7f'); g.addColorStop(1, '#ffd23d');
      comp = 'overlay';
    }
    if (!g) return;
    ctx.save();
    ctx.globalCompositeOperation = comp;
    /* باستيل بـscreen بيبيّض بسرعة — بنخفّفه أكتر */
    ctx.globalAlpha = clamp01(amt) * (k === 'pastel' ? 0.55 : 0.85);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function paintVignette(ctx, W, H, vig) {
    if (!(vig > 0)) return;
    const r = Math.hypot(W, H) * 0.5;
    const g = ctx.createRadialGradient(W / 2, H * 0.46, r * 0.35, W / 2, H * 0.46, r * 1.02);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.62, 'rgba(0,0,0,' + (0.16 * vig).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(0,0,0,' + (0.82 * vig).toFixed(3) + ')');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /* المستوى: المشهد لو ليه إعداد، وإلا المشروع */
  function gradeOf(proj, t) {
    let sc = null;
    try { if (typeof sceneAt === 'function') sc = sceneAt(proj, t).sc; } catch (e) { /* تجاهل */ }
    const sg = sc && sc.grade;
    if (sg && sg.k && sg.k !== 'none') return sg;
    const pg = proj.grade;
    if (sg && (sg.vig || 0) > 0) return { k: sg.k || 'none', amt: sg.amt || 0, vig: sg.vig };
    if (pg && (pg.k && pg.k !== 'none' || (pg.vig || 0) > 0)) return pg;
    return sg || pg || null;
  }

  /* ---------- إضاءة المشهد ---------- */
  const LIGHTS = [
    { key: 'none', label: 'بدون' },
    { key: 'warm', label: 'دافية' },
    { key: 'cold', label: 'باردة' },
    { key: 'night', label: 'ليلية' }
  ];

  function light(ctx, proj, sc) {
    const L = sc && sc.light;
    if (!L || !L.k || L.k === 'none') return;
    const amt = clamp01(L.amt === undefined ? 0.55 : L.amt);
    if (amt <= 0) return;
    const W = proj.w, H = proj.h;
    ctx.save();
    if (L.k === 'warm') {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.7 * amt;
      ctx.fillStyle = '#ff9a4a';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.16 * amt;
      ctx.fillStyle = '#ffcf8a';
      ctx.fillRect(0, 0, W, H);
    } else if (L.k === 'cold') {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.6 * amt;
      ctx.fillStyle = '#6ea8ff';
      ctx.fillRect(0, 0, W, H);
    } else if (L.k === 'night') {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.45 * amt;
      ctx.fillStyle = '#2b3a6b';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.4 * amt;
      ctx.fillStyle = '#3b5bff';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function apply(ctx, proj, t) {
    const g = gradeOf(proj, t);
    if (!g) return;
    const amt = clamp01(g.amt === undefined ? 0.5 : g.amt);
    if (g.k && g.k !== 'none' && amt > 0) paintGrade(ctx, proj.w, proj.h, g.k, amt);
    paintVignette(ctx, proj.w, proj.h, clamp01(g.vig || 0));
  }

  /* ---------- الواجهة ---------- */
  function currentGrade(allScenes) {
    if (allScenes) return S.proj.grade || (S.proj.grade = { k: 'none', amt: 0.5, vig: 0 });
    const sc = (typeof curScene === 'function') ? curScene() : S.proj.scenes[0];
    return sc.grade || (sc.grade = { k: 'none', amt: 0.5, vig: 0 });
  }

  function open() {
    if (!S.proj) return;
    const all = !!S.proj._gradeAll;
    const paint = () => {
      const g = currentGrade(all);
      const k = g.k || 'none';
      const amt = g.amt === undefined ? 0.5 : g.amt;
      const vig = g.vig || 0;
      openModal('<h3>تدرّج وفينييت</h3>' +
        '<p class="sub" style="margin:0 0 6px">بيتطبق جوه نفس دالة الرسم، فالمعاينة والفيديو بيطلعوا بنفس اللون.</p>' +
        '<div class="chips" style="margin:6px 0 10px">' +
          GRADES.map(x => '<button class="chip' + (k === x.key ? ' on' : '') + '" data-g="' + x.key + '">' + x.label + '</button>').join('') +
        '</div>' +
        '<div class="mrow"><div class="grow">قوة التدرّج <span class="hint">' + Math.round(amt * 100) + '%</span></div></div>' +
        '<input id="gAmt" type="range" min="0" max="1" step="0.05" value="' + amt + '" style="width:100%" />' +
        '<div class="mrow" style="margin-top:8px"><div class="grow">فينييت <span class="hint">' + Math.round(vig * 100) + '%</span></div></div>' +
        '<input id="gVig" type="range" min="0" max="1" step="0.05" value="' + vig + '" style="width:100%" />' +
        '<div class="chips" style="margin:10px 0 6px"><button class="chip' + (all ? ' on' : '') + '" id="gAll">' + (all ? '✓ كل المشاهد' : 'كل المشاهد') + '</button>' +
        '<button class="chip" id="gClear">امسح التدرّج</button></div>' +
        '<button class="mbtn primary" data-close>تمام</button>');
      document.querySelectorAll('[data-g]').forEach(btn => btn.onclick = () => {
        currentGrade(all).k = btn.dataset.g;
        snapshot(); renderAll(); S.dirty = true; paint();
      });
      const am = document.getElementById('gAmt'), vg = document.getElementById('gVig');
      am.oninput = () => { currentGrade(all).amt = parseFloat(am.value); renderAll(); };
      am.onchange = () => { snapshot(); S.dirty = true; paint(); };
      vg.oninput = () => { currentGrade(all).vig = parseFloat(vg.value); renderAll(); };
      vg.onchange = () => { snapshot(); S.dirty = true; paint(); };
      document.getElementById('gAll').onclick = () => {
        S.proj._gradeAll = !all;
        if (S.proj._gradeAll) S.proj.grade = { k: 'none', amt: 0.5, vig: 0, ...(currentGrade(false) || {}) };
        paint();
      };
      document.getElementById('gClear').onclick = () => {
        const g2 = currentGrade(all); g2.k = 'none'; g2.amt = 0; g2.vig = 0;
        snapshot(); renderAll(); S.dirty = true; paint();
      };
    };
    paint();
  }

  window.GRADE = { list: GRADES, lights: LIGHTS, apply: apply, light: light, open: open, gradeOf: gradeOf };
})();
