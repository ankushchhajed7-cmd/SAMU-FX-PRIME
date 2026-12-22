import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tonePlan, silentWav, sigPlan, sigFresh, SIG_SECS, SIG_GAP} from '../src/alerts.js';

/* v1.0.24: screen band hone par bhi TONE */
test('v1.0.24: tonePlan — 30 beep, sahi samay aur tezi', () => {
  const nx = 1_000_000_000, L = tonePlan(nx, nx - 35e3);
  assert.equal(L.length, 30);
  assert.deepEqual(L.map(x => x.sec), Array.from({length: 30}, (_, i) => 30 - i));
  for(const b of L){ assert.equal(b.at, nx - b.sec * 1000); assert.equal(b.lvl, b.sec <= 5 ? 2 : b.sec <= 10 ? 1 : 0) }
  /* der se pahunche (20 sec bache) to beeti beep nahi, baaki theek */
  const M = tonePlan(nx, nx - 20e3);
  assert.equal(M[0].sec, 20); assert.equal(M.length, 20);
  assert.equal(tonePlan(nx, nx + 1000).length, 0);
});
test('v1.0.24: silentWav — sahi WAV, sunai na de par bilkul chup bhi nahi', () => {
  const b = silentWav(10, 8000, 30, 0.003), v = new DataView(b.buffer);
  const tag = o => String.fromCharCode(...b.slice(o, o + 4));
  assert.equal(tag(0), 'RIFF'); assert.equal(tag(8), 'WAVE'); assert.equal(tag(36), 'data');
  assert.equal(v.getUint32(24, true), 8000); assert.equal(v.getUint16(34, true), 16);
  assert.equal(b.length, 44 + 8000 * 10 * 2); assert.equal(v.getUint32(40, true), 8000 * 10 * 2);
  let pk = 0, sq = 0; const n = 8000 * 10;
  for(let i = 0; i < n; i++){ const x = v.getInt16(44 + i * 2, true); pk = Math.max(pk, Math.abs(x)); sq += x * x }
  const dbfs = 20 * Math.log10(Math.sqrt(sq / n) / 32768);
  assert.ok(pk > 0 && pk <= 100, 'peak ' + pk);
  assert.ok(dbfs > -70 && dbfs < -45, 'dBFS ' + dbfs.toFixed(1));   /* Chrome "chup" seema ~−72 dBFS se upar */
  assert.ok(n / 8000 >= 5, 'Android media notification ko 5 sec+ chahiye');
});
test('v1.0.24: AUTO / TONE ke saath peeche wali awaaz chalu-band', () => {
  const a = readFileSync('src/app.js', 'utf8');
  const fn = name => { const i = a.indexOf('function ' + name + '('); return a.slice(i, a.indexOf('\n}', i)) };
  assert.match(fn('bgSync'), /AU\.on && !!S\.cfg\.tone/);
  assert.match(fn('autoSet'), /bgSync\(\)/);
  assert.match(fn('autoSet'), /toneReset\(\)/);
  assert.match(fn('bgStopped'), /S\.cfg\.tone = false/);
  assert.match(fn('sigRing'), /sigPlan\(\)/);   /* v1.0.33: tone ab 🧠 BUY / SELL par */
  assert.match(fn('autoAlert'), /S\.cfg\.tone[\s\S]{0,200}sigFresh[\s\S]{0,120}sigRing/);
  assert.match(a, /addEventListener\('pagehide'[^\n]*bgStop\(\)/);
  assert.match(a, /data-tone[\s\S]{0,600}bgSync\(\)/);
});

test('v1.0.33: sigPlan — 3 agent saath par 60 sec, har second, dheere se tez', () => {
  const L = sigPlan();
  assert.equal(L.length, SIG_SECS);
  assert.deepEqual(L[0], {off: 0, lvl: 0});
  assert.equal(L[9].lvl, 0); assert.equal(L[10].lvl, 1); assert.equal(L[20].lvl, 2); assert.equal(L[59].off, 59);
});
test('v1.0.33: sigFresh — usi disha ka alert 5 min me dobara nahi, disha badli = naya', () => {
  const t = 1_000_000_000, prev = {USOIL: {dir: 'BUY', at: t}};
  assert.equal(sigFresh({}, 'USOIL', 'BUY', t), true);
  assert.equal(sigFresh(prev, 'USOIL', 'BUY', t + 60e3), false);
  assert.equal(sigFresh(prev, 'USOIL', 'BUY', t + SIG_GAP), true);
  assert.equal(sigFresh(prev, 'USOIL', 'SELL', t + 60e3), true);
  assert.equal(sigFresh(prev, 'XAUUSD', 'BUY', t + 60e3), true);
});
