/* v1.0.38: 🧠 AI BRAIN = purana 5m card (4/4 + 75%) + order hamesha (MARKET / LIMIT / STOP), SL / TP nahi */
import test from 'node:test';
import assert from 'node:assert/strict';
import {brain5, B5_CONF, AGENTS5} from '../src/brain5.js';
import {brainSvg5} from '../src/brainsvg.js';
import {addBrain, feedBrain, brainStats} from '../src/brain.js';

const NOW = Date.UTC(2026, 11, 23, 10, 2, 15), T0 = Math.floor(NOW / 300e3) * 300e3;
const parts = vs => [['cur', 0.35], ['m1', 0.30], ['l3', 0.15], ['ema', 0.20]].map(([k, w], i) => ({k, n: k, v: vs[i], w, t: k}));
const P = (o = {}) => ({dir: 'SELL', conf: 85, score: -0.7, m: 2, even: false, t0: T0, mvA: -0.5, atr: 0.05, px: 57.30,
  parts: parts([-0.8, -0.7, -0.5, -0.6]), of: {side: 'SELL', src: 'binance', why: ''}, rsi: {v: 40, zone: 'SELL', t: 'SELL की तरफ़'}, ...o});
const b1 = [0, 1, 2].map(i => ({t: NOW - 240e3 + i * 60e3, o: 57.31, h: 57.33, l: 57.29, c: 57.30}));
const run = (o = {}, x = {}) => brain5({p5: P(o), b1, sym: 'USOIL', now: NOW, live: 57.30, per: 10, d: 3, sp: {v: 0.014, src: 'live'}, ...x});

test('पक्का (4/4 + 75%) beech ki chaal = MARKET, abhi ke bhaav par, candle band hone tak', () => {
  const B = run();
  assert.equal(B.final, 'SELL'); assert.equal(B.type, 'MARKET'); assert.equal(B.q, 'ok'); assert.equal(B.n4, 4);
  assert.equal(B.levels.entry, 57.3); assert.equal(B.levels.exp, T0 + 300e3);
  assert.equal(B.agents.length, 6); assert.deepEqual(B.agents.map(a => a.k), AGENTS5.map(a => a[0]));
});
test('SL / TP nahi (user: PERSONAL FX Strategy 6 sambhaalta)', () => {
  const B = run();
  assert.equal(B.levels.sl, undefined); assert.equal(B.levels.tp, undefined);
});
test('पक्का: chaal pehle hi > 1 ATR = LIMIT 0.35 ATR peeche, 5 min', () => {
  const B = run({mvA: -1.4});
  assert.equal(B.type, 'LIMIT'); assert.equal(B.levels.entry, +(57.30 + 0.35 * 0.05).toFixed(3)); assert.equal(B.levels.exp, NOW + 5 * 60e3);
});
test('पक्का: chaal shuru nahi (< 0.25 ATR) = STOP pichhli 3 band 1-min ke low ke neeche', () => {
  const B = run({mvA: -0.1});
  assert.equal(B.type, 'STOP'); assert.ok(B.levels.entry < 57.29, 'SELL STOP low ke neeche'); assert.ok(B.levels.entry < 57.30);
});
test('कमज़ोर (3/4 ya 75% se kam): order fir bhi, par MARKET kabhi nahi', () => {
  for(const o of [{conf: 70}, {parts: parts([-0.8, -0.7, 0.4, -0.6])}, {even: true, conf: 54}, {conf: 60, mvA: -0.8}]){
    const B = run(o);
    assert.equal(B.final, 'SELL'); assert.equal(B.q, 'weak'); assert.notEqual(B.type, 'MARKET'); assert.ok(B.weak.length);
  }
  assert.ok(run({conf: B5_CONF}).q === 'ok', '75% = पक्का');
});
test('WAIT sirf news lock / 5m data nahi', () => {
  assert.equal(run({}, {news: {locked: true}}).final, 'WAIT');
  assert.equal(brain5({p5: null, sym: 'USOIL', now: NOW}).final, 'WAIT');
});
test('Order flow / RSI ulte = jaankari (blink), faisla nahi rokte', () => {
  const B = run({of: {side: 'BUY', src: 'binance'}, rsi: {v: 60, zone: 'BUY', t: ''}});
  assert.equal(B.type, 'MARKET'); assert.equal(B.q, 'ok');
  assert.ok(B.agents.find(a => a.k === 'of').opp); assert.ok(B.agents.find(a => a.k === 'rsi').opp);
});
test('gola: पक्का par dhadkan, कमज़ोर par nahi, WAIT shabd kabhi nahi', () => {
  const ok = brainSvg5(run(), v => (+v).toFixed(3)), wk = brainSvg5(run({conf: 60}), v => (+v).toFixed(3)), lk = brainSvg5(run({}, {news: {locked: true}}));
  assert.match(ok, /brpulse/); assert.doesNotMatch(wk, /brpulse/); assert.match(wk, /कमज़ोर/);
  for(const s of [ok, wk, lk]) assert.doesNotMatch(s, />WAIT</);
});
test('record: STOP todne par bharta, type + पक्का / कमज़ोर ke hisaab se ginti', () => {
  const L = [], B = run({mvA: -0.1});
  const e = addBrain(L, B, {name: 'USOIL', per: 10, d: 3});
  assert.equal(e.st, 'PENDING'); assert.equal(e.type, 'STOP'); assert.equal(e.q, 'ok');
  const t = NOW + 60e3, bars = [{t, o: 57.30, h: 57.31, l: 57.24, c: 57.25}, {t: t + 60e3, o: 57.25, h: 57.26, l: 57.18, c: 57.19}];
  feedBrain(L, 'USOIL', bars, t + 3 * 60e3);
  assert.equal(L[0].st === 'OPEN' || L[0].done, true);
  const st = brainStats(L.map(x => ({...x, done: true, res: 'TRAIL', usd: 0.3})));
  assert.deepEqual(st.by.map(g => g.k), ['STOP', 'पक्का']);
});
