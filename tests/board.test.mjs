/* v1.1.6 (user 27 Dec: "Preview B") — दो तरफ़ का बोर्ड: फ़ैसला, गिनती, SELL बाएँ / BUY दाएँ, राय नहीं, रोक-जाँच */
import test from 'node:test';
import assert from 'node:assert/strict';
import {boardHtml} from '../src/councilui.js';
import {COUNCIL} from '../src/council.js';
const f = v => (+v).toFixed(2);
const mk = (final, q, votes, x = {}) => ({final, q, type: 'STOP', score: 39, levels: {entry: 49774.03}, why: [], at: 0, ...x,
  agents: COUNCIL.map(a => Object.assign({}, a, {v: votes[a.k] || '—', vt: votes[a.k] || '—', conf: votes[a.k] ? 60 : 0, vote: a.role === 'vote'}))});
const photo = {trend: 'BUY', pa: 'SELL', mom: 'SELL', of: 'SELL', sm: 'SELL', vol: 'SELL', news: 'OK', risk: 'OK', reg: 'CTX', rec: 'INFO'};
const cnt = (h, re) => (h.match(re) || []).length;
const colOf = (h, cls) => h.split(`class="cbcol ${cls}"`)[1].split('class="cbcol')[0].split('class="cbnone"')[0];

test('photo वाला SELL 5/6: पट्टी, 5 बनाम 1, SELL बाएँ 5 और BUY दाएँ 1, राय नहीं 0', () => {
  const h = boardHtml(mk('SELL', 'ok', photo), f);
  assert.match(h, /class="cbv sell"/); assert.match(h, /▼ SELL/); assert.match(h, /STOP · 49774\.03/); assert.match(h, /✓ पक्का · Score 39/);
  assert.match(h, /<b class="neg">5<\/b>/); assert.match(h, /<b class="pos">1<\/b>/);
  assert.equal(cnt(h, /<i class="s"><\/i>/g), 5); assert.equal(cnt(h, /<i class="b"><\/i>/g), 1); assert.equal(cnt(h, /<i class="n"><\/i>/g), 0);
  assert.ok(h.indexOf('cbcol sell') < h.indexOf('cbcol buy'), 'SELL बाएँ');
  assert.equal(cnt(colOf(h, 'sell'), /class="cbr/g), 5); assert.equal(cnt(colOf(h, 'buy'), /class="cbr/g), 1);
  assert.ok(colOf(h, 'buy').includes('Trend Navigator'));
  assert.match(h, /राय नहीं · 0/); assert.match(h, /सब 6 ने राय दी/);
  assert.equal(cnt(h, /class="cbg /g), 4);
});
test('फ़ैसले वाले agent blink: SELL पर 5 (SELL वाले), BUY वाला नहीं', () => {
  const h = boardHtml(mk('SELL', 'ok', photo), f);
  assert.equal(cnt(h, /class="cbr cwith"/g), 5); assert.ok(!/cwith[^>]*data-k="trend"/.test(h));
});
test('कमज़ोर BUY, कुछ की राय नहीं: गिनती सही, बीच में धूसर, राय नहीं में नाम', () => {
  const h = boardHtml(mk('BUY', 'weak', {trend: 'BUY', mom: 'BUY', of: 'SELL'}), f);
  assert.match(h, /class="cbv buy"/); assert.match(h, /▲ BUY/); assert.match(h, /⚠ कमज़ोर/);
  assert.equal(cnt(h, /<i class="n"><\/i>/g), 3); assert.match(h, /राय नहीं · 3/); assert.match(h, /6 वोट · 3 बाकी/);
  assert.match(h, /Price Action, Smart Money, Volume Scout/);
  assert.equal(cnt(h, /class="cbr cwith"/g), 2);
});
test('laptop (band:false): पट्टी नहीं, बाकी बोर्ड; रुकें / बाज़ार बंद पर कोई blink नहीं, "कोई नहीं"', () => {
  assert.ok(!/class="cbv/.test(boardHtml(mk('SELL', 'ok', photo), f, {band: false})));
  const W = boardHtml(mk('WAIT', null, {}, {big: 'बाज़ार बंद', why: ['Christmas']}), f);
  assert.match(W, /🔒 बाज़ार बंद/); assert.ok(!/cwith/.test(W)); assert.equal(cnt(W, /कोई नहीं/g), 2);
});

/* v1.1.7: रोक-जाँच के रंग */
import {gateTone} from '../src/councilui.js';
test('रोक-जाँच रंग: सिर्फ़ ठीक वाला हरा, बाकी पहले जैसा grey (लाल / पीला नहीं)', () => {
  assert.equal(gateTone({k: 'news', v: 'OK'}), 'ok'); assert.equal(gateTone({k: 'news', v: 'STOP'}), 'off'); assert.equal(gateTone({k: 'news', v: 'WARN'}), 'off');
  assert.equal(gateTone({k: 'risk', v: 'OK'}), 'ok'); assert.equal(gateTone({k: 'risk', v: 'WARN'}), 'off');
  assert.equal(gateTone({k: 'reg', v: 'CTX', vt: 'RANGE'}), 'off');
  assert.equal(gateTone({k: 'rec', n: 5, win: 5}), 'off'); assert.equal(gateTone({k: 'rec', n: 40, win: 24}), 'ok'); assert.equal(gateTone({k: 'rec', n: 40, win: 12}), 'off');
  const h = boardHtml(mk('SELL', 'ok', photo), f);
  assert.match(h, /class="cbg ok" data-k="news"/); assert.match(h, /class="cbg ok" data-k="risk"/); assert.match(h, /class="cbg off" data-k="reg"/); assert.match(h, /class="cbg off" data-k="rec"/);
});
