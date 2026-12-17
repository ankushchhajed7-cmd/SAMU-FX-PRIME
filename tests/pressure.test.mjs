import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pressure5, readiness} from '../src/pressure.js';
import {fromName, SPECS} from '../src/symbols.js';
import {cursOf} from '../src/news.js';

const now = Date.UTC(2026, 11, 16, 10, 7, 30);   // 5m candle ka 2ra minute
function mk(n, ms, start, drift){ const out = [], t0 = Math.floor(now / ms) * ms - (n - 1) * ms; let p = start;
  for(let i = 0; i < n; i++){ const o = p, c = o + drift + (i % 3 === 0 ? -drift * 0.3 : 0); out.push({t: t0 + i * ms, o, h: Math.max(o, c) + 0.3, l: Math.min(o, c) - 0.3, c}); p = c }
  return out }
// 1-min candles usi bhaav par jahan 5m candles khatam hoti hain
function pair(dr){ const b5 = mk(60, 300e3, 4300, dr * 3); const b1 = mk(60, 60e3, b5.at(-1).o - dr * 56, dr); return {b1, b5} }
const T = JSON.parse(readFileSync('data/scalp-prob.json', 'utf8'));

test('upar ka dabaav = BUY, neeche ka = SELL, confidence 50–95', () => {
  const u = pressure5({...pair(0.4), now, sym: 'EUR/USD'});
  assert.equal(u.dir, 'BUY'); assert.ok(u.conf > 60 && u.conf <= 95);
  const d = pressure5({...pair(-0.4), now, sym: 'EUR/USD'});
  assert.equal(d.dir, 'SELL'); assert.ok(d.conf > 60);
  assert.equal(u.parts.length, 4);
});
test('gold par asli table use hoti hai', () => {
  const r = pressure5({...pair(0.4), now, sym: 'XAU/USD', T});
  assert.equal(r.tab, true); assert.equal(r.m, 2);
});
test('kam candles par error', () => { assert.throws(() => pressure5({b5: mk(10, 300e3, 1, 1), now})) });
test('US30: naam, news = USD', () => {
  assert.equal(fromName('US30'), 'US30'); assert.equal(fromName('Dow Jones'), 'US30'); assert.equal(fromName('XAUUSD'), 'XAU/USD');
  assert.ok(SPECS.US30); assert.deepEqual(cursOf('US30'), ['USD']);
});

test('🎯 trade लेने लायक %: samay + kitni chaal ho chuki', () => {
  const base = {dir: 'BUY', even: false};
  assert.equal(readiness({...base, el: 150e3, mvA: 0.5}).pct, 100, '2.5 min, chhoti chaal = 100');
  assert.ok(readiness({...base, el: 20e3, mvA: 0.2}).pct < 70, 'candle nayi');
  const late = readiness({...base, el: 245e3, mvA: 3.9});
  assert.ok(late.pct < 50, 'screenshot: 4 min + 3.9 ATR = kam'); assert.match(late.why, /3.9 ATR/);
  assert.equal(readiness({...base, el: 150e3, mvA: -0.5}).pct, 80, 'candle ulti = ×0.8');
  assert.equal(readiness({dir: 'SELL', even: false, el: 150e3, mvA: -0.5}).pct, 100, 'SELL me neeche ki chaal = disha me');
  assert.equal(readiness({dir: 'BUY', even: true}).pct, 0);
  const r = pressure5({...pair(0.4), now, sym: 'EUR/USD'});
  assert.ok(r.ready && r.ready.pct >= 0 && r.ready.pct <= 100); assert.equal(r.el, 150e3);
});

test('v1.0.13: USOIL naam, news = USD', () => {
  for(const n of ['USOIL', 'USOILm', 'XTIUSD', 'WTI', 'US Oil', 'crude oil']) assert.equal(fromName(n), 'USOIL', n);
  assert.equal(fromName('XAUUSD'), 'XAU/USD'); assert.equal(fromName('US30'), 'US30');
  assert.ok(SPECS.USOIL); assert.deepEqual(cursOf('USOIL'), ['USD']);
});
