/* SAMU FX PRIME — service worker. App shell cache; data (Firebase / TwelveData / Gemini) kabhi cache nahi.
   Har baar pehle server se (naya version turant), net na ho to cache. */
const VERSION = '1.2.0';
const CACHE = 'sfp-' + VERSION;
const SHELL = ['./', 'index.html', 'manifest.json', 'src/app.js', 'src/pipeline.js', 'src/news.js', 'src/pressure.js', 'src/ledger.js', 'src/alerts.js', 'src/mt5.js', 'src/investor.js', 'src/train.js', 'src/trainui.js', 'src/regime.js', 'src/chart2.js', 'src/brain.js', 'src/brain5.js', 'src/brainsvg.js', 'src/council.js', 'src/councilui.js', 'src/trend.js', 'src/market.js', 'src/keyslink.js', 'src/deskui.js', 'src/orderflow.js', 'src/orderflowui.js', 'src/orderflowpage.js', 'src/voice.js', 'src/voicepage.js', 'src/voicechart.js', 'src/screener.js', 'src/screenerui.js', 'src/exchart.js', 'src/emademo.js', 'src/badichaal.js', 'data/scalp-prob.json', 'src/engine.js', 'src/data.js', 'src/symbols.js',
  'src/agentrules.js', 'src/patternrules.js', 'src/ai.js', 'data/pattern-stats.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.startsWith('sfp-')).map(x => caches.delete(x)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(u.origin !== location.origin || e.request.method !== 'GET') return;
  e.respondWith(fetch(u.href, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r }).catch(() => caches.match(e.request)));
});
/* v1.0.5: 🔔 alert par tap = app kholo */
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(L => { const w = L.find(c => 'focus' in c); return w ? w.focus() : clients.openWindow('./') })) });
