/* SAMU FX PRIME v1.1.20 — 🎙 बोलकर order (user 30 Dec 2026).
   User: "मैं जिस point पे बोलूं वहां order लगना चाहिए MT5 में, voice से" +
         "सेल लिमिट, बाय लिमिट या मार्केट ऑर्डर या ... बाय स्टॉप, इस तरह से बोलना है। ... पर्सनल इफेक्ट्स में ऑलरेडी इनबिल्ड है" (SL / TP zaroori nahi) +
         "ऑर्डर लगाने का डिसीजन सही है या गलत ... 1, 2, 4, 5 सेकंड अपना एनालिसिस देंगे ... डिसीजन मेरा रहेगा फाइनल".
   Sab pure (tests/voice.test.mjs): bola hua text -> order(s), jaanch (galat taraf / door bhaav), app ki raay (council se), Firebase order body.
   Koi AI / Gemini nahi: Chrome ka mic text deta hai, samajhna yahan ke niyam karte hain.
   Order wahi purana raasta: /personalfx/orders -> PERSONAL FX. EA apni chalu Strategy ke niyam se trade sambhalta hai (lot, SL, lock, trail).
   EA app ka "sl" / "tp" nahi padhta — bola hua SL / TP sirf record me jaata hai (MT5 par nahi lagta). */
import {SPECS, FX} from './symbols.js';

export const VO_VERSION = '1.0.0';
export const FAR_BLOCK = 0.03, FAR_WARN = 0.01;   /* entry live se 3% door = ❌ (galat suna hoga), 1% = ⚠ */

/* Devanagari ank + Hindi / English ginti -> digits */
const DEV = '०१२३४५६७८९';
const ONES = {zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  'शून्य': 0, 'ज़ीरो': 0, 'जीरो': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'छे': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20, 'पच्चीस': 25, 'तीस': 30,
  'पैंतीस': 35, 'चालीस': 40, 'पैंतालीस': 45, 'पचास': 50, 'पचपन': 55, 'साठ': 60, 'पैंसठ': 65, 'सत्तर': 70, 'पचहत्तर': 75, 'अस्सी': 80, 'पचासी': 85, 'नब्बे': 90, 'पंचानवे': 95};
/* v1.1.22: poori Hindi ginti 0–99 (Chrome kabhi shabd me likhta: "पैंतीस सौ बासठ") */
'शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' ').forEach((w, i) => { ONES[w] = i });
Object.assign(ONES, {'पाँच': 5, 'छः': 6, 'छे': 6, 'छ': 6, 'अड़तीस': 38, 'अडतीस': 38, 'ज़ीरो': 0, 'जीरो': 0});
const VERB = /^(लगा|हटा|कर|दे|रख|डाल|बता|दिखा|निकाल|जोड़|मिटा|चला|बना|भेज|बिठा|सेट|खोल|बंद|ले|LIMIT|STOP|MARKET)$/;
const MULT = {hundred: 100, thousand: 1000, 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'hazar': 1000, 'hajar': 1000, 'sau': 100};

/* text ko ek saaf roop me: chhote akshar, Hindi shabd -> English shabd, ginti -> ank */
export function norm(raw){
  let s = ' ' + String(raw || '').toLowerCase() + ' ';
  s = s.replace(/[०-९]/g, c => DEV.indexOf(c));
  /* v1.1.22 (user video): mic ka kachra — "₹800", "रुपये", "8:40" (samay jaisa), "48 800" (tukde) */
  s = s.replace(/[₹$]/g, ' ').replace(/रुपये|रुपए|रूपए|रुपया|\brupees?\b|\brs\b/g, ' ');
  s = s.replace(/(^|[^\d.:])(\d{1,3}) (\d{3})(?![\d.:])/g, '$1$2$3');
  s = s.replace(/(\d{1,3}):(\d{2})(?!\d)/g, '$1$2');
  /* Chrome kabhi "3,562" likhta: hazaar wala comma hatao (ank,3 ank) */
  s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  s = s.replace(/[,;:!?।|"'()\[\]]/g, ' ');
  const W = [
    [/स्टॉप\s*लॉस|स्टाप\s*लॉस|स्टॉपलॉस|stop\s*loss|stoploss|एस\s*एल|एसएल|\bs\s*l\b|\bsl\b/g, ' SLW '],
    [/टेक\s*प्रॉफिट|take\s*profit|टारगेट|टार्गेट|target|टी\s*पी|टीपी|\bt\s*p\b|\btp\b/g, ' TPW '],
    [/स्टॉप\s*लिमिट|स्टाप\s*लिमिट|stop\s*limit/g, ' STOPLIMIT '],
    [/बाय|बाई|बॉय|बाए|बाइ|खरीदो|खरीद|\bbuy\b|\bby\b|\bbye\b|\bbuyy?\b|\bbai\b|\bboy\b/g, ' BUY '],
    [/सेल|सैल|सेलl|सेलर|बेचो|बेच|\bsell\b|\bsale\b|\bcell\b|\bsel\b|\bsail\b|\bsells\b/g, ' SELL '],
    [/लिमिटेड|लिमिट|लिमिड|लिमट|लिमिट्|लिमीट|\blimit\b|\blimited\b|\blimits\b|\blimet\b/g, ' LIMIT '],
    [/स्टॉप|स्टाप|स्टोप|स्टॉप्|सटॉप|इस्टॉप|\bstop\b|\bstops\b|\bstaap\b|\bstap\b/g, ' STOP '],
    [/मार्केट|मार्किट|मारकेट|मार्कीट|\bmarket\b|\bmarkets\b|\bmarkit\b|\bnow\b|अभी/g, ' MARKET '],
    [/लॉट|लोट|लाट|\blot\b|\blots\b|\blaut\b/g, ' LOTW '],
    [/पॉइंट|पॉईंट|प्वाइंट|दशमलव|\bpoint\b|\bdot\b/g, ' . '],
    [/गोल्ड|सोना|गोल्ड़|\bgold\b|\bxau\s*usd\b|\bxauusd\b|\bxau\b/g, ' G_XAU '],
    [/यूएस\s*ऑयल|यू\s*एस\s*ऑयल|ऑयल|आयल|ऑइल|ऑईल|तेल|क्रूड|\bus\s*oil\b|\busoil\b|\boil\b|\bcrude\b|\bwti\b/g, ' G_OIL '],
    [/बिटकॉइन|बिट\s*कॉइन|बिटकोइन|बीटीसी|बी\s*टी\s*सी|\bbitcoin\b|\bbtc\s*usd\b|\bbtcusd\b|\bbtc\b/g, ' G_BTC '],
    [/यूरो|\beuro\b/g, ' C_EUR '], [/पाउंड|पौंड|\bpound\b|\bgbp\b/g, ' C_GBP '], [/येन|\byen\b|\bjpy\b/g, ' C_JPY '],
    [/डॉलर|डालर|\bdollar\b|\busd\b/g, ' C_USD '], [/फ्रैंक|स्विस|\bfranc\b|\bswiss\b|\bchf\b/g, ' C_CHF '],
    [/कैनेडियन|कनाडा|\bcad\b|\bcanadian\b/g, ' C_CAD '], [/ऑसी|ऑस्ट्रेलियन|\baussie\b|\baud\b/g, ' C_AUD '], [/कीवी|\bkiwi\b|\bnzd\b/g, ' C_NZD '],
    [/और|\baur\b|\band\b|\bphir\b|फिर|तथा|साथ में/g, ' AND ']];
  for(const [re, to] of W) s = s.replace(re, to);
  /* ginti ke shabd -> ank (sirf jahan poore shabd hon) */
  const tk = s.split(/\s+/).filter(Boolean), out = [];
  let cur = null, tot = 0;
  const flush = () => { if(cur !== null || tot){ out.push(String(tot + (cur || 0))); cur = null; tot = 0 } };
  for(let x = 0; x < tk.length; x++){
    const w = tk[x];
    /* "लगा दो", "हटा दो", "कर दो" — yahan "दो" ginti nahi (user ka video: "laga dena") */
    if(w === 'दो' && x > 0 && VERB.test(tk[x - 1])){ flush(); out.push(w); continue }
    if(w in ONES){ cur = (cur || 0) + ONES[w]; continue }
    /* "48 हज़ार 800", "35 सौ 62": ank ke baad hazaar / sau, aur uske baad chhota ank */
    if(/^\d+$/.test(w) && (tk[x + 1] in MULT)){ cur = (cur || 0) + +w; continue }
    if(/^\d+$/.test(w) && (cur !== null || tot) && +w < 100 * (tot ? 10 : 1) && (tot || cur >= 100)){ cur = (cur || 0) + +w; continue }
    if(w in MULT){ const m = MULT[w]; if(m === 1000){ tot = (tot + (cur || 1)) * 1000; cur = null } else cur = (cur || 1) * 100; continue }
    flush(); out.push(w);
  }
  flush();
  /* "3562 . 5" -> "3562.5" ; "3562.5" waisa hi */
  return out.join(' ').replace(/(\d)\s*\.\s*(\d)/g, '$1.$2').replace(/(\d)\.(?!\d)/g, '$1').replace(/(^|\s)\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
}

/* forex pair do currency shabd se (EUR + USD -> EUR/USD) */
function pairOf(tok){
  if(tok.includes('G_XAU')) return 'XAU/USD';
  if(tok.includes('G_OIL')) return 'USOIL';
  if(tok.includes('G_BTC')) return 'BTC/USD';
  const c = tok.filter(t => t.startsWith('C_')).map(t => t.slice(2));
  if(c.length >= 2){ const a = c[0] + '/' + c[1], b = c[1] + '/' + c[0]; if(SPECS[a]) return a; if(SPECS[b]) return b }
  for(const t of tok){ const u = t.toUpperCase().replace(/[^A-Z]/g, ''); if(u.length === 6){ const p = u.slice(0, 3) + '/' + u.slice(3); if(FX.includes(p)) return p } }
  return null;
}

const num = t => /^\d+(\.\d+)?$/.test(t) ? +t : null;

/* ek hissa ("SELL LIMIT 3562 SLW 3575") -> order. sym = pehle se chuna pair (na bola ho to) */
const FILL = new Set(['se', 'से', 'पे', 'पर', 'pe', 'par', 'at', '@', 'पर', 'भाव', 'rate', 'price', 'प्राइस', 'रेट', 'का', 'की', 'ka', 'ki', 'वाला', 'wala']);
function parseOne(tok, sym){
  const o = {sym, dir: '', kind: '', entry: null, sl: null, tp: null, lot: null, miss: [], bad: '', nums: []};
  let ki = -1;
  for(let i = 0; i < tok.length; i++){
    const t = tok[i], nx = num(tok[i + 1]);
    if(t === 'BUY' || t === 'SELL'){ if(!o.dir) o.dir = t }
    else if(t === 'STOPLIMIT') o.bad = 'stoplimit';
    else if(t === 'LIMIT' || t === 'STOP' || t === 'MARKET'){ if(!o.kind){ o.kind = t; ki = i } }
    else if(t === 'SLW'){ if(nx !== null){ o.sl = nx; i++ } }
    else if(t === 'TPW'){ if(nx !== null){ o.tp = nx; i++ } }
    else if(t === 'LOTW'){ const pv = num(tok[i - 1]); if(pv !== null && pv < 10) o.lot = pv; else if(nx !== null){ o.lot = nx; i++ } }
    else { const v = num(t); if(v !== null && tok[i + 1] !== 'LOTW') o.nums.push({v, i}) }
  }
  /* bhaav: LIMIT / STOP ke theek pehle wala ank ("₹800 se limit" = 800), warna uske baad wala, warna pehla */
  if(o.nums.length){
    let pick = null;
    if(ki >= 0){
      for(let j = ki - 1; j >= 0 && ki - j <= 4; j--){ const n = o.nums.find(x => x.i === j); if(n){ pick = n; break } if(!FILL.has(tok[j])) break }
      if(!pick) pick = o.nums.find(x => x.i > ki) || null;
    }
    o.entry = (pick || o.nums[0]).v;
  }
  o.nums = o.nums.map(x => x.v);
  if(!o.kind && o.dir) o.kind = o.entry !== null ? '' : 'MARKET';
  if(o.kind === 'MARKET') o.entry = null;
  if(!o.sym) o.miss.push('pair');
  if(!o.dir) o.miss.push('BUY / SELL');
  if(!o.kind) o.miss.push('LIMIT / STOP / MARKET');
  if(o.kind && o.kind !== 'MARKET' && !(o.entry > 0)) o.miss.push('भाव');
  return o;
}

/* poora bola hua text -> 1 ya 2 order (jaise "gold buy limit 3540 aur sell limit 3580").
   Pair ek baar bola ho to dono par. Na bola ho to defSym (abhi chuna hua pair). */
export function parseVoice(raw, defSym = null){
  const n = norm(raw), tok = n.split(' ').filter(Boolean);
  const sym = pairOf(tok) || defSym;
  /* hisse: AND par, ya jab doosri baar BUY / SELL aaye */
  const parts = []; let cur = [];
  for(const t of tok){
    if(t === 'AND'){ if(cur.length) parts.push(cur); cur = []; continue }
    if((t === 'BUY' || t === 'SELL') && cur.some(x => x === 'BUY' || x === 'SELL')){ parts.push(cur); cur = [] }
    cur.push(t);
  }
  if(cur.length) parts.push(cur);
  const L = parts.map(p => parseOne(p, sym)).filter(o => o.dir || o.kind || o.entry !== null || o.bad);
  /* "AND" ke baad sirf SL / TP bola ho to pichhle order ka */
  const out = [];
  for(const o of L){
    const last = out[out.length - 1];
    if(last && !o.dir && !o.kind && o.entry === null && !o.bad){ if(o.sl !== null) last.sl = o.sl; if(o.tp !== null) last.tp = o.tp; if(o.lot !== null) last.lot = o.lot; continue }
    out.push(o);
  }
  out.forEach(o => { o.miss = []; if(!o.sym) o.miss.push('pair'); if(!o.dir) o.miss.push('BUY / SELL'); if(!o.kind) o.miss.push('LIMIT / STOP / MARKET'); if(o.kind && o.kind !== 'MARKET' && !(o.entry > 0)) o.miss.push('भाव') });
  return {text: String(raw || ''), norm: n, orders: out.slice(0, 2), more: out.length > 2};
}

/* Chrome ke kai andaaze (alternatives) me se jo sabse poora samjha jaaye */
export function bestParse(alts, defSym){
  let best = null;
  for(const a of alts || []){
    const p = parseVoice(a, defSym), sc = p.orders.length ? p.orders.reduce((s, o) => s - o.miss.length * 10 - (o.bad ? 5 : 0), 0) + p.orders.length : -100;
    if(!best || sc > best.sc) best = Object.assign(p, {sc});
  }
  return best;
}

/* v1.1.22 (user video: "8:40 ₹800 se limit laga dena" BTC 48,728 par): bhaav bazaar se 3% se door ho to
   bole hue ankon se sabse paas ka poora bhaav banao — chhota ank = bazaar ke aakhri ank (800 -> 48,800), tukde jodo (48 + 800 -> 48,800).
   Andaaza o.pxGuess = true: page aapse "हाँ" lete bina order nahi bhejta. */
export function fixPrice(o, live){
  if(!o || o.kind === 'MARKET' || !(o.entry > 0) || !(live > 0) || o.pxOk) return o;
  if(Math.abs(o.entry - live) / live <= FAR_BLOCK) return o;
  const nums = (o.nums && o.nums.length ? o.nums : [o.entry]).filter(v => v > 0), C = [];
  const add = (v, why) => { if(v > 0 && isFinite(v) && Math.abs(v - live) / live <= FAR_BLOCK && !C.some(c => Math.abs(c.v - v) < 1e-9)) C.push({v, why}) };
  const tail = v => { const ip = Math.floor(v), k = String(ip).length; for(const m of [Math.pow(10, k), Math.pow(10, k + 1)]){ if(m <= v) continue; add(Math.round((live - v) / m) * m + v, 'तुरंत') } };
  tail(o.entry);
  nums.forEach(v => tail(v));
  for(let i = 0; i + 1 < nums.length; i++){ const a = nums[i], b = nums[i + 1]; add(+('' + a + b), 'जोड़'); if(b < 1000 && Number.isInteger(b)) add(a * 1000 + b, 'जोड़') }
  if(!C.length) return o;
  C.sort((x, y) => Math.abs(x.v - live) - Math.abs(y.v - live));
  const first = C.find(c => Math.abs(c.v - live) / live <= FAR_WARN) || C[0];
  o.pxFrom = o.entry; o.entry = first.v; o.pxGuess = true; o.pxAlts = C.slice(0, 3).map(c => c.v);
  return o;
}
/* BUY / SELL na bola, sirf "limit" / "stop": bazaar ke neeche LIMIT = BUY, upar = SELL; STOP ulta */
export function inferDir(o, live){
  if(!o || o.dir || !(o.entry > 0) || !(live > 0) || (o.kind !== 'LIMIT' && o.kind !== 'STOP')) return o;
  const below = o.entry < live;
  o.dir = o.kind === 'LIMIT' ? (below ? 'BUY' : 'SELL') : (below ? 'SELL' : 'BUY'); o.dirGuess = true; o.dirAuto = true;
  o.miss = o.miss.filter(m => m !== 'BUY / SELL');
  return o;
}

/* type na bola ("gold sell 3562"): abhi ke bhaav se andaaza — upar SELL = LIMIT, neeche SELL = STOP (BUY ulta) */
export function inferKind(o, live){
  if(o.kind || !(o.entry > 0) || !(live > 0) || !o.dir) return o;
  const up = o.entry > live;
  o.kind = o.dir === 'SELL' ? (up ? 'LIMIT' : 'STOP') : (up ? 'STOP' : 'LIMIT'); o.guess = true;
  o.miss = o.miss.filter(m => m !== 'LIMIT / STOP / MARKET');
  return o;
}

export const kindHi = k => ({MARKET: 'MARKET (अभी के भाव पर)', LIMIT: 'LIMIT', STOP: 'STOP'}[k] || k);
export const orderLine = (o, d = 2) => `${o.dir} ${o.kind}${o.kind !== 'MARKET' && o.entry > 0 ? ' @ ' + (+o.entry).toFixed(d) : ''}`;

/* jaanch: order lagne layak hai? q = {bid, ask, src: 'mt5' | 'td' | ''} (Exness feed ho to sabse sahi).
   [{ok, block, t}] — block = ❌ order nahi jaayega */
export function checkOrder(o, q, {d = 2, minD = 0} = {}){
  const R = [], add = (ok, t, block = false) => R.push({ok, block: !ok && block, t});
  if(o.pxGuess) add(false, `भाव का अंदाज़ा: बोला "${o.pxFrom}" → ${(+o.entry).toFixed(d)} (बाज़ार के पास) — सही हो तो नीचे "हाँ" दबाएँ, वरना ✎ से ठीक करें`, true);
  if(o.dirGuess) add(false, `BUY / SELL नहीं बोला — भाव बाज़ार से ${o.dir === (o.kind === 'LIMIT' ? 'BUY' : 'SELL') ? 'नीचे' : 'ऊपर'} है, इसलिए ${o.dir} ${o.kind} माना`);
  if(o.bad === 'stoplimit') add(false, 'STOP LIMIT अभी PERSONAL FX नहीं लेता — "buy stop" / "sell stop" या "buy limit" / "sell limit" बोलें', true);
  if(o.miss.length) add(false, 'समझ नहीं आया: ' + o.miss.join(', ') + ' — दोबारा बोलें या ✎ से भरें', true);
  if(o.sym && !SPECS[o.sym]) add(false, 'ये pair app में नहीं', true);
  const live = q && q.bid > 0 ? (o.dir === 'BUY' ? (q.ask || q.bid) : q.bid) : 0;
  const src = q && q.src === 'mt5' ? 'Exness भाव' : 'app का भाव (Exness feed नहीं)';
  if(!(live > 0)) add(o.kind === 'MARKET', o.kind === 'MARKET' ? 'अभी का भाव नहीं मिला — MARKET EA के भाव पर लगेगा' : 'अभी का भाव नहीं मिला — LIMIT / STOP की तरफ़ नहीं जाँच पाए', o.kind !== 'MARKET');
  if(live > 0 && o.kind !== 'MARKET' && o.entry > 0){
    const far = Math.abs(o.entry - live) / live;
    if(far > FAR_BLOCK) add(false, `भाव ${(+o.entry).toFixed(d)} अभी के ${live.toFixed(d)} से ${(far * 100).toFixed(1)}% दूर — शायद गलत सुना, ✎ से ठीक करें`, true);
    else if(far > FAR_WARN) add(false, `भाव अभी के ${live.toFixed(d)} से ${(far * 100).toFixed(1)}% दूर है — भरने में देर लग सकती है`);
    const up = o.entry > live + minD, dn = o.entry < live - minD;
    const need = o.kind === 'LIMIT' ? (o.dir === 'BUY' ? 'dn' : 'up') : (o.dir === 'BUY' ? 'up' : 'dn');
    const ok = need === 'up' ? up : dn;
    const want = need === 'up' ? 'ऊपर' : 'नीचे';
    add(ok, ok ? `${o.dir} ${o.kind} सही तरफ़: भाव ${live.toFixed(d)} से ${want} (${src})` :
      `${o.dir} ${o.kind} का भाव अभी के ${live.toFixed(d)} से ${want} होना चाहिए — ${o.kind === 'LIMIT' ? (o.dir === 'BUY' ? 'ऊपर वाला BUY = "buy stop"' : 'नीचे वाला SELL = "sell stop"') : (o.dir === 'BUY' ? 'नीचे वाला BUY = "buy limit"' : 'ऊपर वाला SELL = "sell limit"')} (${src})`, true);
  }
  const ref = o.kind === 'MARKET' ? live : o.entry;
  if(ref > 0 && o.sl > 0){ const ok = o.dir === 'BUY' ? o.sl < ref : o.sl > ref; add(ok, ok ? `SL ${(+o.sl).toFixed(d)} सही तरफ़` : `SL ${(+o.sl).toFixed(d)} गलत तरफ़ (${o.dir} का SL entry से ${o.dir === 'BUY' ? 'नीचे' : 'ऊपर'} होता है)`, true) }
  if(ref > 0 && o.tp > 0){ const ok = o.dir === 'BUY' ? o.tp > ref : o.tp < ref; add(ok, ok ? `TP ${(+o.tp).toFixed(d)} सही तरफ़` : `TP ${(+o.tp).toFixed(d)} गलत तरफ़ (${o.dir} का TP entry से ${o.dir === 'BUY' ? 'ऊपर' : 'नीचे'} होता है)`, true) }
  if(o.sl > 0 || o.tp > 0) add(true, 'बोला हुआ SL / TP सिर्फ़ record में — MT5 पर PERSONAL FX अपनी Strategy के नियम से संभालेगा');
  if(o.lot > 0) add(true, `बोला हुआ lot ${o.lot} सिर्फ़ record में — lot EA का (dashboard LOT SIZE, सीमा AppMaxLot)`);
  return R;
}
export const blocked = R => R.some(r => r.block);

/* app ki raay (sirf salaah): council ka faisla + level. ctx = {B (council), atr (5m), hi, lo (pichhle ~1 ghante ke 5m high / low), live, d}.
   -> {mark: 'ok' | 'warn' | 'bad', head, why: [..]} */
export function judge(o, {B = null, atr = 0, hi = 0, lo = 0, live = 0, d = 2} = {}){
  const why = [], f = v => (+v).toFixed(d);
  if(!B) return {mark: 'warn', head: '⚠ App की जाँच नहीं चली', why: ['Data नहीं मिला — फ़ैसला अपनी आँख से करें']};
  if(B.closed) return {mark: 'warn', head: '⚠ ' + (B.big || 'बाज़ार बंद'), why: [B.sub || 'अभी भाव नहीं चल रहा']};
  const opp = o.dir === 'BUY' ? 'SELL' : 'BUY', bd = B.final === 'WAIT' || B.even ? '' : B.dir;
  const strong = B.q === 'ok', g = (B.groups || []).filter(x => x.v === 'BUY' || x.v === 'SELL');
  const gtxt = g.length ? g.map(x => `${x.name} ${x.v === 'BUY' ? '▲' : '▼'}`).join(' · ') : '';
  let mark = 'warn', head = '';
  const isLim = o.kind === 'LIMIT';
  if(!bd){ head = '⚠ बाज़ार अभी साफ़ दिशा में नहीं'; why.push('App के ग्रुप बँटे हुए हैं — न BUY, न SELL पक्का') }
  else if(bd === o.dir){ mark = strong ? 'ok' : 'warn'; head = strong ? `✅ साथ है — app भी ${bd} (${B.conf}%)` : `⚠ साथ है पर कमज़ोर — app ${bd} (${B.conf}%)` }
  else if(isLim){ head = `⚠ अभी की चाल ${bd} — आपका ${o.dir} LIMIT भरने के लिए भाव पहले ${o.dir === 'SELL' ? 'ऊपर' : 'नीचे'} आना चाहिए`; why.push(`भरने की उम्मीद है, पर भरने के बाद ${o.dir} की ओर पलटेगा ये अभी पक्का नहीं`) }
  else { mark = 'bad'; head = `❌ उल्टा — app अभी ${bd} कह रहा है (${B.conf}%), आपका ${o.dir}` }
  if(gtxt) why.push('ग्रुप: ' + gtxt);
  /* level: LIMIT / STOP ka bhaav kahaan hai */
  if(o.kind !== 'MARKET' && o.entry > 0 && live > 0 && atr > 0){
    const dist = Math.abs(o.entry - live) / atr;
    if(dist > 4){ why.push(`Entry अभी के भाव से ${dist.toFixed(1)} ATR (5m) दूर — 60 मिनट में न भरे तो EA हटा देगा`); if(mark === 'ok') mark = 'warn' }
    else why.push(`Entry अभी के भाव से ${dist.toFixed(1)} ATR (5m) दूर`);
    if(isLim && o.dir === 'SELL' && hi > 0) why.push(o.entry >= hi ? `${f(o.entry)} पिछले ~1 घंटे के high ${f(hi)} के ऊपर — रुकने की अच्छी जगह` : `${f(o.entry)} पिछले ~1 घंटे के high ${f(hi)} से नीचे — high तक जाकर पलटे तो भरेगा, बीच में`);
    if(isLim && o.dir === 'BUY' && lo > 0) why.push(o.entry <= lo ? `${f(o.entry)} पिछले ~1 घंटे के low ${f(lo)} के नीचे — रुकने की अच्छी जगह` : `${f(o.entry)} पिछले ~1 घंटे के low ${f(lo)} से ऊपर — low से पहले, बीच में`);
    if(o.kind === 'STOP' && o.dir === 'BUY' && hi > 0) why.push(o.entry > hi ? `${f(o.entry)} high ${f(hi)} के ऊपर — टूटने पर entry` : `${f(o.entry)} high ${f(hi)} से नीचे — टूटने से पहले ही भर जाएगा`);
    if(o.kind === 'STOP' && o.dir === 'SELL' && lo > 0) why.push(o.entry < lo ? `${f(o.entry)} low ${f(lo)} के नीचे — टूटने पर entry` : `${f(o.entry)} low ${f(lo)} से ऊपर — टूटने से पहले ही भर जाएगा`);
  }
  const lk = (B.gates || []).find(x => x.k === 'news'); if(lk && !lk.ok){ why.push('News का समय — झटका आ सकता है'); if(mark === 'ok') mark = 'warn' }
  const sp = (B.gates || []).find(x => x.k === 'sp'); if(sp && !sp.ok) why.push(sp.t);
  return {mark, head, why: why.slice(0, 5)};
}

/* Firebase order body (PERSONAL FX ka purana app raasta). "live" NAHI bhejte: aap Exness ka bhaav bolte hain,
   EA use khiskaye nahi (AppAlignToBroker sirf live mile to chalta). batch = ek hi baar bole 2 order saath rahein. */
export function voiceOrder(o, {name, d = 2, now = Date.now(), acct = null, n = 0, batch = '', legs = 1, leg = 1, said = ''}){
  const body = {id: now + n, pair: name, type: o.dir + o.kind, entry: o.kind === 'MARKET' ? 0 : +(+o.entry).toFixed(d), at: now, exp: 0, status: 'NEW',
    src: 'SAMU FX PRIME 🎙', strat: 'VOICE', batch: batch || 'V' + now.toString(36), leg, legs, q: 'voice'};
  if(o.sl > 0) body.sl = +(+o.sl).toFixed(d);
  if(o.tp > 0) body.tp = +(+o.tp).toFixed(d);
  if(o.lot > 0) body.lotSaid = +o.lot;
  if(said) body.said = String(said).slice(0, 120);
  if(acct) body.acct = acct.login;
  return body;
}

/* pichhle ~1 ghante ke 5m high / low + ATR(14) */
export function levels(b5, now = Date.now(), n = 12){
  const c = (b5 || []).filter(b => b.t + 300e3 <= now);
  if(c.length < 15) return {hi: 0, lo: 0, atr: 0};
  const L = c.slice(-n), hi = Math.max(...L.map(b => b.h)), lo = Math.min(...L.map(b => b.l));
  const tr = c.slice(-15).map((b, i, a) => i ? Math.max(b.h - b.l, Math.abs(b.h - a[i - 1].c), Math.abs(b.l - a[i - 1].c)) : b.h - b.l).slice(1);
  return {hi, lo, atr: tr.reduce((s, x) => s + x, 0) / tr.length};
}

/* TradingView app / site pe usi pair ka chart (app installed ho to Android app khulta hai) */
export const tvLink = tvs => 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(tvs);
