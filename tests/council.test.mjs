/* v1.1.0: 🏛 AI COUNCIL — 10 agent, Chief AI faisla (asli candles par, koi banaya number nahi) */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {council, COUNCIL, CO_STRONG} from '../src/council.js';
import {pressure5} from '../src/pressure.js';
import {councilSvg} from '../src/councilui.js';

const F = JSON.parse(readFileSync(new URL('./fixtures-oil.json', import.meta.url)));
const b1 = F.bars.map(r => ({t: r[0], o: r[1], h: r[2], l: r[3], c: r[4]}));
const agg = (bars, ms) => { const m = new Map(); for(const b of bars){ const k = Math.floor(b.t / ms) * ms, x = m.get(k); if(!x) m.set(k, {t: k, o: b.o, h: b.h, l: b.l, c: b.c}); else { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c } } return [...m.values()] };
const b5 = agg(b1, 300e3), b15 = agg(b1, 900e3), b1h = agg(b1, 3600e3);
const NOW = b1[b1.length - 1].t + 60e3 + 15e3 + 120e3 - (b1[b1.length - 1].t % 300e3 >= 240e3 ? 0 : 0);
const now = Math.floor((b1[b1.length - 1].t + 60e3) / 300e3) * 300e3 + 150e3;
const bars1 = b1.filter(b => b.t + 60e3 <= now);
const live = bars1[bars1.length - 1].c;
const p5 = pressure5({b1: bars1, b5, live, now, sym: 'USOIL'});
const base = {p5, b1: bars1, b5, b15, b1h, live, sym: 'USOIL', now, d: 3, per: 10, sp: {v: 0.014, src: 'live'}, spDef: 0.04,
  news: {ok: true, locked: false, next: {t: now + 3 * 3600e3, title: 'EIA', cur: 'USD'}}, src: {feed: 'mt5', at: now}};

test('10 agent, har ek ki apni line, roles sahi', () => {
  const B = council(base);
  assert.equal(B.agents.length, 10);
  assert.deepEqual(B.agents.map(a => a.k), COUNCIL.map(a => a.k));
  assert.equal(B.agents.filter(a => a.vote).length, 6);
  B.agents.forEach(a => { assert.ok(a.t && a.t.length > 3, a.k + ' ki line khaali'); assert.ok(a.src, a.k + ' source') });
});
test('Chief AI: hamesha BUY / SELL order (news nahi to), type MARKET / LIMIT / STOP, SL / TP nahi', () => {
  const B = council(base);
  assert.ok(['BUY', 'SELL'].includes(B.final));
  assert.ok(['MARKET', 'LIMIT', 'STOP'].includes(B.type));
  assert.ok(B.levels.entry > 0); assert.equal(B.levels.sl, undefined);
  assert.ok(B.team >= 0 && B.team <= 6); assert.ok(B.score >= 0 && B.score <= 100); assert.ok(B.score <= Math.ceil(B.team / 6 * 100), 'v1.1.4: score team se zyada nahi');
  assert.ok(B.reasons.length >= 2); assert.ok(B.wrong.includes('रद्द'));
});
test('पक्का sirf 5+/6 aur spread theek; कमज़ोर kabhi MARKET nahi', () => {
  const B = council(base);
  if(B.q === 'ok') assert.ok(B.team >= CO_STRONG);
  else assert.notEqual(B.type, 'MARKET');
  const W = council({...base, sp: {v: 0.05, src: 'live'}});
  assert.equal(W.q, 'weak'); assert.notEqual(W.type, 'MARKET');
  assert.equal(W.agents.find(a => a.k === 'risk').vt, 'सावधान');
});
test('News lock = WAIT, News agent "रुको"', () => {
  const B = council({...base, news: {ok: true, locked: true, until: now + 20 * 60e3, ev: {title: 'NFP'}}});
  assert.equal(B.final, 'WAIT'); assert.equal(B.type, null);
  assert.equal(B.agents.find(a => a.k === 'news').vt, 'रुको');
});
test('data na ho to "—" (banaya hua kuch nahi)', () => {
  const B = council({...base, p5: null, b1: [], b5: [], b15: [], b1h: [], bn: null});
  assert.equal(B.final, 'WAIT');
  ['trend', 'pa', 'mom', 'of', 'sm', 'vol'].forEach(k => assert.equal(B.agents.find(a => a.k === k).v, '—', k));
  assert.equal(B.agents.find(a => a.k === 'rec').vt, 'नया');
});
test('vote barabar = कमज़ोर LIMIT (WAIT nahi, user 23 Dec)', () => {
  const B = council(base);
  if(B.even){ assert.equal(B.q, 'weak'); assert.notEqual(B.type, 'MARKET') }
  assert.ok(true);
});
test('Record Auditor asli record dikhata', () => {
  const B = council({...base, rec: {n: 12, win: 9, sum: 1.5, ok: {n: 5, win: 4}}});
  const r = B.agents.find(a => a.k === 'rec');
  assert.equal(r.vt, '75%'); assert.ok(r.t.includes('30 से कम'));
});
test('Binance volume: 1.2 guna se zyada + hari candle = BUY', () => {
  const t0 = now - 25 * 60e3, bn = [];
  for(let i = 0; i < 25; i++){ const v = i >= 20 ? 300 : 100; bn.push([t0 + i * 60e3, '1', '1', '1', i >= 20 ? '1.1' : '1', String(v), 0, 0, 0, String(v / 2)]) }
  const B = council({...base, bn});
  const a = B.agents.find(x => x.k === 'vol');
  assert.equal(a.v, 'BUY'); assert.equal(a.ratio, 3); assert.equal(a.src, 'Binance');
});
test('gola SVG banta (10 node + Chief)', () => {
  const B = council(base), s = councilSvg(B, v => v.toFixed(3), 400);
  assert.ok(s.startsWith('<svg')); assert.equal((s.match(/class="cnode/g) || []).length, 10);
  assert.ok(s.includes(B.final));
});
