import test from 'node:test';
import assert from 'node:assert/strict';
import {newsLock, parseCal, cursOf} from '../src/news.js';

const M = 60e3, T0 = Date.UTC(2026, 11, 16, 13, 30);
const ev = (t, cur = 'USD', imp = 'High', title = 'CPI') => ({t, cur, imp, title});

test('currency: gold = USD, EURUSD = EUR + USD', () => {
  assert.deepEqual(cursOf('XAU/USD'), ['USD']);
  assert.deepEqual(cursOf('EUR/USD'), ['EUR', 'USD']);
});
test('news se 30 min pehle aur 30 min baad lock, uske bahar khula', () => {
  const E = [ev(T0)];
  assert.equal(newsLock('XAU/USD', E, T0 - 31 * M).locked, false);
  assert.equal(newsLock('XAU/USD', E, T0 - 30 * M).locked, true);
  assert.equal(newsLock('XAU/USD', E, T0 + 29 * M).locked, true);
  assert.equal(newsLock('XAU/USD', E, T0 + 31 * M).locked, false);
  assert.equal(newsLock('XAU/USD', E, T0).until, T0 + 30 * M);
});
test('Medium news ya doosri currency par lock nahi', () => {
  assert.equal(newsLock('XAU/USD', [ev(T0, 'USD', 'Medium')], T0).locked, false);
  assert.equal(newsLock('XAU/USD', [ev(T0, 'EUR')], T0).locked, false);
  assert.equal(newsLock('EUR/USD', [ev(T0, 'EUR')], T0).locked, true);
});
test('lagaatar do news = lock dono ke baad tak', () => {
  const L = newsLock('XAU/USD', [ev(T0), ev(T0 + 45 * M, 'USD', 'High', 'FOMC')], T0);
  assert.equal(L.locked, true); assert.equal(L.until, T0 + 75 * M);
});
test('agli news dikhti hai', () => {
  const L = newsLock('XAU/USD', [ev(T0 + 3 * 60 * M, 'USD', 'High', 'NFP')], T0);
  assert.equal(L.locked, false); assert.equal(L.next.title, 'NFP');
});
test('MT5 calendar parse (t sec me)', () => {
  const E = parseCal({at: 1, list: [{id: '1', t: T0 / 1000, title: 'CPI', cur: 'USD', imp: 'High'}, {t: 0, cur: 'USD'}]});
  assert.equal(E.length, 1); assert.equal(E[0].t, T0); assert.equal(E[0].imp, 'High');
  assert.deepEqual(parseCal(null), []);
});
