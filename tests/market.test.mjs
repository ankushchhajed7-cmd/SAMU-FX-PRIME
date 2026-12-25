import test from 'node:test';
import assert from 'node:assert/strict';
import {marketState} from '../src/market.js';
import {parseKeys, keysLink} from '../src/keyslink.js';
import {council} from '../src/council.js';
import {councilSvg} from '../src/councilui.js';

const T = s => Date.parse(s);
test('Christmas 25 Dec (IST subah) = बाज़ार बंद, छुट्टी', () => {
  const m = marketState(T('2026-12-25T05:30:00Z'), 'XAU/USD');
  assert.equal(m.closed, true); assert.equal(m.kind, 'holiday'); assert.match(m.why, /Christmas/); assert.match(m.why, /सोमवार/);   /* 25 Dec 2026 Friday */
});
test('शनिवार / रविवार दिन = बंद, सोमवार सुबह खुला', () => {
  assert.equal(marketState(T('2026-12-26T10:00:00Z'), 'EUR/USD').kind, 'weekend');
  assert.equal(marketState(T('2026-12-27T15:00:00Z'), 'EUR/USD').kind, 'weekend');
  assert.equal(marketState(T('2026-12-28T05:00:00Z'), 'EUR/USD').closed, false);
});
test('Friday NY 17:00 के बाद बंद, Sunday NY 17:00 के बाद खुला (DST अपने आप)', () => {
  assert.equal(marketState(T('2026-12-18T21:59:00Z'), 'EUR/USD').closed, false);   /* EST: 16:59 NY */
  assert.equal(marketState(T('2026-12-18T22:01:00Z'), 'EUR/USD').closed, true);
  assert.equal(marketState(T('2026-12-20T22:05:00Z'), 'EUR/USD').closed, false);
  assert.equal(marketState(T('2026-07-17T21:05:00Z'), 'EUR/USD').closed, true);    /* EDT: 17:05 NY */
});
test('gold / oil का रोज़ का 1 घंटे break, EURUSD नहीं', () => {
  const t = T('2026-12-28T22:30:00Z');
  assert.equal(marketState(t, 'USOIL').kind, 'break'); assert.equal(marketState(t, 'EUR/USD').closed, false);
  assert.equal(marketState(t, 'XAU/USD', t - 6 * 60e3).closed, false, 'taaza candle = broker khula');
});
test('पुरानी candle = data रुका; ताज़ा candle छुट्टी पर भी खुला', () => {
  const now = T('2026-12-28T10:00:00Z');
  const m = marketState(now, 'EUR/USD', now - 3 * 3600e3);
  assert.equal(m.kind, 'stale'); assert.match(m.why, /3 घंटे/);
  assert.equal(marketState(T('2026-12-25T15:00:00Z'), 'EUR/USD', T('2026-12-25T14:55:00Z') - 300e3).closed, false);
});
test('data नहीं + बाज़ार बंद: Council WAIT, 10 agent "—", गोले में 🔒 बाज़ार बंद', () => {
  const now = T('2026-12-25T05:30:00Z');
  const B = council({sym: 'XAU/USD', now, d: 2, per: 1, news: {ok: false, why: 'x'}, mkt: marketState(now, 'XAU/USD'), nodata: 'इस browser में keys नहीं'});
  assert.equal(B.final, 'WAIT'); assert.equal(B.closed, true); assert.equal(B.agents.length, 10);
  assert.ok(B.agents.filter(a => a.vote).every(a => a.v === '—'));
  assert.match(B.why[0], /बाज़ार बंद/); assert.ok(B.why.some(w => /Data नहीं/.test(w)));
  const svg = councilSvg(B, v => String(v), 400);
  assert.equal((svg.match(/class="cnode"/g) || []).length, 10); assert.match(svg, /🔒 बाज़ार बंद/); assert.match(svg, /Christmas/);
});
test('data नहीं, बाज़ार खुला: गोले में 🔒 Data नहीं', () => {
  const now = T('2026-12-28T10:00:00Z');
  const B = council({sym: 'EUR/USD', now, d: 5, per: 10, news: {}, mkt: marketState(now, 'EUR/USD'), nodata: 'keys नहीं'});
  assert.equal(B.final, 'WAIT'); assert.equal(B.closed, false); assert.equal(B.big, 'Data नहीं');
  assert.match(councilSvg(B, v => String(v), 640), /Data नहीं/);
});
test('📋 Laptop link: phone की keys → link → laptop पर वही keys', () => {
  const k = {fbAuth: 'AUTH123', tdKey: 'TD-key/+=', gKey: '', fbUrl: 'https://x.firebaseio.com', from: {fbUrl: 'default'}};
  const u = keysLink(k, 'https://a.github.io/SAMU-FX-PRIME/');
  assert.match(u, /^https:\/\/a\.github\.io\/SAMU-FX-PRIME\/\?desk=1#keys=SAI1:[A-Za-z0-9_=-]+$/);
  assert.deepEqual(parseKeys(u), {fbAuth: 'AUTH123', tdKey: 'TD-key/+='});
  assert.throws(() => keysLink({from: {}}, 'x'), /key नहीं/);
});
