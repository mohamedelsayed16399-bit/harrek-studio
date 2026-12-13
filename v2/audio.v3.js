/* audio.js — طبقة صوت: رفع، موجة، تشغيل متزامن، وتصدير مع الفيديو */
'use strict';

const AUDIO = new Map(); /* id -> { name, buffer, dur, peaks } */
let audioCtx = null;
let audioDest = null; /* وجهة التصدير */

function ac() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

async function decodeAudioFile(file) {
  const ab = await file.arrayBuffer();
  return await ac().decodeAudioData(ab.slice(0));
}

function audioPeaks(buffer, buckets) {
  const ch = buffer.getChannelData(0);
  const n = buckets || 1200;
  const step = Math.max(1, Math.floor(ch.length / n));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let max = 0;
    const s = i * step;
    for (let j = 0; j < step; j += 3) {
      const v = Math.abs(ch[s + j] || 0);
      if (v > max) max = v;
    }
    out[i] = max;
  }
  return out;
}

function registerAudio(id, name, buffer, blob) {
  const rec = { id: id, name: name, buffer: buffer, dur: buffer.duration, peaks: audioPeaks(buffer), blob: blob || null };
  AUDIO.set(id, rec);
  return rec;
}

/* ---------- تخزين دائم في IndexedDB (الملفات الكبيرة متتخزنهاش في localStorage) ---------- */
let _adb = null;
function idbOpen() {
  return new Promise((res, rej) => {
    if (_adb) return res(_adb);
    try {
      const rq = indexedDB.open('harrek-audio', 1);
      rq.onupgradeneeded = () => { rq.result.createObjectStore('files', { keyPath: 'id' }); };
      rq.onsuccess = () => { _adb = rq.result; res(_adb); };
      rq.onerror = () => rej(rq.error);
    } catch (e) { rej(e); }
  });
}

async function idbSave(id, name, blob) {
  if (!blob) return false;
  try {
    const db = await idbOpen();
    await new Promise((res, rej) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put({ id: id, name: name, blob: blob });
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
    return true;
  } catch (e) { return false; }
}

async function idbAll() {
  try {
    const db = await idbOpen();
    return await new Promise((res, rej) => {
      const rq = db.transaction('files', 'readonly').objectStore('files').getAll();
      rq.onsuccess = () => res(rq.result || []);
      rq.onerror = () => rej(rq.error);
    });
  } catch (e) { return []; }
}

async function idbRestore() {
  const rows = await idbAll();
  let n = 0;
  for (const row of rows) {
    if (AUDIO.has(row.id) || !row.blob) continue;
    try {
      const buf = await decodeAudioFile(row.blob);
      registerAudio(row.id, row.name, buf, row.blob);
      n++;
    } catch (e) { /* ملف تالف */ }
  }
  return n;
}

async function idbForget(id) {
  try {
    const db = await idbOpen();
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').delete(id);
  } catch (e) { /* تجاهل */ }
}

/* ---------- التشغيل داخل المحرر ---------- */
const audioVoices = new Map();

function audioStopAll() {
  audioVoices.forEach(v => { try { v.src.stop(); } catch (e) { /* تجاهل */ } });
  audioVoices.clear();
}

function audioMuted(L) { return L.p.mute === '1' || L.p.mute === 1 || L.p.mute === true; }

function audioRange(L, rec) {
  const start = Math.max(0, L.p.in || 0);
  const off = Math.max(0, L.p.offset || 0);
  const len = Math.min(L.p.dur || rec.dur, rec.dur - off);
  return { start: start, offset: off, len: Math.max(0.01, len), end: start + Math.max(0.01, len) };
}

/* يشغّل كل طبقات الصوت من الزمن t0 بالتوازي مع الأنيميشن */
function audioPlayFrom(proj, t0, lead) {
  audioStopAll();
  const ctx = ac();
  const base = ctx.currentTime + (lead === undefined ? 0.08 : lead);
  allAudioLayers(proj).forEach(L => {
    if (L.visible === false) return;
    const rec = AUDIO.get(L.p.src);
    if (!rec) return;
    const r = audioRange(L, rec);
    if (r.end <= t0 + 0.02) return;
    const when = base + Math.max(0, r.start - t0);
    const skip = Math.max(0, t0 - r.start);
    const off = r.offset + skip;
    const len = Math.max(0.02, r.end - Math.max(r.start, t0));
    if (off >= rec.dur) return;
    const src = ctx.createBufferSource();
    src.buffer = rec.buffer;
    const g = ctx.createGain();
    g.gain.value = audioMuted(L) ? 0 : (L.p.volume === undefined ? 1 : L.p.volume);
    src.connect(g);
    g.connect(audioDest || ctx.destination);
    src.start(when, off, Math.min(len, rec.dur - off));
    audioVoices.set(L.id, { src: src, gain: g });
  });
}

/* ---------- نوع الطبقة ---------- */
TYPES.audio = {
  label: 'صوت',
  props: [
    { key: 'src', label: 'الملف', kind: 'text' },
    { key: 'in', label: 'البداية', kind: 'num', min: 0, max: 600, step: 0.1, unit: 'ث' },
    { key: 'dur', label: 'المدة', kind: 'num', min: 0.1, max: 600, step: 0.1, unit: 'ث' },
    { key: 'offset', label: 'بداية الملف', kind: 'num', min: 0, max: 600, step: 0.1, unit: 'ث' },
    { key: 'volume', label: 'مستوى الصوت', kind: 'num', min: 0, max: 2, step: 0.01 },
    { key: 'mute', label: 'كتم', kind: 'select', options: [['0', 'شغال'], ['1', 'مكتوم']] }
  ],
  create: () => ({ p: { src: '', in: 0, dur: 4, offset: 0, volume: 1, mute: '0' } }),
  bounds: () => ({ w: 0, h: 0 }),
  draw: () => { /* الصوت مش بيترسم على الكانفس */ }
};

function audioDurationOf(L) {
  const rec = AUDIO.get(L.p.src);
  return rec ? rec.dur : 0;
}

/* ---------- مكتبة مؤثرات مولّدة بالكود (صفر ملفات = صفر كيلوبايت) ---------- */
const SFX_DEFS = [
  { id: 'tap', name: 'نقرة انتقال', desc: 'نقرة ناعمة للقطع بين مشهدين', dur: 0.30 },
  { id: 'wind', name: 'همسة رياح', desc: 'هوا خفيف ورا الحكاية', dur: 1.20 },
  { id: 'drum', name: 'طبل خفيف', desc: 'ضربة طبل منخفضة', dur: 0.70 },
  { id: 'bell', name: 'جرس', desc: 'جرس صغير لتأكيد لحظة', dur: 1.40 },
  { id: 'paper', name: 'ورق بيقلب', desc: 'ورق أرشيف بيتقلب', dur: 0.60 },
  { id: 'step', name: 'خطوة', desc: 'خطوة واحدة على أرض صلبة', dur: 0.35 }
];

let _sfxOffline = null;
function sfxOffline() {
  if (!_sfxOffline) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    _sfxOffline = new O(1, 44100, 44100);
  }
  return _sfxOffline;
}

function sfxBuffer(kind) {
  const def = SFX_DEFS.find(d => d.id === kind);
  const sr = 44100;
  const len = Math.max(1, Math.round((def ? def.dur : 0.5) * sr));
  const buf = sfxOffline().createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let seed = 1337;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff) * 2 - 1; };
  let lp = 0, prev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr, x = t / (len / sr);
    let v = 0;
    if (kind === 'tap') {
      v = Math.sin(2 * Math.PI * 1180 * t) * Math.exp(-t * 42) * 0.55 + rnd() * Math.exp(-t * 240) * 0.22;
    } else if (kind === 'wind') {
      const n = rnd();
      lp += (n - lp) * 0.045;
      const hpv = lp - prev; prev = lp;
      const swell = Math.pow(Math.sin(Math.PI * Math.min(1, x)), 1.6);
      v = (lp * 1.7 + hpv * 0.9) * swell * 0.55;
    } else if (kind === 'drum') {
      const f = 92 - 46 * Math.min(1, x * 2.2);
      v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9.5) * 0.9 + rnd() * Math.exp(-t * 150) * 0.16;
    } else if (kind === 'bell') {
      v = (Math.sin(2 * Math.PI * 880 * t) * 0.5 + Math.sin(2 * Math.PI * 1320 * t) * 0.26 + Math.sin(2 * Math.PI * 2640 * t) * 0.1) * Math.exp(-t * 3.1) * 0.55;
    } else if (kind === 'paper') {
      const seg = Math.floor(t * 26);
      seed = 1337 + seg * 7919;
      const pick = Math.abs(rnd());
      const amp = pick > 0.45 ? 1 : 0.16;
      const e = Math.exp(-((t * 26) % 1) * 5.5) * Math.exp(-t * 1.1);
      v = rnd() * amp * e * 0.5;
    } else {
      v = Math.sin(2 * Math.PI * (150 - 70 * x) * t) * Math.exp(-t * 26) * 0.6 + rnd() * Math.exp(-t * 95) * 0.28;
    }
    d[i] = Math.max(-1, Math.min(1, v * 0.92));
  }
  const fade = Math.min(len, Math.round(sr * 0.015));
  for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade;
  return buf;
}

function registerSfx(kind) {
  const id = 'sfx:' + kind;
  if (AUDIO.has(id)) return AUDIO.get(id);
  const def = SFX_DEFS.find(d => d.id === kind);
  try {
    return registerAudio(id, 'مؤثر · ' + (def ? def.name : kind), sfxBuffer(kind), null);
  } catch (e) { return null; }
}
function registerAllSfx() { SFX_DEFS.forEach(d => registerSfx(d.id)); }
function isSfx(id) { return typeof id === 'string' && id.indexOf('sfx:') === 0; }

try { registerAllSfx(); } catch (e) { /* تجاهل */ }
