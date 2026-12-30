import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
/* har change me version badle: app.js, sw.js (cache naam) aur package.json teeno ek jaise hon */
test('version same everywhere', () => {
  const app = /export const VERSION = '([^']+)'/.exec(readFileSync('src/app.js', 'utf8'))[1];
  const sw = /const VERSION = '([^']+)'/.exec(readFileSync('sw.js', 'utf8'))[1];
  const pk = JSON.parse(readFileSync('package.json', 'utf8')).version;
  assert.equal(app, sw); assert.equal(app, pk);
});
/* v1.1.19 (user 30 Dec 2026): 🥇 Gold के link app ke andar, "← वापस" + phone ka back */
test('v1.1.19 Gold link app ke andar, wapas aane ka button', () => {
  const h = readFileSync('index.html', 'utf8'), a = readFileSync('src/app.js', 'utf8');
  assert.match(h, /data-inapp="🥇 SAMU GOLD KILLER" href="https:\/\/ankushchhajed7-cmd\.github\.io\/SAMUSIGNAL-AI\/gold-killer\/"/);
  assert.match(h, /data-inapp="🏛 AI GOLD निगरानी"/);
  assert.match(h, /id="inBack"[^>]*>← वापस/);
  assert.match(a, /history\.pushState\(\{inapp: 1\}/);
  assert.match(a, /addEventListener\('popstate'[^\n]*inClose\(\)/);
  assert.match(a, /\$\('inBack'\)\.onclick = \(\) => \{ inClose\(\)/);
});
