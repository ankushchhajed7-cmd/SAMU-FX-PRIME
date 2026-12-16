/* SAMU FX PRIME — 📰 NEWS LOCK (user, 16 Dec 2026): badi (High) news se 30 min pehle aur 30 min baad ANALYSIS kaam hi nahi karta.
   Calendar: MT5 ka apna Economic Calendar (VPS par SamuSignal News Pusher EA -> Firebase /feed/news/cal), purane app jaisa.
   Format: {at, list: [{id, t (sec, GMT), title, cur, imp: 'High'|'Medium', ...}]}. */
import {fbUrl} from './data.js';

export const LOCK_MIN = 30;
/* pair ki currency: XAU/USD -> USD, EUR/USD -> EUR + USD */
export const cursOf = sym => !String(sym).includes('/') ? ['USD'] : [...new Set(String(sym).split('/').map(c => c === 'XAU' || c === 'XAG' ? 'USD' : c))];   /* US30 = USD news */

/* raw calendar -> [{t ms, title, cur, imp}] (sirf sahi rows) */
export function parseCal(j){
  const L = j && Array.isArray(j.list) ? j.list : j && typeof j === 'object' && !Array.isArray(j) ? Object.values(j.list || {}) : [];
  return L.map(e => ({t: (+e.t || 0) * 1000, title: String(e.title || ''), cur: String(e.cur || '').toUpperCase(), imp: e.imp === 'High' ? 'High' : 'Medium'}))
    .filter(e => e.t > 0 && e.cur);
}

/* lock: is pair ki currency ka High event jiske 30 min pehle se 30 min baad tak ke beech "abhi" hai.
   -> {locked, ev, until (ms, kab khulega), next (agla High event, lock na ho tab bhi)} */
export function newsLock(sym, events, now = Date.now(), win = LOCK_MIN){
  const cs = cursOf(sym), w = win * 60e3;
  const mine = (events || []).filter(e => e && e.imp === 'High' && cs.includes(e.cur)).sort((a, b) => a.t - b.t);
  const hit = mine.filter(e => now >= e.t - w && now <= e.t + w);
  const until = hit.length ? Math.max(...hit.map(e => e.t + w)) : 0;
  /* lagaatar news (ek ke 30 min baad doosri ke 30 min pehle) ho to lock aage tak */
  let u = until;
  for(const e of mine) if(u && e.t - w <= u && e.t + w > u) u = e.t + w;
  const next = mine.find(e => e.t > now) || null;
  return {locked: hit.length > 0, ev: hit[0] || null, until: u, next};
}

/* Firebase se calendar. Na mile -> {ok: false} (app chetavni dikhata hai, lock nahi karta — kyunki pata hi nahi) */
let C = {at: 0, ev: null};
export async function loadNews(s, force){
  if(!force && C.ev && Date.now() - C.at < 5 * 60e3) return {ok: true, ev: C.ev, src: 'MT5 calendar'};
  const u = fbUrl(s, 'feed/news/cal');
  if(!u) return {ok: false, ev: [], why: 'Firebase URL nahi'};
  try{
    const r = await fetch(u, {cache: 'no-store'});
    if(!r.ok) return {ok: false, ev: [], why: 'calendar HTTP ' + r.status};
    const j = await r.json(), ev = parseCal(j);
    const old = j && j.at ? Date.now() - j.at * 1000 > 6 * 3600e3 : true;
    if(!ev.length && old) return {ok: false, ev: [], why: 'News Pusher EA ka calendar nahi mila / purana'};
    C = {at: Date.now(), ev};
    return {ok: true, ev, src: 'MT5 calendar', stale: old};
  }catch(e){ return {ok: false, ev: [], why: 'calendar tak nahi pahunche'} }
}
