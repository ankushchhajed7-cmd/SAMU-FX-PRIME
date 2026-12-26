/* v1.1.1 🔒 बाज़ार बंद पहचान (user 25 Dec laptop photo: Christmas par app "रुका / data नहीं" dikha raha tha, saaf nahi ki bazaar band hai).
   Forex hafta: New York ke Sunday 17:00 se Friday 17:00 tak khula (DST apne aap, America/New_York se).
   Chhutti: 25 Dec, 1 Jan (NY taareekh) — bazaar band / bahut patla, isliye app WAIT.
   Gold (XAU) aur US OIL: roz NY 17:00–18:00 ek ghante ka break.
   Plus: aakhri band 5m candle 20 min se purani ho (aur bazaar khula hona chahiye) = "data रुका". Banaya hua kuch nahi — sirf ghadi + candle ka samay. */
const NYF = (() => { try{ return new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', month: 'numeric', day: 'numeric', hourCycle: 'h23'}) }catch(e){ return null } })();
const WD = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6};
/* NY ka din / ghanta. Intl na ho to UTC−5 (sardi) maan lo */
export function nyParts(now){
  if(NYF){ const o = {}; NYF.formatToParts(new Date(now)).forEach(p => { o[p.type] = p.value });
    return {wd: WD[o.weekday], h: +o.hour % 24, m: +o.minute, mon: +o.month, day: +o.day} }
  const d = new Date(now - 5 * 3600e3); return {wd: d.getUTCDay(), h: d.getUTCHours(), m: d.getUTCMinutes(), mon: d.getUTCMonth() + 1, day: d.getUTCDate()};
}
const HOL = {'12-25': 'Christmas की छुट्टी', '1-1': 'नए साल की छुट्टी'};
const BREAK = ['XAU/USD', 'USOIL', 'US30'];
export const ALWAYS = ['BTC/USD'];   /* v1.1.3: BTC 24/7 — shani-ravi / chhutti band nahi (sirf data ruka ho to) */
/* {closed, why, short, kind: 'weekend'|'holiday'|'break'|'stale'|''} */
export function marketState(now = Date.now(), sym = '', lastBarT = null, tfMs = 300e3){
  const p = nyParts(now), hol = HOL[p.mon + '-' + p.day];
  const fresh = lastBarT != null && isFinite(lastBarT) && now - (lastBarT + tfMs) <= 20 * 60e3;   /* taaza candle aa rahi = broker khula, chhutti / break ka andaaza chhodo */
  const aw = ALWAYS.includes(sym);
  if(hol && !fresh && !aw) return {closed: true, kind: 'holiday', short: '🔒 बाज़ार बंद', tag: hol, why: `🔒 बाज़ार बंद — ${hol} (New York ${p.day}/${p.mon})। ${p.wd === 5 ? 'फिर हफ़्ते की छुट्टी, सोमवार तड़के (IST करीब 2:30–3:30) खुलेगा।' : 'Broker अगले दिन खोलेगा।'}`};
  const wk = p.wd === 6 || (p.wd === 5 && p.h >= 17) || (p.wd === 0 && p.h < 17);
  if(wk && !aw) return {closed: true, kind: 'weekend', short: '🔒 बाज़ार बंद', tag: 'शनि-रवि की छुट्टी', why: '🔒 बाज़ार बंद — हफ़्ते की छुट्टी (शनिवार-रविवार)। सोमवार तड़के (IST करीब 2:30–3:30) खुलेगा।'};
  if(BREAK.includes(sym) && p.h === 17 && !fresh) return {closed: true, kind: 'break', short: '🔒 बाज़ार बंद', tag: 'रोज़ का 1 घंटे का break', why: '🔒 बाज़ार बंद — gold / oil का रोज़ का 1 घंटे का break। करीब 1 घंटे में खुलेगा।'};
  if(lastBarT != null && isFinite(lastBarT)){
    const age = now - (lastBarT + tfMs);
    if(age > 20 * 60e3){ const m = Math.round(age / 60e3), t = m >= 120 ? Math.round(m / 60) + ' घंटे' : m + ' मिनट';
      return {closed: true, kind: 'stale', short: '🔒 data रुका', tag: 'आख़िरी candle ' + t + ' पुरानी', why: `🔒 आख़िरी candle ${t} पुरानी — बाज़ार बंद है या data feed रुका है। अभी order नहीं।`} }
  }
  return {closed: false, kind: '', short: '', tag: '', why: ''};
}
