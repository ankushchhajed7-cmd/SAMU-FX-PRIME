/* v1.1.13: 5 ग्रुप वोट (user 29 Dec: "जो एक ही भाव मापते ... उनका एक ग्रुप बना के ... एक ही एजेंट" + "हाँ, बनाओ" + "लैपटॉप वर्जन में पेंडिंग रखना")
   Niyam Lab v0.9.87 (research/council-agents/groups.py) jaisa. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {council, GROUPS, GRP_STRONG, groupVotes, extraSubs} from '../src/council.js';
import {pressure5} from '../src/pressure.js';
import {groupGridHtml, decisionHtml} from '../src/councilui.js';

const F = JSON.parse(readFileSync(new URL('./fixtures-oil.json', import.meta.url)));
const b1 = F.bars.map(r => ({t: r[0], o: r[1], h: r[2], l: r[3], c: r[4]}));
const agg = (bars, ms) => { const m = new Map(); for(const b of bars){ const k = Math.floor(b.t / ms) * ms, x = m.get(k); if(!x) m.set(k, {t: k, o: b.o, h: b.h, l: b.l, c: b.c}); else { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c } } return [...m.values()] };
const b5 = agg(b1, 300e3), b15 = agg(b1, 900e3), b1h = agg(b1, 3600e3);
const now = Math.floor((b1[b1.length - 1].t + 60e3) / 300e3) * 300e3 + 150e3;
const bars1 = b1.filter(b => b.t + 60e3 <= now), live = bars1[bars1.length - 1].c;
const p5 = pressure5({b1: bars1, b5, live, now, sym: 'USOIL'});
const base = {p5, b1: bars1, b5, b15, b1h, live, sym: 'USOIL', now, d: 3, per: 10, sp: {v: 0.014, src: 'live'}, spDef: 0.04, news: {ok: true}, src: {feed: 'mt5', at: now}};
const A = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, {v, t: k}]));
const X = o => Object.fromEntries(['e5200', 'e1h200', 'e4h50', 'pdhl', 'chase'].map(k => [k, {v: o[k] || 0, t: k}]));

test('5 ग्रुप, सही sub-agent', () => {
  assert.equal(GROUPS.length, 5); assert.equal(GRP_STRONG, 3);
  assert.deepEqual(GROUPS.map(g => g.subs), [['pa', 'of', 'vol'], ['trend', 'mom', 'e5200'], ['e1h200', 'e4h50'], ['sm', 'pdhl'], ['chase']]);
});
test('ग्रुप का वोट: 3 में 2 एक तरफ़ और कोई उल्टा नहीं; बड़ा timeframe दोनों साथ; Level कोई एक', () => {
  const g = groupVotes(A({pa: 'BUY', of: 'BUY', vol: '—', trend: 'BUY', mom: 'SELL', sm: '—'}), X({e5200: 1, e1h200: 1, e4h50: 0, pdhl: -1, chase: -1}));
  assert.deepEqual(g.map(x => x.v), ['BUY', '—', '—', 'SELL', 'SELL']);
  const h = groupVotes(A({pa: 'SELL', of: 'SELL', vol: 'SELL', trend: 'SELL', mom: 'SELL', sm: 'SELL'}), X({e5200: -1, e1h200: -1, e4h50: -1, pdhl: 0, chase: 0}));
  assert.deepEqual(h.map(x => x.v), ['SELL', 'SELL', 'SELL', 'SELL', '—']);
});
test('पीछा रोक: 1 घंटे में 2 ATR+ ऊपर चढ़ा = BUY का पीछा नहीं (SELL वोट)', () => {
  const c1 = Array.from({length: 60}, (_, i) => ({t: i * 60e3, o: 100 + i * 0.05, h: 100 + i * 0.05 + 0.02, l: 100 + i * 0.05 - 0.02, c: 100 + i * 0.05 + 0.01}));
  const c5 = Array.from({length: 30}, (_, i) => ({t: i * 300e3, o: 100, h: 100.1, l: 99.9, c: 100 + (i % 2) * 0.05}));
  const x = extraSubs({c5, c1, c1h: [], px: 103, A5: 1, now: 60 * 60e3});
  assert.equal(x.chase.v, -1); assert.ok(x.chase.m60 >= 2);
  assert.equal(extraSubs({c5, c1: c1.map(b => ({...b})), c1h: [], px: 100.2, A5: 1, now: 60 * 60e3}).chase.v, -1, 'Bollinger के बाहर भी');
});
test('council grp: पक्का सिर्फ़ 3+ ग्रुप साथ और कोई उल्टा नहीं; laptop (grp नहीं) पुराना 6 वोट', () => {
  const G = council({...base, grp: true}), O = council(base);
  assert.equal(G.mode, 'group'); assert.equal(O.mode, 'six'); assert.equal(G.groups.length, 5);
  const agree = G.groups.filter(g => g.v === G.final).length, opp = G.groups.filter(g => g.v !== '—' && g.v !== G.final).length;
  assert.equal(G.team, agree); assert.equal(G.against, opp);
  if(G.q === 'ok') assert.ok(agree >= 3 && opp === 0); else assert.notEqual(G.type, 'MARKET');
  assert.ok(O.team <= 6);
  assert.equal(G.votes.buy + G.votes.sell, agree + opp);
});
test('phone UI: 5 ग्रुप box, sub-agent ▲ ▼, गिनती 5 में से', () => {
  const G = council({...base, grp: true});
  const h = groupGridHtml(G); assert.equal((h.match(/class="ag grp /g) || []).length, 5); assert.match(h, /5 ग्रुप/); assert.match(h, /Price Action/); assert.match(h, /पीछा/);
  assert.equal((h.match(/class="cbg /g) || []).length, 4);
  const d = decisionHtml(G, v => (+v).toFixed(3)); const m = d.match(/SELL (\d)<\/span><span>राय नहीं (\d)<\/span><span class="pos">BUY (\d)/);
  assert.ok(m); assert.equal(+m[1] + +m[2] + +m[3], 5);
});
