/* v1.1.4 (user 27 Dec): jo agent Chief AI ke faisle ki taraf hai, uska icon lagaataar blink — phone gola + laptop Chief box + 10 card */
import test from 'node:test';
import assert from 'node:assert/strict';
import {councilSvg} from '../src/councilui.js';
import {chiefHtml, cardsHtml} from '../src/deskui.js';
import {COUNCIL} from '../src/council.js';

const f = v => (+v).toFixed(2);
const mk = (final, q, votes) => ({final, q, type: 'STOP', ty: 'x', score: 40, levels: {entry: 1}, why: [], weak: ['w'], votes: {buy: 0, sell: 0}, team: 1, at: 0,
  agents: COUNCIL.map((a, i) => Object.assign({}, a, {v: votes[a.k] || '—', vt: votes[a.k] || '—', conf: votes[a.k] ? 70 : 0, vote: a.role === 'vote', t: 'line', src: 's', no: i + 1, hi: ''}),
  )});
const withK = svg => [...svg.matchAll(/class="cnode([^"]*)" data-k="(\w+)"/g)].filter(m => /cwith/.test(m[1])).map(m => m[2]);

test('कमज़ोर BUY में भी BUY वाले agent blink, SELL / बिना राय वाले नहीं', () => {
  const B = mk('BUY', 'weak', {trend: 'BUY', pa: 'BUY', mom: 'BUY', of: 'SELL'});
  const ks = COUNCIL.filter(a => ['trend', 'pa', 'mom'].includes(a.k)).map(a => a.k);
  assert.deepEqual(withK(councilSvg(B, f)).sort(), ks.sort());
  assert.equal((cardsHtml(B, f).match(/dav big dwith/g) || []).length, ks.length);
  assert.equal((chiefHtml(B, f).match(/class="dav dwith"/g) || []).length, ks.filter(k => COUNCIL.find(a => a.k === k).role === 'vote').length);
});
test('SELL फ़ैसले पर SELL वाले blink; रुकें पर कोई नहीं', () => {
  const B = mk('SELL', 'ok', {trend: 'SELL', of: 'SELL', mom: 'BUY'});
  assert.equal(withK(councilSvg(B, f)).length, 2);
  const W = mk('WAIT', null, {trend: 'BUY'});
  assert.equal(withK(councilSvg(W, f)).length, 0);
  assert.ok(!/dwith/.test(cardsHtml(W, f)) && !/dwith/.test(chiefHtml(W, f)));
});

/* user 27 Dec photo: badge (साफ़ / ठीक / BUY / RANGE) icon par chadh rahe the */
import {nodeLayout, CO_PAD} from '../src/councilui.js';
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
for(const S of [400, 640]) test(`gola ${S}px: कोई नाम / badge किसी icon या दूसरे label पर नहीं, सब viewBox के अंदर`, () => {
  const vt = ['साफ़', 'ठीक', 'BUY', 'BUY', 'BUY', 'बराबर', '—', '—', 'हल्का TREND', 'नया'];
  const L = nodeLayout(COUNCIL.map((a, i) => ({...a, vt: vt[i]})), S), pad = S * CO_PAD;
  const boxes = L.flatMap((p, i) => [['ring', i, p.box.ring], ['name', i, p.box.name], ['pill', i, p.box.pill]]);
  for(const [k1, i1, b1] of boxes){
    assert.ok(b1[0] >= 0 && b1[2] <= S && b1[1] >= -pad && b1[3] <= S + pad, `${COUNCIL[i1].name} ${k1} bahar`);
    for(const [k2, i2, b2] of boxes) if(!(i1 === i2 && k1 === k2)) assert.ok(!hit(b1, b2), `${COUNCIL[i1].name} ${k1} × ${COUNCIL[i2].name} ${k2}`);
  }
  const cr = S * .2 + 7;   /* beech ka sone ka gola */
  L.forEach(p => [p.box.name, p.box.pill].forEach(b => { const nx = Math.max(b[0], Math.min(S / 2, b[2])), ny = Math.max(b[1], Math.min(S / 2, b[3])); assert.ok(Math.hypot(nx - S / 2, ny - S / 2) > cr, p.a.name + ' beech ke gole par') }));
});

/* v1.1.4: AI SCORE sabhi 6 voter se (photo: 1 vote par 100, 3 vote par 100) + S6 label hata */
import {readFileSync as rf} from 'node:fs';
import {council} from '../src/council.js';
test('AI SCORE: 6 voter ke hisaab se, 0–100; S6 kahin nahi likha', () => {
  for(const S of ['src/deskui.js', 'src/app.js']) assert.ok(!/PERSONAL FX \(S6\)|PERSONAL FX Strategy 6/.test(rf(new URL('../' + S, import.meta.url), 'utf8')), S);
  const src = rf(new URL('../src/council.js', import.meta.url), 'utf8');
  assert.match(src, /voters\.length \* 100/);
  const B = council({sym: 'USOIL', now: Date.now(), d: 3, per: 10, news: {}, nodata: 'test'});
  assert.ok(B.score >= 0 && B.score <= 100);
});
