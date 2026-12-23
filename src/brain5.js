/* SAMU FX PRIME v1.0.38 — 🧠 AI BRAIN (purana 5m analysis, naya gola) (user 23 Dec 2026).
   User: "नए रूल्स बहुत सख्त थे। पिछले 24 घंटे में मुझे एक भी पॉजिटिव ट्रेड नहीं मिला" + "जो पहले वाला डाटा था हमारा वही हम रखेंगे" +
         "पहले नए तरीके के डिजाइन से बनाना है" (🧠 gola waisa hi) + "एक गोल सर्कल के ऊपर 6 एआई एजेंट ... उसके ऊपर और एक सर्कल और उसमें एनालिसिस" +
         "अलग अलग कलर ... मेन पॉइंट पर फोकस ... डिंडी मारती लाइट जिस पे ध्यान देना चाहिए".
   Faisla ab wahi purana ⚡ 5m card (pressure.js pressure5, jisse user ne 46 trade liye):
     4 point — 01 chal rahi 5m candle, 02 1-min dabaav (10 candle), 03 pichhli 3 candle (5m), 04 5m EMA20 — CHARON ek disha me (4/4)
     + confidence 75% ya zyada (user ka niyam: "4/4 aur 75% se upar") = पक्का order. Baaki = कमज़ोर order (sirf LIMIT / STOP). WAIT sirf news lock / data nahi.
     Order type (MARKET / LIMIT / STOP) bhaav ki haalat se — neeche dekhein.
     05 Order Flow, 06 RSI(14) = gole me ✓ / ✗ (ulta ho to chamakta), faisla NAHI rokte (pehle bhi nahi rokte the).
     Spread = sirf chetavni chip. Samay ka koi niyam nahi (user 23 Dec).
   Nateeja purane 🧠 brain() jaisa hi object (agents / final / type / levels / why / gates) — card, AUTO, tone, MT5 button, record sab waise hi chalte.
   Pure logic (tests/brain5.test.mjs). */
import {TGT_USD, LOCK_USD, TRAIL_START, TRAIL_STEP, SP_MAX} from './brain.js';

export const B5_VERSION = '1.0.0';
export const B5_CONF = 75, PEND_MIN = 5;
const TF5 = 300e3;
export const AGENTS5 = [
  ['cur', '01', '🕯', '5m Candle'], ['m1', '02', '⏱', '1-min दबाव'], ['l3', '03', '📊', '3 Candle'],
  ['ema', '04', '〰', 'EMA20'], ['of', '05', '💧', 'Order Flow'], ['rsi', '06', '📈', 'RSI']
];
const VOTE = ['cur', 'm1', 'l3', 'ema'];
const NAME = {cur: '5m candle', m1: '1-min दबाव', l3: '3 candle', ema: 'EMA20'};
const side = v => v > 0.05 ? 'BUY' : v < -0.05 ? 'SELL' : '—';
const sgn = d => d === 'BUY' ? 1 : d === 'SELL' ? -1 : 0;

/* p5 = pressure5() + addRealFlow() ka nateeja. sp = spreadOf(), news = {locked} */
export function brain5({p5 = null, b1 = [], sym = '', now = Date.now(), live = 0, per = 1, d = 3, sp = {v: null, src: 'none'}, spDef = 0, news = {}} = {}){
  const A = {}, fx = v => isFinite(v) ? (+v).toFixed(d) : '—';
  if(!p5 || !Array.isArray(p5.parts)){
    const t = '5m candles नहीं मिलीं';
    AGENTS5.forEach(([k]) => { A[k] = {v: '—', t} });
    return out('WAIT', null, null, '', [t], [], {buy: 0, sell: 0}, 0, 0, '', 0, '', []);
  }
  const dir = p5.dir || (p5.score >= 0 ? 'BUY' : 'SELL'), conf = p5.conf || 0;   /* v1.0.38: disha hamesha (user: WAIT ki jagah order) */
  p5.parts.forEach(x => { const s = side(x.v); A[x.k] = {v: s, t: x.t, w: x.w, val: x.v, vote: true, opp: !!(dir && s !== '—' && s !== dir)} });
  const buy = VOTE.filter(k => A[k] && A[k].v === 'BUY').length, sell = VOTE.filter(k => A[k] && A[k].v === 'SELL').length;
  const md = dir, n4 = md === 'BUY' ? buy : sell;
  /* 05 Order flow (jaankari) */
  const of = p5.of, ofs = of && (of.side === 'BUY' || of.side === 'SELL') ? of.side : '';
  const ofOpp = !!(md && ofs && ofs !== md);
  A.of = {v: ofs || '—', t: !of ? 'order flow नहीं मिला' : `${ofs ? ofs + ' ज़्यादा' : 'बराबर'} · ${of.src === 'binance' ? 'असली (Binance)' : 'अंदाज़ा'}${of.why ? ' · ' + of.why : ''}`, opp: ofOpp, ok: !!(md && ofs === md)};
  /* 06 RSI (jaankari) */
  const r = p5.rsi, rz = r && r.zone, rOk = !!(md && r && r.v != null && (md === 'BUY' ? r.v >= 50 && r.v <= 70 : r.v >= 30 && r.v <= 50));
  A.rsi = {v: rz === 'BUY' || rz === 'SELL' ? rz : rz === 'HIGH' ? '70+' : rz === 'LOW' ? '30−' : '—', t: r && r.v != null ? `RSI(14) 5m ${r.v} · ${r.t}` : 'RSI के लिए candles कम', opp: !!(md && r && r.v != null && !rOk), ok: rOk};
  const n6 = n4 + (A.of.ok ? 1 : 0) + (rOk ? 1 : 0);
  const spBad = sp && sp.v != null && sp.v > SP_MAX * TGT_USD / per, locked = !!(news && news.locked);
  const gates = [
    {k: 'n4', ok: n4 === 4, t: `${n4}/4 point ${md || 'किसी तरफ़'} साथ`},
    {k: 'conf', ok: conf >= B5_CONF, t: `Confidence ${conf}% (${B5_CONF}% चाहिए)`},
    {k: 'of', ok: !ofOpp, info: true, t: !of ? 'Order flow नहीं मिला' : `Order flow ${ofs ? ofs + ' ज़्यादा' : 'बराबर'}${ofOpp ? ' (उल्टा)' : ''}`},
    {k: 'rsi', ok: !(A.rsi.opp), info: true, t: r && r.v != null ? `RSI ${r.v}${A.rsi.opp ? ' (साथ नहीं)' : ''}` : 'RSI —'},
    {k: 'sp', ok: !spBad, info: true, t: sp && sp.v != null ? `Spread ${fx(sp.v)}${spBad ? ' ज़्यादा' : ''}` : 'Spread पता नहीं'},
    {k: 'news', ok: !locked, t: locked ? 'News lock' : 'News ठीक'}];
  /* v1.0.38 (user: "वेट की जगह अगर इस तरह से ऑर्डर मिला तो अच्छा रहेगा"): order hamesha. पक्का (q 'ok') = purana niyam 4/4 + 75%; baaki कमज़ोर (q 'weak') */
  const weak = [];
  if(p5.even) weak.push(`दबाव लगभग बराबर (confidence ${conf}%)`);
  if(n4 < 4) weak.push(`4 में से ${n4} point ${md} के साथ · साथ नहीं: ${VOTE.filter(k => !A[k] || A[k].v !== md).map(k => NAME[k]).join(', ')}`);
  if(conf < B5_CONF) weak.push(`confidence ${conf}% (पक्का ${B5_CONF}% से)`);
  const strong = !weak.length, why = [];
  if(locked) why.push('News lock का समय');
  const until = (p5.t0 || Math.floor(now / TF5) * TF5) + TF5;
  if(!locked && now >= until) why.push('5m candle बंद हो गई');
  const go = !why.length;
  /* v1.0.38 (user: "मार्केट की कंडीशन के हिसाब से ... मार्केट ऑर्डर ... या लिमिट ... या स्टॉप ... डायरेक्ट एंट्री एस एल टीपी"):
     x = is 5m candle me disha ki taraf chaal (ATR me).
     पक्का (4/4 + 75%):  x > 1 -> LIMIT 0.35 ATR peeche · x < 0.25 -> STOP (pichhli 3 band 1-min ka high / low tootne par) · beech me -> MARKET
     कमज़ोर:            x > 0.5 -> LIMIT 0.35 ATR peeche · warna STOP (todne par hi entry = bhaav khud pakka kare). MARKET kabhi nahi.
     LIMIT / STOP 5 min me na bhare to rad. SL / TP NAHI (user): MT5 me lagne ke baad PERSONAL FX Strategy 6 ($0.25 lock, trailing, −$2 ulta trade). */
  let type = null, entry = null, ty = '';
  if(go){
    const sg = sgn(dir), px = live > 0 ? live : p5.px, A = p5.atr > 0 ? p5.atr : Math.abs(px) * 0.0005, x = sg * (p5.mvA || 0);
    const c1 = (b1 || []).filter(b => b.t + 60e3 <= now).slice(-3), tk = Math.pow(10, -d);
    const lim = strong ? x > 1 : x > 0.5, stp = strong ? x < 0.25 : !lim;
    if(lim){ type = 'LIMIT'; entry = px - sg * 0.35 * A; ty = `भाव इस candle में ${(Math.round(x * 10) / 10)} ATR भाग चुका · थोड़ा वापस आने पर entry` }
    else if(stp && c1.length){
      const lvl = sg > 0 ? Math.max(...c1.map(b => b.h)) : Math.min(...c1.map(b => b.l)), e = lvl + sg * Math.max(0.05 * A, tk * 2);
      if(sg * (e - px) > Math.max(0.05 * A, tk * 3)){ type = 'STOP'; entry = e; ty = `चाल अभी शुरू नहीं हुई · पिछली 3 मिनट का ${sg > 0 ? 'high' : 'low'} ${fx(lvl)} टूटने पर entry` }
    }
    if(!type && !strong){ type = 'LIMIT'; entry = px - sg * 0.35 * A; ty = 'कमज़ोर signal · थोड़ा वापस आने पर entry' }
    if(!type){ type = 'MARKET'; entry = px; ty = 'चाल चल रही है और ज़्यादा खिंची नहीं · अभी के भाव पर' }
  }
  return out(go ? dir : 'WAIT', entry, type, ty, why, gates, {buy, sell}, n4, n6, md, until, go ? (strong ? 'ok' : 'weak') : '', weak);

  function out(final, entry, type, ty, why, gates, votes, n4, n6, md, until = 0, q = '', weak = []){
    const s = sgn(final), lv = entry != null ? {
      entry: +(+entry).toFixed(d),   /* v1.0.38 user: SL / TP nahi — trade ke baad PERSONAL FX Strategy 6 sambhaalta */
      lockAt: +(entry + s * TRAIL_START / per).toFixed(d), lock: +(entry + s * TGT_USD / per).toFixed(d),
      step: +(TRAIL_STEP / per).toFixed(d + 1), hedge: +(entry - s * LOCK_USD / per).toFixed(d),
      exp: type === 'MARKET' ? until : now + PEND_MIN * 60e3} : null;
    return {v: B5_VERSION, kind: 'p5', at: now, sym, final, type: final === 'WAIT' ? null : type, ty, q, weak, dir: final === 'WAIT' ? md : final,
      waitMin: final === 'WAIT' ? 1 : 0, why, gates, levels: lv, sp, votes, n4, n6, conf: p5 ? p5.conf : 0, even: !!(p5 && p5.even), m: p5 ? p5.m : 0, until,
      agents: AGENTS5.map(([k, no, ic, n]) => ({k, no, ic, n, ...(A[k] || {v: '—', t: ''})}))};
  }
}
