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

/* v1.1.8 एक page: फ़ैसला + सिर्फ़ बड़ा MT5, 6 agent box (3 की line) + 4 रोक-जाँच, scan chip */
import {decisionHtml, gridHtml} from '../src/councilui.js';
import {scanChips} from '../src/screenerui.js';
test('decisionHtml: ▼ SELL, गिनती, सिर्फ़ एक बड़ा MT5 बटन (मैंने लिया / छोड़ा नहीं)', () => {
  const h = decisionHtml(mk('SELL', 'ok', photo), f, {mt5: 'MT5 पर भेजो'});
  assert.match(h, /▼ SELL/); assert.match(h, /SELL 5/); assert.match(h, /BUY 1/); assert.match(h, /राय नहीं 0/);
  assert.equal(cnt(h, /id="p5Mt5"/g), 1); assert.match(h, /mt5big/); assert.ok(!/मैंने लिया|छोड़ा|dTook|dSkip/.test(h)); assert.match(h, /id="brLeft"/);
  assert.match(decisionHtml(mk('WAIT', null, {}, {big: 'बाज़ार बंद'}), f), /id="p5Mt5" type="button" style="display:none"/);
});
test('gridHtml: 6 वोट वाले box, फ़ैसले वाले 5 चमकें, 4 रोक-जाँच', () => {
  const h = gridHtml(mk('SELL', 'ok', photo));
  assert.equal(cnt(h, /class="ag /g), 6); assert.equal(cnt(h, /class="ag sell cwith"/g), 5); assert.equal(cnt(h, /class="ag buy"/g), 1); assert.equal(cnt(h, /class="cbg /g), 4);
});
test('scanChips: STRONG BULLISH हरे, STRONG BEARISH लाल, चुना pair ✓, WAIT गिनती', () => {
  const R = {at: 1, rows: [{sym: 'EUR/USD', st: 'BULL'}, {sym: 'BTC/USD', st: 'BEAR'}, {sym: 'USOIL', st: 'BEAR'}, {sym: 'GBP/USD', st: 'WAIT'}]};
  const h = scanChips(R, 'BTC/USD');
  assert.match(h, /▲ STRONG BULLISH/); assert.match(h, /▼ STRONG BEARISH/); assert.equal(cnt(h, /class="sch bull/g), 1); assert.equal(cnt(h, /class="sch bear/g), 2);
  assert.match(h, /class="sch bear on" data-sp="BTC\/USD">BTCUSD ✓/); assert.match(h, /WAIT 1/); assert.equal(scanChips(null, 'X'), '');
});

/* v1.1.9: TONE उसी line में, MT5 पट्टी Rose Gold, laptop पर chart और Chief box एक ही line (row 4) से */
import {readFileSync as rf2} from 'node:fs';
test('v1.1.9: 4 बटन की line, Rose Gold MT5, laptop chart + Chief box एक line', () => {
  const H = rf2(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(H, /<div class="anbtns">.*id="goBtn".*id="scanBtn".*id="autoBtn".*id="toneTop"[^>]*data-tone="1"/);
  assert.match(H, /\.mt5big[^{]*\{[^}]*#e8a093/);
  assert.match(H, /body\.desk #s-an>#tvBox\{grid-column:1;grid-row:4/); assert.match(H, /body\.desk #s-an>#deskChief\{grid-column:2;grid-row:4/);
  assert.ok(!/studyRow/.test(H));
});

/* v1.1.10: नीचे के 5 tab पूरी चौड़ाई, Rec में 30 से कम order की गिनती, news में दिन */
test('v1.1.10: nav बराबर हिस्से (v1.1.14: 6, v1.1.20: 7), Rec 7/30 (grey), 30+ पर गिनती नहीं, news में दिन', () => {
  const H = rf2(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(H, /nav\{[^}]*grid-template-columns:repeat\(7,1fr\)/); assert.equal(cnt(H.split('<nav id="nav">')[1].split('</nav>')[0], /<button/g), 7);
  const g = x => { const a = mk('SELL', 'ok', photo); a.agents = a.agents.map(z => z.k === 'rec' ? Object.assign(z, {vt: '86%', ...x}) : z); return gridHtml(a) };
  const h7 = g({n: 7, win: 6}); assert.match(h7, /class="cbg off" data-k="rec"/); assert.match(h7, /86% · 7\/30/);
  const h40 = g({n: 40, win: 30}); assert.match(h40, /class="cbg ok" data-k="rec"/); assert.ok(!/\/30/.test(h40));
  const A = rf2(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(A, /अगली बड़ी news: \$\{L\.next\.title\} \(\$\{L\.next\.cur\}\) \$\{dhm\(L\.next\.t\)\}/); assert.match(A, /'कल '/);
});
