import test from 'node:test';
import assert from 'node:assert/strict';
import {pressure5, rsi, rsiOk, rsiInfo, rsiLine, sixCount} from '../src/pressure.js';
import {addEntry, ledgerStats, toCSV, sixKey} from '../src/ledger.js';

/* v1.0.25 (user 21 Dec 2026: "RSI जोड़ो") — 6th confirmation: 5m RSI(14) */
const W = [44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28];
test('RSI Wilder: StockCharts ka asli udaharan (70.53, phir ~66.3, ~66.5)', () => {
  assert.equal(rsi(W), 70.5);
  /* StockCharts beech ke average gol karta hai (66.32 / 66.55); bina gol kiye sahi hisaab 66.2x / 66.5x */
  assert.ok(Math.abs(rsi([...W, 46.00]) - 66.32) < 0.15);
  assert.ok(Math.abs(rsi([...W, 46.00, 46.03]) - 66.55) < 0.15);
  assert.equal(rsi(W.slice(0, 10)), null, '15 se kam close = null');
  assert.equal(rsi(Array(20).fill(5)), 50, 'sapaat = 50');
  assert.equal(rsi(Array.from({length: 20}, (_, i) => i)), 100, 'sirf upar = 100');
});
test('RSI niyam: BUY 50–70, SELL 30–50, bahar = saath nahi', () => {
  assert.ok(rsiOk(58, 'BUY')); assert.ok(rsiOk(50, 'BUY')); assert.ok(rsiOk(70, 'BUY'));
  assert.ok(!rsiOk(70.1, 'BUY')); assert.ok(!rsiOk(49.9, 'BUY'));
  assert.ok(rsiOk(42, 'SELL')); assert.ok(rsiOk(30, 'SELL')); assert.ok(rsiOk(50, 'SELL'));
  assert.ok(!rsiOk(29.9, 'SELL')); assert.ok(!rsiOk(55, 'SELL')); assert.ok(!rsiOk(null, 'BUY'));
  assert.equal(rsiInfo(74, 'BUY').zone, 'HIGH'); assert.equal(rsiInfo(74, 'BUY').ok, false);
  assert.equal(rsiInfo(25, 'SELL').zone, 'LOW'); assert.equal(rsiInfo(41, 'SELL').ok, true);
  assert.match(rsiLine(rsiInfo(74, 'BUY')), /^⚠ RSI \(5m\) 74: बहुत चढ़ चुका \(70 से ऊपर\) · ✗ साथ नहीं$/);
  assert.match(rsiLine(rsiInfo(58.3, 'BUY')), /^🟢 RSI \(5m\) 58.3: BUY की तरफ़ \(50–70\) · ✓ साथ$/);
  assert.match(rsiLine(rsiInfo(42, 'SELL')), /^🔴 RSI \(5m\) 42: SELL की तरफ़ \(30–50\) · ✓ साथ$/);
  assert.match(rsiLine(rsiInfo(55, 'SELL')), /BUY की तरफ़ \(50–70\) · ✗ साथ नहीं$/, 'SELL card par BUY zone = saath nahi');
  assert.equal(rsiLine(rsiInfo(null, 'BUY')), '⚪ RSI (5m): data कम');
});

const now = Date.UTC(2026, 11, 16, 10, 7, 30);
function mk(n, ms, start, step){ const t0 = Math.floor(now / ms) * ms - (n - 1) * ms, out = []; let p = start;
  for(let i = 0; i < n; i++){ const o = p, c = o + step(i); out.push({t: t0 + i * ms, o, h: Math.max(o, c) + 0.3, l: Math.min(o, c) - 0.3, c}); p = c } return out }
test('RSI sirf band 5m candles se — chal rahi candle ka bhaav RSI nahi badalta', () => {
  const b5 = mk(60, 300e3, 4300, i => (i % 2 ? -1 : 1.6)), b1 = mk(60, 60e3, b5.at(-1).o, () => 0.05);
  const a = pressure5({b1, b5, now, sym: 'EUR/USD', live: b5.at(-1).o + 5});
  const b = pressure5({b1, b5, now, sym: 'EUR/USD', live: b5.at(-1).o - 5});
  assert.equal(a.rsi.v, b.rsi.v);
  assert.equal(a.rsi.v, rsi(b5.slice(0, -1).map(x => x.c)));
  assert.equal(a.parts.length, 4, '4 hisse aur confidence ka formula wahi');
});
test('6 ki ginti: 4 hisse + order flow + RSI', () => {
  const p = {dir: 'BUY', even: false, parts: [{n: 'a', v: 0.5}, {n: 'b', v: 0.3}, {n: 'c', v: 0.2}, {n: 'd', v: 0.1}],
    of: {side: 'BUY'}, rsi: rsiInfo(60, 'BUY')};
  assert.deepEqual(sixCount(p), {n: 6, of: 6, all: true, n5: 5, ofOk: true, rsiOk: true, dir: 'BUY'});
  const q = {...p, rsi: rsiInfo(76, 'BUY')}; assert.equal(sixCount(q).n, 5); assert.equal(sixCount(q).all, false); assert.equal(sixCount(q).n5, 5);
  const r = {...p, parts: [...p.parts.slice(0, 3), {n: 'd', v: 0.02}], of: {side: 'EVEN'}}; assert.equal(sixCount(r).n, 4);
  assert.equal(sixCount(p, 'SELL').n, 0, 'ulti disha ke liye ginti');
  assert.equal(sixCount({...p, even: true}).all, false, 'barabar par 6/6 nahi');
  assert.equal(sixCount(null), null);
});
test('record: rsi, rsk, n6 / n5 + table + CSV', () => {
  const parts = [{n: 'a', v: 0.5}, {n: 'b', v: 0.3}, {n: 'c', v: 0.2}, {n: 'd', v: 0.1}];
  const mkFin = (dir, rv, at) => ({dir, type: 'MARKET', entry: 100, sl: 99, tp1: 101, tp2: 102, q: 'ok',
    p5: {dir: 'BUY', conf: 80, even: false, parts, of: {side: 'BUY', buy: 70}, rsi: rsiInfo(rv, 'BUY')}});
  const L = [];
  const a = addEntry(L, {fin: mkFin('BUY', 61, 0), sym: 'XAU/USD', name: 'XAUUSD', d: 2, tf: '5min', now: 1e12}).entry;
  assert.equal(a.rsi, 61); assert.equal(a.rsk, 'साथ'); assert.equal(a.n6, 6); assert.equal(a.n5, 5);
  const b = addEntry(L, {fin: mkFin('BUY', 75, 0), sym: 'USOIL', name: 'USOIL', d: 2, tf: '5min', now: 1e12 + 1}).entry;
  assert.equal(b.rsk, 'उल्टा'); assert.equal(b.n6, 5); assert.equal(sixKey(b), '5/5, पर RSI उल्टा');
  const c = addEntry(L, {fin: mkFin('SELL', 45, 0), sym: 'EUR/USD', name: 'EURUSD', d: 5, tf: '5min', now: 1e12 + 2}).entry;
  assert.equal(c.rsk, 'साथ'); assert.equal(c.n6, 1); assert.equal(sixKey(c), 'पुराना 5/5 भी नहीं');
  a.r1 = 1; b.r1 = -1; c.r1 = -1;
  const st = ledgerStats(L);
  assert.deepEqual(st.bySix.map(x => [x.k, x.pct]).sort(), [['5/5, पर RSI उल्टा', 0], ['6/6 (RSI भी साथ)', 100], ['पुराना 5/5 भी नहीं', 0]]);
  assert.deepEqual(st.byRSI.find(x => x.k === 'साथ').n, 2);
  const csv = toCSV(L); assert.ok(csv.includes('RSI (5m)')); assert.ok(csv.includes('6/6')); assert.ok(csv.includes(',61,साथ,6/6,'));
  /* purani entry (RSI se pehle) table me nahi */
  const old = {...a, rsi: undefined, rsk: undefined, n6: undefined}; assert.equal(ledgerStats([old]).bySix.length, 0);
});
