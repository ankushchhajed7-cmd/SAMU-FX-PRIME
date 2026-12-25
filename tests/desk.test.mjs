/* v1.1.2: laptop Design A (Command Center) — Chief box, 10 agent card, neeche 3 box */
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
import {chiefHtml, cardsHtml, footHtml, mini} from '../src/deskui.js';
import {marketState} from '../src/market.js';
const f = v => (+v).toFixed(3);

test('Chief box: ANALYSIS se pehle bhi bana (— aur ANALYSIS दबाएँ), koi MT5 button nahi dikhta', () => {
  const h = chiefHtml(null, f);
  assert.match(h, /CHIEF AI/); assert.match(h, /ANALYSIS दबाएँ/); assert.match(h, /id="brAuto"/);
  assert.match(h, /class="dbtns" style="display:none"/);
});
test('Chief box BUY/SELL: बड़ा फ़ैसला, type + भाव, score, 6 agent icon, MT5 / मैंने लिया / छोड़ा', () => {
  const B = council(base), h = chiefHtml(B, f, {mt5: 'MT5 पर भेजो'});
  assert.match(h, new RegExp(`<div class="dbig">${B.final}</div>`));
  assert.ok(h.includes(f(B.levels.entry)));
  assert.equal((h.match(/class="dvt"/g) || []).length, 6);
  ['id="p5Mt5"', 'id="dTook"', 'id="dSkip"', 'id="brLeft"', 'मैंने लिया', 'छोड़ा', 'AI SCORE'].forEach(x => assert.ok(h.includes(x), x));
});
test('Chief box बाज़ार बंद: 🔒 बाज़ार बंद + छुट्टी का नाम, order button छुपे', () => {
  const now = Date.parse('2026-12-25T05:30:00Z');
  const B = council({sym: 'XAU/USD', now, d: 2, per: 1, news: {}, mkt: marketState(now, 'XAU/USD'), nodata: 'keys नहीं'}), h = chiefHtml(B, f);
  assert.match(h, /🔒 बाज़ार बंद/); assert.match(h, /Christmas/); assert.match(h, /class="dbtns" style="display:none"/);
});
test('10 agent card, हर card में नाम, vote, अपनी line, भरोसा patti, source', () => {
  const B = council(base), h = cardsHtml(B, f);
  assert.equal((h.match(/class="dag"/g) || []).length, 10);
  B.agents.forEach(a => { assert.ok(h.includes(a.name), a.name); assert.ok(h.includes(`AGENT ${a.no}`)) });
  assert.equal((h.match(/class="dconf"/g) || []).length, 10);
});
test('हर agent का mini chart सिर्फ़ असली field से; data न हो तो "अभी data नहीं"', () => {
  const B = council(base);
  for(const a of B.agents) assert.equal(typeof mini(a, f, B), 'string');
  const g = k => B.agents.find(a => a.k === k);
  assert.match(mini(g('trend'), f, B), /5m/); assert.match(mini(g('mom'), f, B), /RSI 14/);
  assert.match(mini(g('sm'), f, B), /आज high/); assert.match(mini(g('vol'), f, B), /<rect/);
  const E = council({sym: 'EUR/USD', now: base.now, d: 5, per: 10, news: {}, nodata: 'x'});
  assert.match(mini(E.agents.find(a => a.k === 'mom'), f, E), /अभी data नहीं/);
});
test('नीचे 3 box: क्यों BUY/SELL (कब गलत), Levels, आज का सच', () => {
  const B = council(base), h = footHtml(B, f, {n: 9, win: 6, lock: 2, rest: 1});
  assert.ok(h.includes('क्यों ' + B.final)); assert.match(h, /कब गलत/); assert.match(h, /LEVELS/); assert.match(h, /आज का सच/);
  assert.match(h, />9</); assert.match(h, />6</);
});
