/* SAMU FX PRIME — 🚀 MT5 पर भेजना (v1.0.6, user 17 Dec 2026: "MT5 का बटन activate कर देना, PERSONAL FX के account पे इसका ट्रेड जाना चाहिए").
   Raasta wahi jo SAMUSIGNAL AI (PATTERN page) ka hai: Firebase /personalfx/orders/<key> -> VPS par PERSONAL FX EA (MT5).
   - App KHUD kabhi order nahi bhejta — sirf 🚀 button + confirm par.
   - Sirf entry jaati hai: disha + MARKET / LIMIT / STOP + bhaav. Lot, SL / TP, grid / hedge PERSONAL FX EA ke apne niyam
     (EA "sl" / "tp" padhta hi nahi; yahan sirf likha jaata hai taaki record me dikhe).
   - Account: na chuna ho to pehla online DEMO. REAL sirf Settings me khud chunne par.
   - LIMIT / STOP bhaav ab galat taraf ya bahut paas ho to MARKET (broker galat taraf ka pending fail karta hai).
   - EA: 10 min (AppMaxOrderAgeMin) se purana order STALE; us pair par trade pehle se ho to SKIP; LIMIT / STOP 60 min me na bhare to hata deta hai.
   Key "-SF..." = SAMU FX PRIME (EA MT5 comment me "PFXA"+key likhta hai). */
import {fbUrl} from './data.js';

export const EXP_MIN = 60;
export function orderKey(now = Date.now(), rnd = () => crypto.getRandomValues(new Uint8Array(9))){
  const r = Array.from(rnd(), x => (x % 36).toString(36)).join('');
  return ('-SF' + now.toString(36) + r).slice(0, 20);
}
export const acctName = a => (a.real ? 'REAL ' : 'DEMO ') + a.login;
/* chune hue account (login list) -> account; kuch na chuna = pehla DEMO (REAL kabhi apne aap nahi) */
export function chosenAccts(accts, pick){
  const c = accts.filter(a => (pick || []).includes(a.login));
  if(c.length) return c;
  const d = accts.find(a => !a.real);
  return d ? [d] : [];
}
/* order type abhi ke bhaav par sahi taraf? warna MARKET */
export function liveType(dir, type, entry, px, risk){
  if(type === 'MARKET' || !(px > 0)) return type;
  const s = dir === 'BUY' ? 1 : -1, ok = type === 'LIMIT' ? s * (px - entry) > 0 : s * (entry - px) > 0;
  return ok && Math.abs(px - entry) > 0.05 * risk ? type : 'MARKET';
}
/* faisla -> order body (har account ka alag) */
export function buildOrder({fin, name, d, px, now, acct, n = 0, logId, src = 'SAMU FX PRIME'}){
  const type = liveType(fin.dir, fin.type, fin.entry, px, Math.abs(fin.entry - fin.sl));
  const body = {id: now + n, pair: name, type: fin.dir + type, entry: type === 'MARKET' ? 0 : +(+fin.entry).toFixed(d), live: +(+px).toFixed(d),
    at: now, exp: EXP_MIN, status: 'NEW', src, batch: 'F' + now.toString(36), leg: 1, legs: 1,
    sl: +(+fin.sl).toFixed(d), tp: +(+fin.tp1).toFixed(d), q: fin.q || ''};
  if(logId) body.rec = logId;
  if(acct) body.acct = acct.login;
  return {type, body};
}

/* [{login, real, bal, cur, server, name, lot, at, online}] — PERSONAL FX EA khud /personalfx/accounts me likhta hai */
export async function accounts(s){
  const u = fbUrl(s, 'personalfx/accounts'); if(!u) return [];
  const r = await fetch(u, {cache: 'no-store'}); if(!r.ok) throw new Error('accounts HTTP ' + r.status);
  const j = (await r.json()) || {};
  return Object.keys(j).map(k => Object.assign({}, j[k], {login: String(k), online: Date.now() - (+j[k].at || 0) < 5 * 60000}))
    .filter(a => a.at).sort((a, b) => (b.online - a.online) || ((b.real ? 1 : 0) - (a.real ? 1 : 0)));
}
export async function putOrder(s, key, body){
  const r = await fetch(fbUrl(s, 'personalfx/orders/' + key), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  if(!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Firebase ने मना किया (Auth key देखें)' : 'HTTP ' + r.status);
}
/* v1.0.10: is app ke pichhle order (EA ka likha haal + wajah) — jaanch ke liye */
export async function myOrders(s, n = 10){
  const u = fbUrl(s, 'personalfx/orders'); if(!u) return [];
  const r = await fetch(u, {cache: 'no-store'}); if(!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Firebase ने मना किया (Auth key)' : 'HTTP ' + r.status);
  const j = (await r.json()) || {};
  return Object.entries(j).filter(([k, o]) => o && String(o.src || '').startsWith('SAMU FX PRIME')).map(([k, o]) => Object.assign({key: k}, o)).sort((a, b) => b.at - a.at).slice(0, n);
}
/* haal -> saaf Hindi salaah (EA ke msg se) */
export function hintOf(o, accts = []){
  const st = o.status, m = String(o.msg || '');
  if(st === 'PLACED'){ const l = placedLot(m); return l > 0.01 + 1e-9 ? `⚠ ये ${l.toFixed(2)} lot पर लगा, 0.01 नहीं — MT5 में ये trade आप ख़ुद देख / बंद कर लें, और EA dashboard का LOT SIZE व FixedLot देखें। PERSONAL FX v11.18 ऐसा बड़ा lot नहीं लगाता।` : '' }
  if(st === 'NEW'){
    const a = accts.find(x => x.login === String(o.acct || ''));
    if(o.acct && !a) return `ये order account ${o.acct} के लिए है, पर वो account अभी online नहीं — VPS पर उसी account में PERSONAL FX चालू करें।`;
    if(Date.now() - o.at > 15e3) return 'EA ने अभी तक पढ़ा नहीं: VPS पर MT5 खुला, Algo Trading हरा, PERSONAL FX का UseAppBridge = true और Firebase Auth सही हो।';
    return 'EA के पढ़ने का इंतज़ार (3 सेकंड में पढ़ता है)।';
  }
  if(/^LOT:/i.test(m)) return /min|step/i.test(m) && /par nahi chalta/i.test(m) ? 'Broker पर इस pair का सबसे छोटा lot आपके lot से बड़ा है — इसलिए EA ने बड़ा lot नहीं लगाया (Market Watch → pair → Specification में Minimal volume देखें)।' : 'EA का lot (dashboard LOT SIZE) AppMaxLot से बड़ा था — इसलिए नहीं लगाया। LOT SIZE 0.01 करें।';
  if(/grid pehle se|candle trade pehle se/i.test(m)) return 'उस pair पर पहले से trade खुला है, इसलिए EA ने नया नहीं लगाया।';
  if(/MaxOpenTrades/i.test(m)) return 'EA की MaxOpenTrades हद पूरी है।';
  if(/symbol broker pe nahi/i.test(m)) return 'Broker पर pair का नाम नहीं मिला — PERSONAL FX का AppSymbolSuffix देखें (जैसे US30m)।';
  if(/AllowedSymbolsCSV/i.test(m)) return 'PERSONAL FX के AllowedSymbolsCSV में ये pair नहीं है।';
  if(/spread/i.test(m)) return 'Spread ज़्यादा था, EA ने रोका।';
  if(/daily limit/i.test(m)) return 'EA की आज की limit पूरी हो चुकी है।';
  if(/min purana|sec purana/i.test(m) || st === 'STALE') return 'Order EA तक 10 मिनट से देर में पहुँचा — EA उस समय बंद था?';
  if(/margin/i.test(m)) return 'Account में margin कम है।';
  if(/news/i.test(m)) return 'News के समय EA pending नहीं लगाता।';
  if(/trend/i.test(m)) return 'EA ने देखा कि 15m trend पलट गया, pending नहीं लगाया।';
  if(st === 'FAILED') return 'MT5 ने order मना किया — नीचे की वजह देखें।';
  return '';
}
/* EA ke PLACED msg "#123 BUY 0.05 @ ..." se lot */
export function placedLot(m){ const x = /\b(?:BUY|SELL)\s+(\d+(?:\.\d+)?)\s*@/.exec(String(m || '')); return x ? +x[1] : 0 }
/* confirm / account line ke liye: EA ka lot (heartbeat) */
export function lotNote(chosen){
  const L = chosen.filter(a => a.lot != null);
  if(!L.length) return '';
  const big = L.filter(a => +a.lot > 0.01 + 1e-9), old = L.filter(a => a.amax == null);
  return 'Lot (EA का): ' + L.map(a => (a.real ? 'REAL ' : 'DEMO ') + a.login + ' = ' + (+a.lot).toFixed(2)).join(', ') +
    (big.length ? '\n⛔ EA का lot 0.01 से बड़ा है — app नहीं भेजेगा। MT5 dashboard में LOT SIZE 0.01 करें।' : '') +
    (old.length ? '\n⚠ VPS पर पुराना PERSONAL FX (v11.18 से पहले) — उसमें broker का min lot बड़ा हो तो बड़ा lot लग सकता है। v11.18 लगाएँ।' : '');
}
export async function getOrder(s, key){
  const r = await fetch(fbUrl(s, 'personalfx/orders/' + key), {cache: 'no-store'});
  return r.ok ? await r.json() : null;
}
/* EA ka likha haal -> [Hindi, rang] */
export const ORDER_ST = {NEW: ['EA का इंतज़ार', 'gold'], PLACED: ['MT5 पर लगा', 'pos'], EXPIRED: ['60 मिनट में नहीं भरा, हटा दिया', 'mu'],
  FAILED: ['नहीं लगा', 'neg'], SKIP: ['EA ने नहीं लगाया', 'neg'], STALE: ['पुराना हो गया, नहीं लगा', 'neg'], REPLACED: ['नए order ने जगह ली', 'mu'], CANCELLED: ['Cancel', 'mu']};
