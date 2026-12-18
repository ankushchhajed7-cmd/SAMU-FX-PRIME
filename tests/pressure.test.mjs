import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pressure5, readiness, orderFlow, ofLine, realFlow, ofCombine, BN_SYM} from '../src/pressure.js';
import {barOf} from '../src/data.js';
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

/* v1.0.19: order flow ki ek line */
const t0 = Math.floor(now / 300e3) * 300e3;   // chal rahi 5m candle 10:05
const m1 = (t, o, h, l, c, v) => ({t, o, h, l, c, ...(v ? {v} : {})});
test('order flow: close upar + bhaav upar = BUY ज़्यादा', () => {
  const b1 = [m1(t0, 100, 101, 99.8, 100.9), m1(t0 + 60e3, 100.9, 101.6, 100.8, 101.5), m1(t0 + 120e3, 101.5, 101.8, 101.4, 101.7)];
  const o = orderFlow({b1, t0, open: 100, live: 101.75, now, atr: 2});
  assert.equal(o.side, 'BUY'); assert.ok(o.buy > 70); assert.equal(o.absorb, false);
  assert.equal(ofLine(o), '🟢 Order flow: BUY ज़्यादा');
});
test('order flow: SELL ज़्यादा', () => {
  const b1 = [m1(t0, 100, 100.1, 99, 99.1), m1(t0 + 60e3, 99.1, 99.2, 98.4, 98.5), m1(t0 + 120e3, 98.5, 98.6, 98.2, 98.3)];
  const o = orderFlow({b1, t0, open: 100, live: 98.25, now, atr: 2});
  assert.equal(o.side, 'SELL'); assert.ok(o.buy < 30); assert.equal(ofLine(o), '🔴 Order flow: SELL ज़्यादा');
});
test('order flow: BUY dabaav par bhaav upar nahi gaya = absorption = बराबर', () => {
  // har 1-min ki lambi neeche wick (kharidaar), par 5m open se bhaav neeche hi
  const b1 = [m1(t0, 100, 100, 98.5, 99.9), m1(t0 + 60e3, 99.9, 99.95, 98.6, 99.85), m1(t0 + 120e3, 99.85, 99.9, 98.7, 99.8)];
  const o = orderFlow({b1, t0, open: 100, live: 99.8, now, atr: 2});
  assert.equal(o.raw, 'BUY'); assert.equal(o.side, 'EVEN'); assert.equal(o.absorb, true);
  assert.equal(ofLine(o), '⚪ Order flow: बराबर');
});
test('order flow: tick volume ho to wazan usi ka', () => {
  const b1 = [m1(t0, 100, 101, 99, 100.9, 10), m1(t0 + 60e3, 100.9, 101, 99, 99.1, 500), m1(t0 + 120e3, 99.1, 99.3, 98.9, 99, 300)];
  const o = orderFlow({b1, t0, open: 100, live: 99, now, atr: 2});
  assert.equal(o.w, 'tick volume'); assert.equal(o.side, 'SELL');
});
test('order flow: candle nayi (1 bar) -> pichhli 1-min bhi', () => {
  const b1 = [m1(t0 - 120e3, 99, 99.6, 98.9, 99.5), m1(t0 - 60e3, 99.5, 100, 99.4, 99.95), m1(t0, 99.95, 100.3, 99.9, 100.25)];
  const o = orderFlow({b1, t0, open: 99.95, live: 100.25, now: t0 + 30e3, atr: 2});
  assert.equal(o.n, 3); assert.equal(o.side, 'BUY');
});
test('order flow pressure5 ke andar aata hai', () => {
  const u = pressure5({...pair(0.4), now, sym: 'EUR/USD'});
  assert.ok(u.of && ['BUY', 'SELL', 'EVEN'].includes(u.of.side));
});
test('feed bar: 6th field tick volume', () => {
  assert.equal(barOf('1700000000,1,2,0.5,1.5,42').v, 42);
  assert.equal(barOf('1700000000,1,2,0.5,1.5').v, undefined);
  assert.equal(barOf('1700000000,1,2,0.5,1.5').t, 1700000000000);
});

/* v1.0.20: Binance asli taker data */
const kl = (t, vol, tb) => [t, '1', '1', '1', '1', String(vol), t + 59999, '0', 10, String(tb), '0', '0'];
test('Binance: sirf chal rahi 5m candle ki 1-min, kharidaar %', () => {
  const rows = [kl(t0 - 60e3, 100, 90), kl(t0, 50, 35), kl(t0 + 60e3, 50, 35), kl(t0 + 120e3, 20, 14)];
  const r = realFlow(rows, {t0, now});
  assert.equal(r.n, 3); assert.equal(r.buy, 70); assert.equal(r.d, 0.4);
  assert.equal(realFlow([kl(t0, 0, 0)], {t0, now}), null);
  assert.equal(realFlow('x', {t0, now}), null);
  assert.equal(BN_SYM['XAU/USD'], 'XAUUSDT'); assert.equal(BN_SYM.USOIL, 'CLUSDT');
});
test('Binance: line asli se bane, andaaza alag rahe', () => {
  const est = {side: 'SELL', raw: 'SELL', buy: 30, d: -0.4, mv: 0.5, n: 3, absorb: false};
  const o = ofCombine(est, {buy: 70, d: 0.4, vol: 10, n: 3});
  assert.equal(o.src, 'binance'); assert.equal(o.side, 'BUY'); assert.equal(o.est, 'SELL'); assert.equal(o.realBuy, 70);
  assert.equal(ofLine(o), '🟢 Order flow: BUY ज़्यादा');
});
test('Binance: BUY par bhaav saath nahi = बराबर (absorption)', () => {
  const o = ofCombine({side: 'EVEN', buy: 50, d: 0, mv: -0.2}, {buy: 75, d: 0.5, vol: 10, n: 3});
  assert.equal(o.raw, 'BUY'); assert.equal(o.side, 'EVEN'); assert.equal(o.absorb, true);
});
test('Binance: 45–55% = बराबर; data na mile = andaaza', () => {
  assert.equal(ofCombine({side: 'BUY', buy: 70, d: 0.4, mv: 0.5}, {buy: 52, d: 0.04, vol: 10, n: 3}).side, 'EVEN');
  const f = ofCombine({side: 'BUY', buy: 70, d: 0.4, mv: 0.5}, null, 'Binance HTTP 451');
  assert.equal(f.src, 'est'); assert.equal(f.side, 'BUY'); assert.equal(f.err, 'Binance HTTP 451'); assert.equal(f.real, '');
});
