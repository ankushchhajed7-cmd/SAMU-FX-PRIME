/* SAMU FX PRIME — data.js (SAMUSIGNAL AI v1.50.0 se liya).
   Keys teen jagah se, is kram me: (1) is app ki Settings (sfp_ov), (2) purane SAMUSIGNAL AI ki Settings (sai_ov),
   (3) SamuSignal ki localStorage (samu_*). Teeno app ek hi website (ankushchhajed7-cmd.github.io) par hain, isliye isi phone ke
   isi browser me apne aap mil jaati hain — kuch bhi repo me nahi likha jaata. Firebase URL (DEFAULT_FB) purane app jaisa hi.
   --- purana note: Data + keys
   1) Keys: SamuSignal (isi website ankushchhajed7-cmd.github.io par) ki localStorage (samu_*) se SIRF PADHTE hain —
      kuch copy / commit / log nahi. Is app ki apni cheezein "sai_*" me. Settings me haath se override bhi ho sakta hai.
   2) Candles + bhaav: pehle MT5 Data Feed (Firebase /feed — Exness ka exact bhaav, 0 credit),
      na mile to TwelveData (SamuSignal wali key). */
import {SPECS} from './symbols.js';

const SAMU = k => { let v; try{ v = localStorage.getItem('samu_' + k) }catch(e){ return undefined } if(v === null) return undefined; try{ return JSON.parse(v) }catch(e){ return v } };
export const DEFAULT_FB = 'https://forexdiagnosis-default-rtdb.asia-southeast1.firebasedatabase.app';
export const LS = {
  get(k, d){ try{ const v = localStorage.getItem('sfp_' + k); return v === null ? d : JSON.parse(v) }catch(e){ return d } },
  set(k, v){ try{ localStorage.setItem('sfp_' + k, JSON.stringify(v)) }catch(e){} }
};
const OLD = k => { try{ const v = localStorage.getItem('sai_' + k); return v === null ? undefined : JSON.parse(v) }catch(e){ return undefined } };
export function keys(){
  const ov = LS.get('ov', {}), old = OLD('ov') || {};
  const has = (o, k) => o[k] !== undefined && o[k] !== '';
  const pick = (k, sk) => has(ov, k) ? {v: ov[k], from: 'manual'} : has(old, k) ? {v: old[k], from: 'sai'} : (SAMU(sk) ? {v: SAMU(sk), from: 'samu'} : {v: '', from: ''});
  const td = pick('tdKey', 'key'), fb = pick('fbUrl', 'fbUrl'), fa = pick('fbAuth', 'fbAuth'), g = pick('gKey', 'gKey');
  let samuN = 0; try{ for(let i = 0; i < localStorage.length; i++) if(String(localStorage.key(i)).startsWith('samu_')) samuN++ }catch(e){}
  return {tdKey: td.v, fbUrl: fb.v || DEFAULT_FB, fbAuth: fa.v, gKey: g.v, gModel: SAMU('gModel') || '', samuN,
    from: {tdKey: td.from, fbUrl: fb.from || 'default', fbAuth: fa.from, gKey: g.from}};
}
export function fbBase(s){ let u = String(s.fbUrl || '').trim().replace(/\/+$/, ''); if(!u) return ''; if(!/^https?:\/\//.test(u)) u = 'https://' + u; return u }
export const fbUrl = (s, path) => { const b = fbBase(s); return b ? b + '/' + path + '.json' + (s.fbAuth ? '?auth=' + encodeURIComponent(s.fbAuth) : '') : '' };

/* ---------------- MT5 Data Feed ---------------- */
const FEED = {meta: null, metaAt: 0, live: null, liveAt: 0, bars: {}, alias: {}};
export async function feedStatus(s, force){
  if(!fbBase(s)) return {ok: false, why: 'Firebase URL nahi'};
  if(force || Date.now() - FEED.metaAt > 15000){
    FEED.metaAt = Date.now();
    FEED.err = '';
    try{ const r = await fetch(fbUrl(s, 'feed/meta'), {cache: 'no-store'}); FEED.meta = r.ok ? await r.json() : null;
      if(!r.ok) FEED.err = r.status === 401 || r.status === 403 ? 'Firebase ne mana kiya (Auth chahiye)' : 'HTTP ' + r.status }catch(e){ FEED.meta = null; FEED.err = 'Firebase tak nahi pahunche' }
  }
  const m = FEED.meta, ok = !!(m && m.at && Date.now() - m.at * 1000 < 120000);
  const ago = m && m.at ? Math.round((Date.now() - m.at * 1000) / 60000) : 0;
  return {ok, meta: m, why: ok ? '' : FEED.err || (m && m.at ? `VPS ka Data Feed EA ${ago >= 120 ? Math.round(ago / 60) + ' ghante' : ago + ' min'} se band` : 'Data Feed EA ka data nahi mila')};
}
async function feedLive(s, maxAge = 4000){   /* v1.1.11: Exness chart 2.5 sec purana tak hi leta hai */
  if(FEED.live && Date.now() - FEED.liveAt < maxAge) return FEED.live;
  const r = await fetch(fbUrl(s, 'feed/live'), {cache: 'no-store'});
  if(!r.ok) throw new Error('feed live HTTP ' + r.status);
  FEED.live = (await r.json()) || {}; FEED.liveAt = Date.now();
  return FEED.live;
}
/* v1.0.4: broker par US30 ka naam alag ho sakta hai (WS30, DJ30, USA30 …). EA ke Pairs me jo naam likha, feed me wahi key banti hai,
   isliye app in sab naamon me dhoondhta hai. */
export const ALIAS = {US30: ['US30', 'WS30', 'DJ30', 'DJI30', 'USA30', 'DOW30', 'US30CASH', 'DJI'],
  USOIL: ['USOIL', 'XTIUSD', 'WTI', 'USOUSD', 'WTIUSD', 'USCRUDE', 'CRUDE', 'CL', 'OIL']};   /* v1.0.13 */
/* v1.0.13: MT5 order me pair ka wahi naam bhejo jo feed (broker) me mila — XTIUSD wale broker par bhi EA sahi pair le */
export const brokerName = sym => ALIAS[SPECS[sym].n] ? feedKey(sym) : SPECS[sym].n;
export function feedKey(sym, L){ const n = SPECS[sym].n, al = ALIAS[n]; if(!al) return n; if(FEED.alias[n]) return FEED.alias[n];
  if(L){ const k = al.find(x => L[x]); if(k){ FEED.alias[n] = k; return k } } return n }
/* v1.0.4: feed me ye pair hai ya nahi — saaf wajah ke saath (US30 help card ke liye) */
export async function feedDiag(s, sym){
  const st = await feedStatus(s, true), n = SPECS[sym].n;
  if(!fbBase(s)) return {why: 'nourl'};
  if(FEED.err && /Auth/.test(FEED.err)) return {why: 'auth'};
  if(!st.ok) return {why: st.meta && st.meta.at ? 'eaoff' : FEED.err ? 'net' : 'eaoff', txt: st.why};
  let L = {}; try{ L = await feedLive(s) }catch(e){ return {why: /40[13]/.test(e.message) ? 'auth' : 'net', txt: e.message} }
  const have = Object.keys(L || {}), k = (ALIAS[n] || [n]).find(x => L[x]);
  return k ? {why: 'ok', key: k, have} : {why: 'missing', have};
}
/* v1.0.19: feed bar "t,o,h,l,c" (+ 6th field tick volume agar Data Feed EA kabhi bheje — order flow ka wazan usi se) */
export function barOf(x){ const v = String(x).split(',').map(Number), b = {t: v[0] * 1000, o: v[1], h: v[2], l: v[3], c: v[4]}; if(v[5] > 0) b.v = v[5]; return b }
/* v1.0.37: jama (cache) candles purani to nahi? Trades ki jaanch (har 60 sec) minute badalte hi 1-min list le leti thi — nayi band candle aane se pehle —
   aur AUTO ki :15 wali jaanch wahi 15 sec purani list padhti thi: aakhri band candle gayab, 🧠 ka signal 1 minute der se.
   Ab: jama list ki aakhri candle ke baad ek aur candle band ho chuki ho to dobara laao (bazaar band / feed bahut purana ho to nahi). */
const TF_MS = {'1min': 60e3, '5min': 300e3, '15min': 900e3, '1h': 3600e3};
export function barsStale(str, tf, fetchedAt, now = Date.now()){
  const ms = TF_MS[tf]; if(!ms || !str) return false;
  const last = +String(str).slice(String(str).lastIndexOf(';') + 1).split(',')[0] * 1000, due = last + 2 * ms;
  return last > 0 && now >= due + 1500 && now < due + 3 * ms && now - fetchedAt > 2500;
}
export async function feedBars(s, sym, tf){   /* v1.1.11: export — 📈 Exness chart */
  let L0 = null; if(ALIAS[SPECS[sym].n]){ try{ L0 = await feedLive(s) }catch(e){} }
  const k = feedKey(sym, L0), ck = tf + '|' + k, c = FEED.bars[ck];
  let str;
  if(c && Date.now() - c.t < (tf === '1min' || tf === '5min' ? 15000 : 40000) && !barsStale(c.s, tf, c.t)) str = c.s;
  else{
    const r = await fetch(fbUrl(s, 'feed/bars/' + tf + '/' + k), {cache: 'no-store'});
    if(!r.ok) throw new Error('feed bars HTTP ' + r.status);
    str = await r.json();
    if(typeof str !== 'string' || !str) throw new Error('feed me ' + k + ' ' + tf + ' nahi');
    FEED.bars[ck] = {t: Date.now(), s: str};
  }
  const out = str.split(';').map(barOf).filter(b => b.c > 0);
  try{ const L = (await feedLive(s))[k], f = L && L.f && L.f[tf];
    if(f && out.length && f[0] * 1000 > out[out.length - 1].t) out.push(barOf([0, 1, 2, 3, 4, 5].map(i => f[i]).join(','))) }catch(e){}
  if(out.length < 30) throw new Error('feed me kam candles');
  return out;
}

/* v1.16.0: 📋 Scanner — ek tf ki SAARE pair ki band candles ek hi fetch me (MT5 feed) + bann rahi candle live se */
export async function feedAllBars(s, tf){
  const r = await fetch(fbUrl(s, 'feed/bars/' + tf), {cache: 'no-store'});
  if(!r.ok) throw new Error('feed bars HTTP ' + r.status);
  const j = (await r.json()) || {}, L = await feedLive(s).catch(() => ({})), out = {};
  Object.entries(j).forEach(([k, str]) => {
    if(typeof str !== 'string' || !str) return;
    const b = str.split(';').map(x => { const v = x.split(',').map(Number); return {t: v[0] * 1000, o: v[1], h: v[2], l: v[3], c: v[4]} }).filter(x => x.c > 0);
    const f = L[k] && L[k].f && L[k].f[tf];
    if(f && b.length && f[0] * 1000 > b[b.length - 1].t) b.push({t: f[0] * 1000, o: f[1], h: f[2], l: f[3], c: f[4]});
    out[k] = {bars: b, live: L[k] && L[k].b > 0 ? L[k].b : (b.length ? b[b.length - 1].c : 0)};
  });
  return out;
}

/* ---------------- v1.0.20: Binance asli taker data (public, bina key / account) ---------------- */
/* pichhli 30 one-min kline (v1.0.37: pehle 8 thi, isliye 🧠 Volume agent ko 12 candle kabhi nahi milti thi — hamesha "—"); 4 sec me na aaye ya rok lage (desh / browser) to error -> app chupchaap andaaze par */
const BN = {c: {}};
export async function binanceKlines(bsym, timeout = 4000){
  const c = BN.c[bsym]; if(c && Date.now() - c.t < 5000) return c.rows;
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), timeout) : null;
  try{
    const r = await fetch(`https://fapi.binance.com/fapi/v1/klines?symbol=${encodeURIComponent(bsym)}&interval=1m&limit=30`, {cache: 'no-store', ...(ac ? {signal: ac.signal} : {})});
    if(!r.ok) throw new Error('Binance HTTP ' + r.status);
    const rows = await r.json();
    if(!Array.isArray(rows) || !rows.length) throw new Error('Binance data खाली');
    BN.c[bsym] = {t: Date.now(), rows};
    return rows;
  }catch(e){ throw new Error(e && e.name === 'AbortError' ? 'Binance 4 sec में नहीं आया' : (e && e.message) || 'Binance नहीं मिला') }
  finally{ if(tm) clearTimeout(tm) }
}

/* ---------------- TwelveData ---------------- */
const TD = {cache: {}, q: {}};   /* v1.8.2: q = har pair ka alag cache {sym: {t, d}} */
/* v1.8.3: TwelveData free = 8 credit / minute. Ab ek minute me 7 se zyada nahi (apna hisaab).
   Zaroori kaam (critical: ANALYZE, MT5 order, chart pehli baar) jagah khaali hone tak ruk jaata hai (max ~65 sec);
   baaki (refresh, pairs list, nateeja) us minute chhod diya jaata hai. TD "credits" wala error aaye to agle minute tak ruko. */
const TDB = {log: [], coolUntil: 0, max: 7};
export const TD_WAIT = {cb: null};   /* app yahan callback deta hai: kitne sec baaki (screen pe dikhane ke liye) */
const sleep = ms => new Promise(r => setTimeout(r, ms));
export const tdLimitErr = () => Object.assign(new Error('TwelveData की इस मिनट की limit पूरी — थोड़ी देर में अपने आप'), {limit: true});
async function tdGate(n, critical){
  for(let k = 0; k < 70; k++){
    const now = Date.now(); TDB.log = TDB.log.filter(t => now - t < 61000);
    if(now >= TDB.coolUntil && TDB.log.length + n <= TDB.max){ for(let i = 0; i < n; i++) TDB.log.push(now); return }
    if(!critical) throw tdLimitErr();
    const oldest = TDB.log.length ? Math.min(...TDB.log) : now, left = Math.max(1, Math.ceil(Math.max(TDB.coolUntil - now, oldest + 61000 - now) / 1000));
    try{ TD_WAIT.cb && TD_WAIT.cb(left) }catch(e){}
    await sleep(1000);
  }
  throw tdLimitErr();
}
function tdErr(j, r, s){
  const m = j && j.message ? String(j.message).split(s.tdKey).join('***') : '';
  if(/credits|limit/i.test(m)){ TDB.coolUntil = (Math.floor(Date.now() / 60000) + 1) * 60000 + 1500; return tdLimitErr() }
  return new Error('TwelveData: ' + (m ? m.slice(0, 90) : 'HTTP ' + r.status));
}
export const tdUsage = () => { const now = Date.now(); return TDB.log.filter(t => now - t < 61000).length };
async function tdBars(s, sym, tf, n, critical){
  const ck = sym + '|' + tf, c = TD.cache[ck];
  if(c && Date.now() - c.t < 60000) return c.bars;
  await tdGate(1, critical);
  const u = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(sym)}&interval=${tf}&outputsize=${n}&order=ASC&timezone=UTC&apikey=${encodeURIComponent(s.tdKey)}`;
  const r = await fetch(u), j = await r.json().catch(() => ({}));
  if(!j.values) throw tdErr(j, r, s);
  const bars = j.values.map(v => ({t: Date.parse(v.datetime.replace(' ', 'T') + 'Z'), o: +v.open, h: +v.high, l: +v.low, c: +v.close})).filter(b => isFinite(b.c));
  TD.cache[ck] = {t: Date.now(), bars};
  return bars;
}
/* v1.0.30: chart नंबर 2 ka gap bharna — ek samay se doosre samay tak (UTC) ki candles, max 5000, 1 credit, critical nahi (limit ho to chhod do) */
export async function tdRange(s, sym, tf, fromMs, toMs){
  if(!s.tdKey) throw new Error('TwelveData key नहीं');
  await tdGate(1, false);
  const f = d => new Date(d).toISOString().slice(0, 19).replace('T', ' ');
  const u = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(sym)}&interval=${tf}&start_date=${encodeURIComponent(f(fromMs))}&end_date=${encodeURIComponent(f(toMs))}&outputsize=5000&order=ASC&timezone=UTC&apikey=${encodeURIComponent(s.tdKey)}`;
  const r = await fetch(u), j = await r.json().catch(() => ({}));
  if(!j.values) throw tdErr(j, r, s);
  return j.values.map(v => ({t: Date.parse(v.datetime.replace(' ', 'T') + 'Z'), o: +v.open, h: +v.high, l: +v.low, c: +v.close})).filter(b => isFinite(b.c));
}
const useFeed = () => LS.get('src', 'auto') !== 'td';
export {feedLive};
/* v1.48.2 AGENT v1.1: lamba record — chune pair ki 5000 band candle TwelveData se (1 credit), 6 ghante tak localStorage me (har TF ka ek pair) */
export async function longBars(s, sym, tf, n = 5000){
  if(!s.tdKey) return null;
  const k = 'ag_long_' + tf, C = LS.get(k, null);
  if(C && C.sym === sym && Date.now() - C.t < 6 * 3600e3 && Array.isArray(C.b) && C.b.length) return C.b.map(v => ({t: v[0], o: v[1], h: v[2], l: v[3], c: v[4]}));
  const bars = await tdBars(s, sym, tf, n, true);
  try{ LS.set(k, {sym, t: Date.now(), b: bars.map(x => [x.t, x.o, x.h, x.l, x.c])}) }catch(e){}
  return bars;
}

/* candles: {bars, src} */
export async function series(s, sym, tf, n = 250, critical = false){
  if(useFeed() && (await feedStatus(s)).ok){ try{ return {bars: await feedBars(s, sym, tf), src: 'mt5'} }catch(e){} }
  if(!s.tdKey) throw Object.assign(new Error('Live data nahi — MT5 feed band aur TwelveData key nahi'), {nodata: true});
  return {bars: await tdBars(s, sym, tf, n, critical), src: 'td'};
}
/* sab pairs ke bhaav {sym: {p, chg, sp}} */
export async function quotes(s, syms, critical = false){
  const out = {};
  if(useFeed() && (await feedStatus(s)).ok){
    try{ const L = await feedLive(s);
      syms.forEach(x => { const q = L[feedKey(x, L)]; if(!q || !(q.b > 0)) return; const d1 = q.f && q.f['1day'];
        out[x] = {p: +q.b, chg: d1 && d1[1] ? (q.b - d1[1]) / d1[1] * 100 : 0, sp: +q.sp || 0, src: 'mt5'} });
      if(Object.keys(out).length) return out;
    }catch(e){}
  }
  if(!s.tdKey) return out;
  /* v1.8.2 bug fix: pehle 1 min tak PICHHLE pair ka bhaav lauta deta tha (pair badalte hi "Live bhaav nahi mila").
     Ab har pair ka apna 1-min cache — sirf jo pair purane / nahi hain wahi TwelveData se (credit bachat waisi hi). */
  const now = Date.now(), need = [];
  syms.forEach(x => { const c = TD.q[x]; if(c && now - c.t < 60000) out[x] = c.d; else need.push(x) });
  if(!need.length) return out;
  try{
    const list = need.slice(0, critical ? 2 : 3);          /* v1.8.3: har symbol = 1 credit — list chhoti */
    await tdGate(list.length, critical);
    const r = await fetch(`https://api.twelvedata.com/quote?symbol=${encodeURIComponent(list.join(','))}&apikey=${encodeURIComponent(s.tdKey)}`);
    const j = await r.json(), one = list.length === 1 ? {[list[0]]: j} : j;
    if(j && j.code && j.message) throw tdErr(j, r, s);
    list.forEach(x => { const q = one[x]; if(q && q.close){ out[x] = {p: +q.close, chg: +q.percent_change || 0, sp: 0, src: 'td'}; TD.q[x] = {t: now, d: out[x]} } });
  }catch(e){}
  return out;
}
