import test from 'node:test';
import assert from 'node:assert/strict';
import {liveType, buildOrder, chosenAccts, orderKey, acctName} from '../src/mt5.js';

const fin = {dir: 'BUY', type: 'LIMIT', entry: 2640, sl: 2636, tp1: 2644, tp2: 2648, q: 'ok'};

test('LIMIT / STOP sahi taraf rahe, warna MARKET', () => {
  assert.equal(liveType('BUY', 'LIMIT', 2640, 2645, 4), 'LIMIT');
  assert.equal(liveType('BUY', 'LIMIT', 2640, 2639, 4), 'MARKET', 'bhaav entry ke neeche = BUY LIMIT galat taraf');
  assert.equal(liveType('BUY', 'LIMIT', 2640, 2640.1, 4), 'MARKET', 'bahut paas');
  assert.equal(liveType('SELL', 'STOP', 2640, 2645, 4), 'STOP');
  assert.equal(liveType('SELL', 'STOP', 2640, 2638, 4), 'MARKET');
  assert.equal(liveType('BUY', 'MARKET', 2640, 2645, 4), 'MARKET');
});

test('order body: EA ka format (pair, type, entry, live, at, acct)', () => {
  const now = Date.UTC(2026, 11, 17, 10);
  const {type, body} = buildOrder({fin, name: 'XAUUSD', d: 2, px: 2645.123, now, acct: {login: '123', real: false}, logId: 99});
  assert.equal(type, 'LIMIT');
  assert.equal(body.pair, 'XAUUSD'); assert.equal(body.type, 'BUYLIMIT'); assert.equal(body.entry, 2640); assert.equal(body.live, 2645.12);
  assert.equal(body.status, 'NEW'); assert.equal(body.at, now); assert.equal(body.acct, '123'); assert.equal(body.src, 'SAMU FX PRIME'); assert.equal(body.rec, 99);
  const m = buildOrder({fin, name: 'XAUUSD', d: 2, px: 2639, now});
  assert.equal(m.body.type, 'BUYMARKET'); assert.equal(m.body.entry, 0); assert.equal(m.body.acct, undefined);
});

test('account: kuch na chuna = pehla DEMO, REAL kabhi apne aap nahi', () => {
  const A = [{login: '1', real: true}, {login: '2', real: false}, {login: '3', real: false}];
  assert.deepEqual(chosenAccts(A, []).map(a => a.login), ['2']);
  assert.deepEqual(chosenAccts(A, ['1', '3']).map(a => a.login), ['1', '3']);
  assert.deepEqual(chosenAccts([{login: '1', real: true}], []), []);
  assert.equal(acctName(A[0]), 'REAL 1');
});

test('key: -SF se shuru, 20 akshar', () => {
  const k = orderKey(Date.UTC(2026, 11, 17), () => new Uint8Array(9).fill(5));
  assert.ok(k.startsWith('-SF')); assert.equal(k.length, 20);
});
