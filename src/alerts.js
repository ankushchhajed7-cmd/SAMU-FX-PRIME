/* SAMU FX PRIME — 🔔 alert (v1.0.5). Phone ki notification (browser Notification, service worker ke zariye) + vibrate + chhoti awaaz.
   Kab: सच्चा record ki entry bhari / TP1 / TP2 / SL / 24 ghante band / nahi bhari; ✋ मेरे trade ka TP / SL; news lock khatm.
   Seema (sach): ye tab chalta hai jab app khula ho ya abhi-abhi peeche gaya ho. App poora band ho to phone par alert nahi aata —
   uske liye push service (OneSignal / Firebase Cloud Messaging) chahiye, jo agla kadam hai.
   Pure hissa: msgOf (tests/ledger.test.mjs). */

const DIGITS = e => (e && e.d !== undefined ? e.d : 5);
const px = (e, v) => (+v).toFixed(DIGITS(e));

/* ek event -> {title, body, tag} (Hindi) */
export function msgOf(k, e, ago = 0){
  const nm = `${e.name || e.sym} ${e.dir}`, late = ago >= 2 ? ` (${ago} मिनट पहले)` : '';
  const M = {
    fill: [`⌛→● ${nm} भर गया`, `${e.type} ${px(e, e.entry)} पर भरा। SL ${px(e, e.sl)} · TP1 ${px(e, e.tp1)}`],
    tp1: [`✅ ${nm} TP1 लगा (+1R)`, `TP1 ${px(e, e.tp1)} छू गया। TP2 ${px(e, e.tp2)} का हिसाब अभी चालू।`],
    tp2: [`🏆 ${nm} TP2 लगा (+2R)`, `TP2 ${px(e, e.tp2)} छू गया।`],
    sl: [`❌ ${nm} SL लगा (−1R)`, `SL ${px(e, e.sl)} लगा।`],
    time: [`⏱ ${nm} 24 घंटे पूरे`, `बंद भाव पर हिसाब: TP1 ${e.r1}R · TP2 ${e.r2}R`],
    exp: [`○ ${nm} नहीं भरा`, `${e.type} ${px(e, e.entry)} 60 मिनट में नहीं भरा, record में "नहीं भरा"।`],
    mtp: [`✅ आपका ${nm} TP लगा`, `+$${Math.abs(e.pl || 0)}`],
    msl: [`❌ आपका ${nm} SL लगा`, `−$${Math.abs(e.pl || 0)}`],
    unlock: [`🔓 News lock खत्म`, `${e.name || e.sym} पर ANALYSIS फिर खुल गया।`]
  }[k];
  if(!M) return null;
  return {title: M[0], body: M[1] + late, tag: `sfp-${k}-${e.id || e.sym}`};
}

/* ---------- browser hissa ---------- */
let AC = null;
function beep(){
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.08;
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.18) }catch(e){}
}
/* v1.0.16 🔔 auto TONE: Android/Chrome pehle tap ke bina awaaz nahi bajne deta — TONE / AUTO button dabate hi unlock */
export function unlockAudio(){
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(); g.gain.value = 0.0001; o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.02) }catch(e){}
}
/* v1.0.18 user: "आवाज़ थोड़ा ज़्यादा + टोन में वैरायटी, कुछ अलग सी जो जल्दी ध्यान में आए".
   Ek master raasta: compressor + gain 1.0 -> phone ke speaker par pehle se kaafi tez (media volume par bhi nirbhar).
   5 alag tone; har second ek baar; aakhri 10 sec tez + oonchi, aakhri 5 sec doubla. */
let MASTER = null;
function out(){
  AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === 'suspended') AC.resume();
  if(!MASTER){
    const c = AC.createDynamicsCompressor ? AC.createDynamicsCompressor() : null, g = AC.createGain(); g.gain.value = 1;
    if(c){ try{ c.threshold.value = -20; c.knee.value = 6; c.ratio.value = 8; c.attack.value = 0.002; c.release.value = 0.15 }catch(e){} c.connect(g) }
    g.connect(AC.destination); MASTER = c || g;
  }
  return MASTER;
}
/* ek note: type, freq (ya [shuru, ant] sweep), kab se (sec), kitni der, kitna tez */
function note(type, f, at, dur, vol){
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type;
  if(Array.isArray(f)){ o.frequency.setValueAtTime(f[0], t); for(let k = 1; k < f.length; k++) o.frequency.linearRampToValueAtTime(f[k], t + dur * k / (f.length - 1)) }
  else o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.setValueAtTime(vol, t + Math.max(0.01, dur * 0.6)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(out()); o.start(t); o.stop(t + dur + 0.03);
}
export const TONES = [
  ['alarm', '🚨 Alarm'],   // digital alarm: tez teen beep
  ['siren', '🚓 Siren'],   // upar-neeche ghoomti awaaz
  ['bell', '🔔 घंटी'],     // ding-dong do sur
  ['gold', '🪙 Gold'],     // chamakti chadhti teen sur
  ['beep', '⏱ Beep']      // purani beep, ab tez
];
/* lvl: 0 = 30-11 sec, 1 = 10-6 sec (tez), 2 = 5-1 sec (sabse tez) */
export function ring(style = 'alarm', lvl = 0){
  try{
    out(); const up = [1, 1.19, 1.41][lvl] || 1, V = [0.75, 0.85, 0.95][lvl] || 0.75, reps = lvl === 2 ? 2 : 1;
    for(let r = 0; r < reps; r++){ const o = r * 0.45;
      if(style === 'siren') note('sawtooth', [700 * up, 1700 * up, 700 * up], o, 0.42, V * 0.8);
      else if(style === 'bell'){ note('triangle', 1319 * up, o, 0.32, V); note('sine', 2638 * up, o, 0.2, V * 0.35); note('triangle', 1047 * up, o + 0.18, 0.4, V); note('sine', 2094 * up, o + 0.18, 0.25, V * 0.35) }
      else if(style === 'gold'){ [1568, 2093, 2637].forEach((f, k) => note('square', f * up, o + k * 0.07, 0.11, V * 0.6)) }
      else if(style === 'beep') note('square', 1200 * up, o, 0.14, V * 0.7);
      else [0, 0.11, 0.22].forEach(d => note('square', 2000 * up, o + d, 0.07, V * 0.65));
    }
  }catch(e){}
}
export function tone(freq = 1000, dur = 0.12, vol = 0.25){ try{ out(); note('square', freq, 0, dur, vol) }catch(e){} }
export const canNotify = () => typeof window !== 'undefined' && 'Notification' in window;
export const permOf = () => canNotify() ? Notification.permission : 'none';
export async function askPerm(){
  if(!canNotify()) return 'none';
  try{ return await Notification.requestPermission() }catch(e){ return Notification.permission }
}
/* dikhao: notification (ijazat ho to) + vibrate + awaaz; toast hamesha (app khula ho to dikhe) */
export async function notify(m, toast){
  if(!m) return;
  if(toast) toast(m.title);
  try{ if(navigator.vibrate) navigator.vibrate([180, 80, 180]) }catch(e){}
  beep();
  if(permOf() !== 'granted') return;
  const opt = {body: m.body, tag: m.tag, icon: 'icon-192.png', badge: 'favicon.png', vibrate: [180, 80, 180], renotify: true};
  try{
    const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if(reg && reg.showNotification){ await reg.showNotification(m.title, opt); return }
  }catch(e){}
  try{ new Notification(m.title, opt) }catch(e){}
}
