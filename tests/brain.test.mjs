import test from 'node:test';
import assert from 'node:assert/strict';
import {brain, spreadOf, volumeAgent, addBrain, feedBrain, brainStats, rsi, ema} from '../src/brain.js';

const T0 = Date.UTC(2026, 11, 22, 14, 0);   /* 14:00 UTC = NY samay */
/* path (1-min closes) se bars + 5m / 15m */
function mk(path, t0 = T0, wig = 0.004){
  const b1 = path.map((c, i) => { const o = i ? path[i - 1] : c; return {t: t0 + i * 60e3, o, h: Math.max(o, c) + wig, l: Math.min(o, c) - wig, c} });
  const agg = ms => { const m = new Map(); b1.forEach(b => { const g = Math.floor(b.t / ms) * ms, x = m.get(g); if(!x) m.set(g, {t: g, o: b.o, h: b.h, l: b.l, c: b.c}); else { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c } }); return [...m.values()] };
  return {b1, b5: agg(300e3), b15: agg(900e3), now: b1[b1.length - 1].t + 60e3 + 1000};
}
/* dheemi chadhai + chhoti lahar; aakhri hissa EMA20 ke paas */
function upPath(n = 1500, step = 0.004){ const p = []; let x = 60; for(let i = 0; i < n; i++){ x += step + 0.02 * Math.sin(i / 7) * 0.3; p.push(+x.toFixed(4)) } return p }
const base = {per: 10, d: 3, spDef: 0.03, sym: 'USOIL', sp: {v: 0.014, src: 'live'}, news: {ok: true, nextMin: 300}};

test('kam data = WAIT + wajah', () => {
  const {b1, b5, b15, now} = mk(upPath(50));
  const B = brain({...base, b1, b5, b15, live: b1.at(-1).c, now});
  assert.equal(B.final, 'WAIT'); assert.match(B.why[0], /data कम/); assert.equal(B.agents.length, 9);
});

test('saaf chadhai: Trend BUY, 9 agent, levels USOIL ($0.10 = $1)', () => {
  const {b1, b5, b15, now} = mk(upPath());
  const B = brain({...base, b1, b5, b15, live: b1.at(-1).c, now, of: {side: 'BUY', src: 'binance'}});
  const a = Object.fromEntries(B.agents.map(x => [x.k, x]));
  assert.equal(a.trend.v, 'BUY');
  assert.deepEqual(B.agents.map(x => x.no), ['01', '02', '03', '04', '05', '06', '07', '08', '09']);
  if(B.final !== 'WAIT'){
    const s = B.final === 'BUY' ? 1 : -1, L = B.levels;
    assert.ok(Math.abs((L.lockAt - L.entry) * s - 0.035) < 1e-6);
    assert.ok(Math.abs((L.lock - L.entry) * s - 0.025) < 1e-6);
    assert.ok(Math.abs((L.entry - L.hedge) * s - 0.2) < 1e-6);
    assert.ok(['MARKET', 'LIMIT'].includes(B.type));
  }
  assert.equal(B.sess, undefined);   /* v1.0.36: samay ka label nahi */
});

test('3/3 nahi to kabhi trade nahi (strict)', () => {
  for(let k = 0; k < 30; k++){
    const p = []; let x = 70; for(let i = 0; i < 1400; i++){ x += Math.sin(i * (k + 3) / 50) * 0.01 + (Math.sin(i * 1.7 + k) * 0.006); p.push(+x.toFixed(4)) }
    const {b1, b5, b15, now} = mk(p);
    const B = brain({...base, b1, b5, b15, live: b1.at(-1).c, now});
    const v = ['trend', 'mom', 'smc'].map(q => B.agents.find(a => a.k === q).v);
    if(B.final !== 'WAIT') assert.ok(v.every(x => x === B.final), 'trade sirf 3/3 par: ' + v.join(','));
  }
});

import fs from 'node:fs';
const FX = JSON.parse(fs.readFileSync(new URL('./fixtures-oil.json', import.meta.url)));
const agg = (b1, ms) => { const m = new Map(); b1.forEach(b => { const g = Math.floor(b.t / ms) * ms, x = m.get(g); if(!x) m.set(g, {t: g, o: b.o, h: b.h, l: b.l, c: b.c}); else { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c } }); return [...m.values()] };
function real(){ const b1 = FX.bars.map(r => ({t: r[0], o: r[1], h: r[2], l: r[3], c: r[4]})); return {b1, b5: agg(b1, 300e3), b15: agg(b1, 900e3), now: b1.at(-1).t + 60001, live: b1.at(-1).c} }

test('asli US OIL data: JS faisla = Python backtest ka faisla (disha, LIMIT, bhaav)', () => {
  const r = real(), B = brain({...base, ...r, news: {ok: true, nextMin: 999}});
  assert.equal(B.final, FX.py[0] > 0 ? 'BUY' : 'SELL');
  assert.equal(B.type, FX.py[1] === 'L' ? 'LIMIT' : 'MARKET');
  assert.ok(Math.abs(B.levels.entry - FX.py[2]) < 0.001);
  assert.ok(B.levels.exp > r.now);
  assert.equal(B.sess, undefined);   /* v1.0.36: 02:05 UTC par bhi trade, samay ka hisaab nahi */
});

test('order flow ulta / spread zyada / news = WAIT, बराबर order flow nahi rokta', () => {
  const r = real(), dir = FX.py[0] > 0 ? 'BUY' : 'SELL', opp = dir === 'BUY' ? 'SELL' : 'BUY';
  const o1 = brain({...base, ...r, of: {side: opp, src: 'binance'}});
  assert.equal(o1.final, 'WAIT'); assert.ok(o1.why.some(w => /order flow/.test(w)));
  assert.equal(o1.agents.find(a => a.k === 'of').opp, true);
  const o2 = brain({...base, ...r, sp: {v: 0.05, src: 'live'}});
  assert.equal(o2.final, 'WAIT'); assert.ok(o2.why.some(w => /spread/.test(w)));
  const o3 = brain({...base, ...r, news: {ok: true, nextMin: 10}});
  assert.equal(o3.final, 'WAIT'); assert.equal(o3.waitMin, 25);
  const o4 = brain({...base, ...r, of: {side: 'EVEN', src: 'binance'}});
  assert.equal(o4.final, dir);
  const o5 = brain({...base, ...r, sp: {v: null, src: 'none'}});
  assert.ok(!o5.why.some(w => /spread/.test(w)), 'spread पता नहीं = spread वाली रोक नहीं');
  assert.match(o5.agents.find(a => a.k === 'exe').t, /spread पता नहीं/);
});

test('spreadOf: feed ka sp = ask − bid; points me aaye to chhota', () => {
  assert.equal(spreadOf(14, 0.03).v, 0.014);
  assert.equal(spreadOf(0.02, 0.03).v, 0.02);
  assert.ok(Math.abs(spreadOf(160, 0.25).v - 0.16) < 1e-9);
  assert.equal(spreadOf(0, 0.03).v, null);
  assert.equal(spreadOf(99999, 0.03).v, null);
  assert.equal(spreadOf(0.3, 0.04).v, 0.3, 'bada asli spread bhi dikhe (WAIT ke liye)');
});

test('RSI / EMA saaf', () => {
  const up = Array.from({length: 40}, (_, i) => i);
  assert.equal(rsi(up, 9).at(-1), 100);
  assert.ok(Math.abs(ema([1, 1, 1, 1], 3).at(-1) - 1) < 1e-12);
});

test('volumeAgent: zor + VWAP', () => {
  const now = T0 + 40 * 60e3;
  const rows = Array.from({length: 30}, (_, i) => [T0 + i * 60e3, 70 + i * 0.01, 70.02 + i * 0.01, 69.99 + i * 0.01, 70.01 + i * 0.01, i === 29 ? 50 : 10]);
  const v = volumeAgent(rows, now); assert.equal(v.v, 'BUY'); assert.ok(v.rel > 1.3);
  assert.equal(volumeAgent(null).v, '—');
});

test('record: MARKET trail, LOCK, LIMIT na bhara', () => {
  const L = [], per = 10;
  const B = (dir, type, entry, at) => ({final: dir, type, at, sym: 'USOIL', levels: {entry}, sp: {v: 0.014}, sess: 'best', agents: []});
  addBrain(L, B('BUY', 'MARKET', 70, T0), {per, d: 3});
  /* bhaav +0.06 tak (= +$0.53 spread ke baad), phir neeche -> stop +$0.25 / +$0.35… */
  const bars = []; let x = 70;
  [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.03, 0.0].forEach((d, i) => bars.push({t: T0 + i * 60e3, o: x, h: 70 + d + 0.001, l: 70 + d - 0.001, c: 70 + d}));
  feedBrain(L, 'USOIL', bars, T0 + 20 * 60e3);
  assert.equal(L[0].res, 'TRAIL'); assert.ok(L[0].usd >= 0.25 && L[0].usd <= 0.6, 'usd ' + L[0].usd);
  addBrain(L, B('SELL', 'MARKET', 70, T0 + 30 * 60e3), {per, d: 3});
  const b2 = [{t: T0 + 30 * 60e3, o: 70, h: 70.25, l: 69.99, c: 70.2}];
  feedBrain(L, 'USOIL', b2, T0 + 40 * 60e3);
  assert.equal(L[0].res, 'LOCK'); assert.equal(L[0].usd, -2);
  addBrain(L, B('BUY', 'LIMIT', 69.5, T0 + 50 * 60e3), {per, d: 3});
  const b3 = Array.from({length: 7}, (_, i) => ({t: T0 + (50 + i) * 60e3, o: 70, h: 70.01, l: 69.9, c: 70}));
  feedBrain(L, 'USOIL', b3, T0 + 58 * 60e3);
  assert.equal(L[0].res, 'NOFILL');
  const st = brainStats(L); assert.equal(st.n, 2); assert.equal(st.lock, 1); assert.equal(st.nofill, 1);
});

test('5 min ke andar usi pair par doosra record nahi', () => {
  const L = [], B = at => ({final: 'BUY', type: 'MARKET', at, sym: 'USOIL', levels: {entry: 70}, sp: {v: 0.014}, agents: []});
  assert.ok(addBrain(L, B(T0))); assert.equal(addBrain(L, B(T0 + 60e3)), null);
  assert.equal(addBrain(L, {final: 'WAIT', at: T0}), null);
});

test('v1.0.35: WAIT par kaun saath nahi (naam) + baaki jaanch hamesha; faisla wahi', () => {
  const r = real();
  const B = brain({...base, ...r, news: {ok: true, nextMin: 999}});
  assert.equal(B.gates.length, 4);
  assert.deepEqual(B.gates.map(g => g.k), ['sp', 'of', 'news', 'mkt']);
  assert.ok(B.gates.find(g => g.k === 'sp').ok);
  const W = brain({...base, ...r, sp: {v: 0.05, src: 'live'}, news: {ok: true, nextMin: 999}});
  assert.equal(W.final, 'WAIT'); assert.equal(W.gates.find(g => g.k === 'sp').ok, false);
  for(let k = 0; k < 20; k++){
    const p = []; let x = 70; for(let i = 0; i < 1400; i++){ x += Math.sin(i * (k + 3) / 50) * 0.01 + (Math.sin(i * 1.7 + k) * 0.006); p.push(+x.toFixed(4)) }
    const {b1, b5, b15, now} = mk(p), Q = brain({...base, b1, b5, b15, live: b1.at(-1).c, now});
    if(Q.final === 'WAIT' && /ही साथ/.test(Q.why[0]) && /के साथ नहीं/.test(Q.why[0])) assert.match(Q.why[0], /Trend|Momentum|Smart Money/);
  }
});

test('v1.0.37: Binance se itni 1-min candle maangte ki Volume agent chal sake (pehle limit=8, chahiye 12+)', () => {
  const src = fs.readFileSync(new URL('../src/data.js', import.meta.url), 'utf8'), lim = +/interval=1m&limit=(\d+)/.exec(src)[1];
  const now = T0 + lim * 60e3 - 20e3;   /* aakhri candle abhi chal rahi */
  const rows = Array.from({length: lim}, (_, i) => [T0 + i * 60e3, '60', '60.1', '59.9', i > lim - 4 ? '60.08' : '60', i === lim - 2 ? '50' : '10', 0, 0, 0, '5']);
  const V = volumeAgent(rows, now);
  assert.doesNotMatch(V.t, /candles कम/); assert.equal(V.v, 'BUY');
});

import {barsStale} from '../src/data.js';
test('v1.0.37: nayi 1-min candle band ho chuki ho to jama candles dobara laao', () => {
  const m = T0, str = [m - 120e3, m - 60e3].map(t => `${t / 1000},60,60,60,60`).join(';');   /* aakhri band candle: m−1 min se m tak */
  assert.equal(barsStale(str, '1min', m + 2e3, m + 15e3), false, 'agli candle abhi band nahi hui');
  assert.equal(barsStale(str, '1min', m + 58e3, m + 63e3), true, 'agli candle band, list purani');
  assert.equal(barsStale(str, '1min', m + 62e3, m + 63e3), false, 'abhi-abhi laaye, turant dobara nahi');
  assert.equal(barsStale(str, '1min', m, m + 3600e3), false, 'bazaar band / feed purana: bekaar fetch nahi');
  assert.equal(barsStale('', '1min', 0, m), false);
});
