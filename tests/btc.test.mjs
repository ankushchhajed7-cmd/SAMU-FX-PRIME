/* v1.1.3: BTC/USD pair (user 26 Dec: "लैपटॉप वर्जन में BTC का पेयर ऐड करना") */
import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECS, fromName} from '../src/symbols.js';
import {BN_SYM} from '../src/pressure.js';
import {spOf} from '../src/agentrules.js';
import {marketState} from '../src/market.js';
import {usdPer} from '../src/train.js';
import {spreadOf} from '../src/brain.js';

test('BTC: naam, Binance BTCUSDT, spread 6.4, $0.25 = 25 bhaav (0.01 lot)', () => {
  assert.equal(SPECS['BTC/USD'].n, 'BTCUSD'); assert.equal(fromName('BTCUSDm'), 'BTC/USD');
  assert.equal(BN_SYM['BTC/USD'], 'BTCUSDT'); assert.equal(spOf('BTC/USD'), 6.4);
  assert.ok(Math.abs(0.25 / usdPer('BTC/USD') - 25) < 1e-9);
  assert.equal(spreadOf(6.4, spOf('BTC/USD')).v, 6.4);
});
test('BTC 24/7: shani-ravi aur Christmas par band nahi, gold band', () => {
  const sat = Date.UTC(2026, 11, 26, 12), xmas = Date.UTC(2026, 11, 25, 12);
  assert.equal(marketState(sat, 'BTC/USD').closed, false); assert.equal(marketState(xmas, 'BTC/USD').closed, false);
  assert.equal(marketState(sat, 'XAU/USD').closed, true);
  assert.equal(marketState(sat, 'BTC/USD', sat - 3 * 3600e3).kind, 'stale', 'data ruka ho to bataye');
});
