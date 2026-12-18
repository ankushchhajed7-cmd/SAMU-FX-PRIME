import test from 'node:test';
import assert from 'node:assert/strict';
import {addEntry, feedLedger, ledgerStats, verify, toCSV, shouldLog, sessOf, stepEntry} from '../src/ledger.js';
import {msgOf} from '../src/alerts.js';

const T0 = Date.UTC(2026, 11, 16, 9, 0, 0);          /* 9:00 UTC = London */
const fin = (dir, type, entry, sl, extra = {}) => { const s = dir === 'BUY' ? 1 : -1, r = Math.abs(entry - sl);
  return {dir, type, entry, sl, tp1: entry + s * r, tp2: entry + s * 2 * r, q: 'ok', src: 'Fib', agree: 3, of: 4, p5: {dir, conf: 72, even: false}, ...extra} };
const bar = (i, o, h, l, c) => ({t: T0 + i * 60e3, o, h, l, c});
const add = (L, f, at, sym = 'XAU/USD', tf = '15min') => addEntry(L, {fin: f, sym, name: 'XAUUSD', d: 2, tf, now: at, id: at});

test('har ANALYSIS darj, 15 min me wahi disha dobara nahi, palti = flip', () => {
  const L = [];
  assert.ok(add(L, fin('BUY', 'MARKET', 100, 99), T0).entry);
  const again = add(L, fin('BUY', 'MARKET', 100.2, 99.2), T0 + 5 * 60e3);
  assert.equal(again.entry, null); assert.match(again.why, /BUY दर्ज/);
  const flip = add(L, fin('SELL', 'MARKET', 100, 101), T0 + 6 * 60e3);
  assert.ok(flip.entry.flip); assert.match(flip.why, /राय पलटी/);
  assert.ok(add(L, fin('BUY', 'MARKET', 100, 99), T0 + 30 * 60e3).entry, '15 min baad phir likhega');
  assert.ok(add(L, fin('BUY', 'MARKET', 100, 99), T0 + 7 * 60e3, 'XAU/USD', '1h').entry, 'alag TF alag');
  assert.equal(L.length, 4);
  assert.equal(shouldLog(L, {sym: 'EUR/USD', tf: '15min', dir: 'BUY'}, T0).log, true);
});

test('MARKET BUY: TP1 pehle, phir TP2 -> r1 +1, r2 +2, events', () => {
  const L = []; add(L, fin('BUY', 'MARKET', 100, 99), T0);
  const ev = feedLedger(L, 'XAU/USD', [bar(0, 100, 100.5, 99.8, 100.4), bar(1, 100.4, 101.1, 100.3, 101), bar(2, 101, 102.2, 100.9, 102)], 60e3, T0 + 10 * 60e3);
  assert.deepEqual(ev.map(x => x.k), ['tp1', 'tp2']);
  const e = L[0]; assert.equal(e.r1, 1); assert.equal(e.r2, 2); assert.ok(e.done); assert.equal(e.mfe, 2.2);
});

test('TP1 ke baad SL: r1 +1, r2 -1; ek candle me SL aur TP = SL', () => {
  const L = []; add(L, fin('BUY', 'MARKET', 100, 99), T0); add(L, fin('SELL', 'MARKET', 50, 51), T0, 'EUR/USD');
  feedLedger(L, 'XAU/USD', [bar(0, 100, 101.2, 99.9, 101), bar(1, 101, 101.1, 98.8, 99)], 60e3, T0 + 5 * 60e3);
  assert.equal(L[0].r1, 1); assert.equal(L[0].r2, -1); assert.equal(L[0].res2, 'SL');
  feedLedger(L, 'EUR/USD', [bar(0, 50, 51.2, 48.5, 50)], 60e3, T0 + 5 * 60e3);
  assert.equal(L[1].r1, -1); assert.equal(L[1].r2, -1);
});

test('LIMIT: 60 min me na bhare = नहीं भरा; bhare to fill event', () => {
  const L = []; add(L, fin('BUY', 'LIMIT', 95, 94), T0);
  const bars = Array.from({length: 62}, (_, i) => bar(i, 100, 100.5, 99.5, 100));
  const ev = feedLedger(L, 'XAU/USD', bars, 60e3, T0 + 70 * 60e3);
  assert.equal(L[0].status, 'EXPIRED'); assert.deepEqual(ev.map(x => x.k), ['exp']);
  const M = []; add(M, fin('SELL', 'LIMIT', 101, 102), T0);
  const ev2 = feedLedger(M, 'XAU/USD', [bar(0, 100, 101.2, 99.9, 101), bar(1, 101, 101.1, 99.5, 99.8)], 60e3, T0 + 5 * 60e3);
  assert.deepEqual(ev2.map(x => x.k), ['fill', 'tp1']);
});

test('24 ghante = TIME, band bhaav ka R', () => {
  const L = []; add(L, fin('BUY', 'MARKET', 100, 98), T0);
  const e = L[0], n = 24 * 60;
  for(let i = 0; i < n; i++) stepEntry(e, bar(i, 100, 100.5, 99.5, i === n - 1 ? 101 : 100));
  assert.equal(e.res1, 'TIME'); assert.equal(e.r1, 0.5); assert.ok(e.done);
});

test('aankde: औसत R, सबसे बड़ी गिरावट, लगातार हार, hisse', () => {
  const L = [];
  const rs = [1, -1, -1, -1, 1, 1, -1];
  rs.forEach((r, i) => { const at = T0 + i * 3600e3; add(L, fin(i % 2 ? 'SELL' : 'BUY', 'MARKET', 100, i % 2 ? 101 : 99), at); const e = L[L.length - 1]; e.r1 = r; e.r2 = r > 0 ? 2 : -1; e.done = true; e.status = 'DONE' });
  const st = ledgerStats(L);
  assert.equal(st.n, 7); assert.equal(st.pct, 43); assert.equal(st.sum, -1); assert.equal(st.avg, -0.14);
  assert.equal(st.dd, 3); assert.equal(st.streak, 3);
  assert.equal(st.r2.sum, -1 * 4 + 2 * 3);
  assert.ok(st.bySess.length >= 2); assert.equal(st.byP5[0].k, 'साथ');
});

test('hash ki kadi: badla to pakda', () => {
  const L = []; add(L, fin('BUY', 'MARKET', 100, 99), T0); add(L, fin('BUY', 'MARKET', 100, 99), T0 + 20 * 60e3); add(L, fin('SELL', 'MARKET', 100, 101), T0 + 40 * 60e3);
  assert.equal(verify(L).ok, true);
  L[1].entry = 99.5; assert.deepEqual(verify(L), {ok: false, bad: 1});
  L[1].entry = 100; assert.equal(verify(L).ok, true);
  L.splice(1, 1); assert.equal(verify(L).ok, false, 'beech se hatana bhi pakda');
});

test('session, CSV, alert message', () => {
  assert.equal(sessOf(Date.UTC(2026, 0, 1, 3)), 'Asia'); assert.equal(sessOf(Date.UTC(2026, 0, 1, 13)), 'London+NY'); assert.equal(sessOf(Date.UTC(2026, 0, 1, 18)), 'New York');
  const L = []; add(L, fin('BUY', 'MARKET', 100, 99), T0);
  const csv = toCSV(L); assert.ok(csv.startsWith('﻿')); assert.equal(csv.trim().split('\n').length, 2);
  const m = msgOf('tp1', L[0], 5); assert.match(m.title, /TP1/); assert.match(m.body, /5 मिनट पहले/);
  assert.equal(msgOf('nahi', L[0]), null);
});

test('v1.0.19: order flow record me + CSV + साथ/उल्टा', () => {
  const L = [], f = {dir: 'BUY', type: 'MARKET', entry: 100, sl: 99, tp1: 101, tp2: 102, q: 'ok', p5: {dir: 'BUY', conf: 80, even: false, of: {side: 'BUY', buy: 72}}};
  const r = addEntry(L, {fin: f, sym: 'XAU/USD', name: 'XAUUSD', d: 2, tf: '15min', now: 1e12, id: 1e12});
  assert.equal(r.entry.ofl, 'BUY'); assert.equal(r.entry.ofb, 72);
  assert.ok(toCSV(L).includes('Order flow')); assert.ok(toCSV(L).includes('खरीदार 72%'));
  L[0].r1 = 1; const st = ledgerStats(L); assert.equal(st.byOF[0].k, 'साथ');
  assert.equal(verify(L).ok, true);
});

test('v1.0.20: record me andaaza + asli (Binance) alag', () => {
  const L = [], of = {side: 'BUY', buy: 68, src: 'binance', est: 'SELL', estBuy: 35, real: 'BUY', realBuy: 68};
  const f = {dir: 'BUY', type: 'MARKET', entry: 100, sl: 99, tp1: 101, tp2: 102, q: 'ok', p5: {dir: 'BUY', conf: 80, even: false, of}};
  const e = addEntry(L, {fin: f, sym: 'XAU/USD', name: 'XAUUSD', d: 2, tf: '15min', now: 2e12, id: 2e12}).entry;
  assert.equal(e.ofs, 'binance'); assert.equal(e.ofe, 'SELL'); assert.equal(e.ofeb, 35); assert.equal(e.ofr, 'BUY'); assert.equal(e.ofrb, 68);
  e.r1 = 1; const st = ledgerStats(L);
  assert.equal(st.byOF[0].k, 'उल्टा'); assert.equal(st.byOFR[0].k, 'साथ');
  const csv = toCSV(L); assert.ok(csv.includes('OF असली (Binance)')); assert.ok(csv.includes('BUY (खरीदार 68%)')); assert.ok(csv.includes('SELL (खरीदार 35%)'));
  // Binance na mila: ofr khaali, andaaza wahi
  const L2 = [], f2 = {...f, p5: {dir: 'BUY', conf: 80, even: false, of: {side: 'BUY', buy: 66, src: 'est', est: 'BUY', estBuy: 66, real: '', realBuy: null}}};
  const e2 = addEntry(L2, {fin: f2, sym: 'XAU/USD', name: 'XAUUSD', d: 2, tf: '15min', now: 2e12, id: 2e12}).entry;
  assert.equal(e2.ofs, 'est'); assert.equal(e2.ofr, ''); assert.equal(e2.ofe, 'BUY');
  assert.equal(verify(L).ok, true);
});
