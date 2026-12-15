/* قالب «حلقة ٣٠ ثانية» — ٥ مشاهد بأنتقالات حقيقية. ملف منفصل عشان index.html يفضل صغير */
(function () {
  const H = window.HK;
  if (!H || !H.TEMPLATES || !H.baseProject) return;
  const G = H.GROUND || {};
  const MUS = { style: 'shaabi', bpm: 118, inten: 0.7, id: 'mus:shaabi:118:7' };

  /* نولّد الموسيقى مرة واحدة عند التحميل، والطبقة بتشاور على نفس المعرّف */
  function warmMusic() {
    try {
      if (!window.HKMusic) return;
      if (H.AUDIO && H.AUDIO.get(MUS.id)) return;
      window.HKMusic.build(MUS.style, MUS.bpm, MUS.inten, 30).catch(() => {});
    } catch (e) {}
  }

  function ch(proj, preset, xFrac, heightFrac, name) {
    const Hh = proj.h;
    return H.newLayer('char', proj, { name: name || 'شخصية', p: { preset: preset, x: Math.round(proj.w * xFrac), y: Math.round(Hh * 0.86 - (Hh * heightFrac) / 2), height: Math.round(Hh * heightFrac), scale: 1 } });
  }
  function txt(proj, s, size, yFrac, color, weight) {
    return H.newLayer('text', proj, { name: 'نص', p: { text: s, size: size, weight: weight || '900', y: Math.round(proj.h * yFrac), color: color || '#ffffff', stroke: Math.max(3, Math.round(size * 0.045)), shadow: 20, align: 'center' } });
  }
  function groundY(proj, kind) {
    const f = G[kind] === undefined ? 0.80 : G[kind];
    return Math.round(proj.h * f);
  }
  function standOn(proj, L, kind) {
    const gy = groundY(proj, kind);
    L.p.y = Math.round(gy - (L.p.height || 600) / 2);
  }
  function popIn(L, at, dur, from) {
    L.anim.opacity = [{ t: at, v: 0, e: 'out' }, { t: at + dur, v: 1, e: 'out' }];
    L.anim.scale = [{ t: at, v: from || 0.6, e: 'back' }, { t: at + dur * 1.15, v: 1, e: 'out' }];
  }
  function slideUp(L, at, dur, fromY, toY) {
    L.anim.opacity = [{ t: at, v: 0, e: 'out' }, { t: at + dur, v: 1, e: 'out' }];
    L.anim.y = [{ t: at, v: fromY, e: 'out' }, { t: at + dur, v: toY, e: 'out' }];
  }

  function make() {
    const proj = H.baseProject('حلقة ٣٠ ث', '9:16', 30);
    const W = proj.w, Hh = proj.h;

    /* ── ١) هوك: ٦ ث ── */
    const s1 = { id: H.uid(), name: '١ · هوك', dur: 6, tr: { kind: 'fade', dur: 0.45 }, layers: [] };
    const bg1 = H.newLayer('bg', proj, { name: 'كورنيش', p: { kind: 'corniche' } });
    const c1 = ch(proj, 'saye3', 0.42, 0.34, 'البطل'); standOn(proj, c1, 'corniche');
    const t1 = txt(proj, 'حكاية من إسكندرية', 76, 0.20, '#fff6e0');
    const t1b = txt(proj, '٣٠ ثانية · ٥ مشاهد', 40, 0.275, '#ffe2b0', '600');
    s1.layers = [bg1, c1, t1, t1b];
    H.POSES.wave.run(c1, 6);
    popIn(t1, 0.15, 0.5, 0.45);
    slideUp(t1b, 0.45, 0.55, Hh * 0.30, Hh * 0.275);
    c1.anim.opacity = [{ t: 0, v: 0, e: 'out' }, { t: 0.35, v: 1, e: 'out' }];
    const boat1 = H.newLayer('prop', proj, { name: 'مركب', p: { kind: 'boat', size: W * 0.30, color: '#8a5c3a', x: -W * 0.25, y: Hh * 0.60 } });
    s1.layers.push(boat1);
    boat1.anim.x = [{ t: 0, v: -W * 0.25, e: 'linear' }, { t: 6, v: W * 1.15, e: 'linear' }];
    boat1.anim.bob = [{ t: 0, v: 0, e: 'linear' }, { t: 0.7, v: 1.4, e: 'linear' }, { t: 1.4, v: 0, e: 'linear' }, { t: 2.1, v: 1.4, e: 'linear' }, { t: 2.8, v: 0, e: 'linear' }, { t: 3.5, v: 1.4, e: 'linear' }, { t: 4.2, v: 0, e: 'linear' }, { t: 4.9, v: 1.4, e: 'linear' }, { t: 5.6, v: 0, e: 'linear' }];

    /* ── ٢) تمهيد: ٦ ث ── */
    const s2 = { id: H.uid(), name: '٢ · تمهيد', dur: 6, tr: { kind: 'slide', dur: 0.45 }, layers: [] };
    const bg2 = H.newLayer('bg', proj, { name: 'حوش البيت', p: { kind: 'hawsh' } });
    const c2 = ch(proj, 'sitt', 0.32, 0.33, 'الست'); standOn(proj, c2, 'hawsh');
    const c2b = ch(proj, 'teen', 0.66, 0.29, 'الولد'); standOn(proj, c2b, 'hawsh');
    const t2 = txt(proj, 'كل حاجة بدأت من هنا', 58, 0.17, '#ffe9c0');
    s2.layers = [bg2, c2, c2b, t2];
    H.POSES.breathe.run(c2, 6);
    H.POSES.breathe.run(c2b, 6);
    slideUp(t2, 0.2, 0.6, Hh * 0.21, Hh * 0.17);
    c2.anim.x = [{ t: 0, v: W * 0.42, e: 'out' }, { t: 1.1, v: W * 0.32, e: 'out' }];
    c2b.anim.x = [{ t: 0, v: W * 0.56, e: 'out' }, { t: 1.1, v: W * 0.66, e: 'out' }];

    /* ── ٣) الحدث الأساسي: ٨ ث ── */
    const s3 = { id: H.uid(), name: '٣ · الحدث', dur: 8, tr: { kind: 'fade', dur: 0.5 }, layers: [] };
    const bg3 = H.newLayer('bg', proj, { name: 'استاد', p: { kind: 'stadium' } });
    const c3 = ch(proj, 'saye3', 0.34, 0.32, 'اللاعب'); standOn(proj, c3, 'stadium');
    const c3b = ch(proj, 'teen', 0.70, 0.28, 'الزميل'); standOn(proj, c3b, 'stadium');
    const ball = H.newLayer('prop', proj, { name: 'كورة', p: { kind: 'ball', size: W * 0.13, color: '#3fa9f5', x: W * 0.52, y: Hh * 0.62 } });
    const t3 = txt(proj, 'اللحظة الكبيرة', 70, 0.15, '#ffffff');
    s3.layers = [bg3, c3, c3b, ball, t3];
    H.POSES.jump.run(c3, 8);
    H.POSES.talk.run(c3b, 8);
    ball.anim.x = [{ t: 0.4, v: W * 0.52, e: 'out' }, { t: 3.2, v: W * 0.20, e: 'in' }, { t: 5.0, v: W * 0.52, e: 'out' }, { t: 7.6, v: W * 0.86, e: 'linear' }];
    ball.anim.y = [{ t: 0.4, v: Hh * 0.62, e: 'out' }, { t: 1.8, v: Hh * 0.40, e: 'out' }, { t: 3.2, v: Hh * 0.62, e: 'in' }, { t: 5.0, v: Hh * 0.40, e: 'out' }, { t: 7.6, v: Hh * 0.60, e: 'in' }];
    ball.anim.spin = [{ t: 0, v: 0, e: 'linear' }, { t: 8, v: 1080, e: 'linear' }];
    popIn(t3, 0.3, 0.5, 0.7);

    /* ── ٤) التفصيلة: ٦ ث ── */
    const s4 = { id: H.uid(), name: '٤ · التفصيلة', dur: 6, tr: { kind: 'slide', dur: 0.4 }, layers: [] };
    const bg4 = H.newLayer('bg', proj, { name: 'فرن', p: { kind: 'bakery' } });
    const c4 = ch(proj, 'chef', 0.30, 0.34, 'الخبير'); standOn(proj, c4, 'bakery');
    const p4 = H.newLayer('prop', proj, { name: 'كشري', p: { kind: 'koshary', size: W * 0.26, x: W * 0.70, y: Hh * 0.80 } });
    const p4b = H.newLayer('prop', proj, { name: 'شاي', p: { kind: 'tea', size: W * 0.14, x: W * 0.86, y: Hh * 0.80 } });
    const t4 = txt(proj, 'التفصيلة اللي بتفرق', 52, 0.17, '#ffe9c0');
    s4.layers = [bg4, c4, p4, p4b, t4];
    H.POSES.breathe.run(c4, 6);
    slideUp(t4, 0.2, 0.55, Hh * 0.21, Hh * 0.17);
    p4.anim.scale = [{ t: 0.5, v: 0.7, e: 'back' }, { t: 1.2, v: 1, e: 'out' }];
    p4b.anim.scale = [{ t: 0.8, v: 0.7, e: 'back' }, { t: 1.5, v: 1, e: 'out' }];

    /* ── ٥) القفلة: ٤ ث ── */
    const s5 = { id: H.uid(), name: '٥ · قفلة', dur: 4, tr: { kind: 'fade', dur: 0.5 }, layers: [] };
    const bg5 = H.newLayer('bg', proj, { name: 'كوبري بالليل', p: { kind: 'bridge' } });
    const c5 = ch(proj, 'saye3', 0.5, 0.30, 'البطل'); standOn(proj, c5, 'bridge');
    const t5 = txt(proj, 'اشترك في القناة', 76, 0.22, '#ffffff');
    const t5b = txt(proj, 'حرّك · استوديو الأنيميشن', 38, 0.30, '#a9b8ff', '600');
    s5.layers = [bg5, c5, t5, t5b];
    H.POSES.wave.run(c5, 4);
    popIn(t5, 0.2, 0.5, 0.55);
    slideUp(t5b, 0.6, 0.5, Hh * 0.33, Hh * 0.30);
    t5.anim.opacity.push({ t: 3.55, v: 1, e: 'linear' }, { t: 4, v: 0, e: 'linear' });

    proj.scenes = [s1, s2, s3, s4, s5];
    proj.selScene = 0;
    proj.duration = 30;
    proj.layers = s1.layers;

    /* موسيقى مربوطة على الـ٣٠ ثانية كلها */
    warmMusic();
    const aud = H.newLayer('audio', proj, { name: 'موسيقى · مصرية شعبية', p: { src: MUS.id, in: 0, dur: 30, offset: 0, volume: 0.8, mute: '0' } });
    s1.layers.push(aud);
    return proj;
  }

  H.TEMPLATES.push({ key: 'ep30', name: 'حلقة ٣٠ ث · ٥ مشاهد', desc: 'هوك · تمهيد · حدث · تفصيلة · قفلة — بأنتقالات وموسيقى شعبية', make: make });

  function injectButton() {
    const bar = document.querySelector('#addbar');
    if (!bar || bar.querySelector('[data-ep-btn]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.epBtn = '1';
    b.className = 'add-btn';
    b.dataset.epBtn = '1';
    b.innerHTML = '<span class="plus">🎬</span> قالب حلقة';
    b.onclick = () => {
      if (H.showTemplates) { H.showTemplates(); return; }
    };
    bar.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectButton);
  else injectButton();
  warmMusic();

  window.HKEpisode = { make: make, MUS: MUS };
})();
