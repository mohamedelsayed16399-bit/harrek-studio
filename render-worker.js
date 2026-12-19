'use strict';
/* نفس رسّام المشروع، بكانفس من غير واجهة. */
self.window = self;
const fontCSS = [];
self.document = {
  createElement(tag) {
    if (tag === 'canvas') return new OffscreenCanvas(1, 1);
    if (tag === 'style') return {};
    throw new Error('Unsupported render dependency: ' + tag);
  },
  head: { appendChild(node) { if (node.textContent) fontCSS.push(node.textContent); } },
  getElementById() { return null; }
};
importScripts('app-core.js', 'app-scene.js', 'bg-eg.js', 'app-anim.js', 'app-export.js', 'kufi.js', 'fonts2a.js', 'fonts2b.js', 'worker-grade.js');
let state;
async function loadFonts() {
  await Promise.all(fontCSS.flatMap(css => [...css.matchAll(/@font-face\{([^}]+)\}/g)].map(async ([, rule]) => {
    const family = /font-family:\s*["']?([^;"']+)/.exec(rule)?.[1];
    const src = /src:\s*(url\([^)]+\))/.exec(rule)?.[1];
    if (!family || !src) return;
    const weight = /font-weight:\s*([^;]+)/.exec(rule)?.[1] || 'normal';
    self.fonts.add(await new FontFace(family, src, { weight }).load());
  })));
}
self.onmessage = async ({data}) => {
  try {
    if (data.kind === 'init') {
      state = data;
      state.canvas = new OffscreenCanvas(state.w, state.h);
      state.ctx = state.canvas.getContext('2d', {alpha:false});
      await loadFonts();
      self.postMessage({ready: true});
    } else if (data.kind === 'imgs') {
      /* صور المستخدم بتيجي كـImageBitmap من الـmain thread، وبتتحط في نفس الكاش اللي
         imgResolve بيقرأ منه — فالرسم في الوركر بيلاقيها زي ما بيلاقي الصور العادية */
      (data.items || []).forEach(it => { try { if (it && it.src && it.bmp) IMG_CACHE[it.src] = it.bmp; } catch (e) {} });
      self.postMessage({ ok: true });
    } else if (data.kind === 'frame') {
      const s = state;
      drawExportFrame(s.ctx, s.proj, data.t, s.w, s.h, s.bars);
      const frame = new VideoFrame(s.canvas, {timestamp: data.ts, duration: data.dur});
      try { self.postMessage({frame}, [frame]); } finally { frame.close(); }
    }
  } catch (e) { self.postMessage({error: String(e)}); }
};
