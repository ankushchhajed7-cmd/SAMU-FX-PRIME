/* SAMU FX PRIME v1.1.14 — 💧 ऑर्डर फ्लो · BTC 5m page ka chalana (user 29 Dec 2026). v1.1.18: net na mile to 2:00 tak phir koshish, 6 Binance pate.
   🔍 ANALYSIS: pehla minute chal raha ho to 1:00 par jawab; 1:00–2:00 me turant; uske baad WAIT (der).
   🤖 AUTO: har 5m candle ke 1:00 par apne aap (app khulte hi hamesha BAND, purane AUTO jaisa). 🔔 TONE: wahi purana button / awaaz.
   Data: Binance BTCUSDT spot (data-api.binance.vision, na mile to api.binance.com) — bina key. Spread / Exness bhaav: MT5 Data Feed chalu ho to.
   Paper trade har signal par apne aap; nateeja Binance ki 1-second candles se. MT5: sirf button + confirm, sirf DEMO, PERSONAL FX v11.33+ (Strategy 9). */
import {parseK, mergeK, slot, minutes, analyse, settle, OFR, M1, M5, M15, H1} from './orderflow.js';
import {liveHtml, resultHtml, checksHtml, recordHtml, bgLine, hm, mmss} from './orderflowui.js';
import {newsLock} from './news.js';

/* v1.1.18: zyada Binance pate (ek na mile to agla). Sab bina key, wahi /api/v3 */
export const HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com', 'https://api1.binance.com', 'https://api2.binance.com', 'https://api3.binance.com', 'https://api4.binance.com'];
/* v1.1.18 (user: "फ़ोन बंद होने पर ये एरर आ रहा है, बाइनेंस तक नहीं पहुंचा"): net na mile to ruk-ruk kar phir koshish.
   k = kitni baar fail -> agli koshish kitne ms baad (2, 3, 5, 8, 10, 10 … sec) */
export const retryGap = k => [2000, 3000, 5000, 8000][k] || 10000;
/* jaanch kyon chhooti — record me chhota sa kaaran (phone par asli wajah pata chale) */
export function missWhy({online, hidden, msg}){
  return (online === false ? 'net बंद' : /HTTP/.test(msg || '') ? 'Binance ' + ((/HTTP (\d+)/.exec(msg) || [])[1] || 'मना') : /नहीं आया/.test(msg || '') ? 'देर से जवाब' : /पूरा नहीं/.test(msg || '') ? 'data अधूरा' : 'जुड़ नहीं पाए') + (hidden ? ' · स्क्रीन बंद' : '');
}
export const SEND_TILL = 150e3, EA_MIN = 11.33, SP_DEF = 6.4;
/* EA ka version Strategy 9 jaanta hai? (purana EA is order ko aam order samajh leta — isliye button band) */
export const eaOk = a => !!(a && (a.flow === true || parseFloat(a.ea) >= EA_MIN));
/* order body: PERSONAL FX Strategy 9. at = Binance ki ghadi se theek kiya samay */
export function flowOrder({a, px, now, acct, n = 0}){
  return {id: now + n, pair: 'BTCUSD', type: a.dir + 'MARKET', entry: 0, live: +(+px).toFixed(2), at: now, exp: 0, status: 'NEW', src: 'SAMU FX PRIME 💧', strat: 'OFLOW', tf: 5, batch: 'F' + now.toString(36), leg: 1, legs: 1,
    sld: +a.sld.toFixed(2), sl: 0, tp: 0, q: 'ok', ofb: +a.buy.toFixed(1), n5: a.n, acct: acct ? acct.login : undefined};
}
/* bhaav signal ke baad kitna chal chuka: bhejna abhi theek hai? */
export function sendWhy(a, px, now){
  if(!a || a.final === 'NO') return 'सिग्नल नहीं';
  if(now > a.t0 + SEND_TILL) return 'समय निकल गया';
  const s = a.dir === 'BUY' ? 1 : -1, mv = s * (px - a.px);
  return mv > OFR.lockAt ? 'भाव आगे निकल गया' : mv < -a.sld * 0.6 ? 'भाव SL की तरफ़ जा चुका' : '';
}

export function ofInit(D){
  const $ = id => document.getElementById(id), LS = D.LS;
  const O = {auto: false, armed: 0, done: 0, busy: false, err: '', a: null, exn: null, m1: [], off: 0, offAt: 0, host: 0, liveAt: 0, liveErr: 0, ok: false, sent: null, prov: null, m15: [], h1: [], ctxAt: 0,
    rec: LS.get('ofRec', []), log: LS.get('ofLog', []), mt5: LS.get('ofMt5', []), wake: null, setAt: 0, rkey: '', okey: ''};
  const now = () => Date.now() + O.off, vis = () => document.visibilityState === 'visible', on = () => $('s-of').classList.contains('on') && vis();
  const save = () => { LS.set('ofRec', O.rec.slice(0, 500)); LS.set('ofLog', O.log.slice(0, 300)); LS.set('ofMt5', O.mt5.slice(0, 100)) };

  async function bn(path, ms = 6000){
    let last = null; const t = Date.now();
    for(let k = 0; k < HOSTS.length; k++){ if(k && Date.now() - t > 14e3) break;   /* ek call 14 sec se zyada nahi */
      const h = (O.host + k) % HOSTS.length, ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
      try{ const r = await fetch(HOSTS[h] + '/api/v3/' + path, {cache: 'no-store', signal: ac.signal}); if(!r.ok) throw new Error('Binance HTTP ' + r.status); const j = await r.json(); O.host = h; return j }
      catch(e){ last = e && e.name === 'AbortError' ? new Error(`Binance ${Math.round(ms / 1000)} sec में नहीं आया`) : e }finally{ clearTimeout(tm) } }
    throw new Error(last && /HTTP|नहीं आया/.test(last.message) ? last.message : 'Binance तक नहीं पहुँचे');
  }
  /* ms tak ruko; net wapas aaye ya screen chalu ho to turant uth jao */
  const nap = ms => new Promise(res => { let tm = 0; const f = () => { clearTimeout(tm); window.removeEventListener('online', f); document.removeEventListener('visibilitychange', g); res() }, g = () => { if(vis()) f() };
    tm = setTimeout(f, ms); window.addEventListener('online', f); document.addEventListener('visibilitychange', g) });
  const kl = async (iv, limit, x = '') => parseK(await bn(`klines?symbol=BTCUSDT&interval=${iv}&limit=${limit}${x}`));
  /* phone ki ghadi aage-peeche ho to Binance ke samay se theek */
  async function clock(){ if(O.offAt && Date.now() - O.offAt < 600e3) return; try{ const a = Date.now(), j = await bn('time', 4000), b = Date.now(); if(j && j.serverTime > 0){ O.off = Math.round(j.serverTime - (a + b) / 2); O.offAt = b } }catch(e){} }

  /* ---------- live ---------- */
  async function live(force){
    if(O.lv || (!force && Date.now() - O.liveAt < 3000)) return; O.lv = true; O.liveAt = Date.now();
    try{ await clock(); const t0 = slot(now()), need = !O.m1.length || O.m1[O.m1.length - 1].t < t0 - M1 || O.m1.length < 110; O.m1 = mergeK(O.m1, await kl('1m', need ? 150 : 6)); O.ok = true; O.liveErr = '' }
    catch(e){ O.ok = false; O.liveErr = e.message }finally{ O.lv = false }
    if(on()) drawLive();
  }
  function drawLive(){
    const n = now(), t0 = slot(n), R = minutes(O.m1, t0, n), last = O.m1[O.m1.length - 1];
    $('ofLive').innerHTML = O.m1.length ? liveHtml(R, last && last.c) + (O.liveErr ? `<div class="note ofrc">🔄 Binance से फिर जुड़ रहे हैं, ऊपर आख़िरी मिला data है (${hm(last.t + M1)} तक)।</div>` : '') : `<div class="note">${O.liveErr ? '⚠ ' + D.esc(O.liveErr) + ' — internet देखें' : 'Binance से BTC का data ला रहे हैं…'}</div>`;
    const st = $('ofSt'); st.textContent = O.ok ? '● live · Binance' : O.liveErr ? '○ फिर जुड़ रहे हैं…' : '…'; st.className = 'src' + (O.ok ? ' onl' : '');
  }

  /* ---------- jaanch ---------- */
  async function exness(){
    try{ const x = await Promise.race([D.feedBtc(), new Promise(r => setTimeout(() => r(null), 1500))]); return x && x.bid > 0 ? x : null }catch(e){ return null }
  }
  /* 1m + 15m + 1h candles + Exness bhaav (pehla minute pakka band hone tak) */
  async function fetchAll(t0){
    await clock();
    let m1 = null, ex = null, m15 = null, h1 = null;
    for(let k = 0; k < 5; k++){
      const q = await Promise.all([kl('1m', 150), m15 || kl('15m', 100), h1 || kl('1h', 100), k ? ex : exness()]); [m1, m15, h1, ex] = q; O.m1 = mergeK(O.m1, m1);
      if(m1.some(x => x.t === t0) && m1.some(x => x.t >= t0 + M1)) return {m1, m15, h1, ex};   /* pehla minute pakka band */
      if(k === 4) throw new Error('पहले मिनट का data पूरा नहीं आया'); await new Promise(r => setTimeout(r, 1200));
    }
  }
  async function run(t0, why){
    if(O.busy) return; O.busy = true; O.err = ''; O.errT0 = 0; O.tries = 0; O.tryWhy = ''; O.armed = 0; O.done = t0; draw();
    try{
      /* v1.1.18: ek baar net na mile to jaanch nahi chhodni — 2:00 (entry ki hadd) tak ruk-ruk kar phir koshish */
      let F = null; const end = t0 + OFR.late - 4000;
      for(;;){
        try{ F = await fetchAll(t0); break }
        catch(e){ if(now() + retryGap(O.tries) > end) throw e; O.tryWhy = e && e.message || ''; O.tries++; draw(); if(on()) drawLive(); await nap(retryGap(O.tries - 1)) }
      }
      const {m1, m15, h1, ex} = F;
      const n = now(), px = m1[m1.length - 1].c, L = newsLock('BTC/USD', D.news().ev || [], n);
      const a = analyse({m1, m15: m15.filter(x => x.t + M15 <= n), h1: h1.filter(x => x.t + H1 <= n), t0, px, sp: ex && ex.sp > 0 ? ex.sp : SP_DEF, news: {locked: L.locked, ok: D.news().ok}});
      if(!a) throw new Error('candles कम आईं');
      a.at = n; a.late = n > t0 + OFR.late; if(a.late) a.final = 'NO';
      O.a = a; O.exn = ex; O.sent = null; O.host0 = O.host;
      if(!a.late || !O.log.some(l => l.t0 === t0)){ O.log = [{t0, at: n, dir: a.dir, f: a.final, n: a.n, fl: Math.round(a.dir === 'BUY' ? a.buy : 100 - a.buy), c: a.checks.map(c => c.ok ? 1 : 0), late: a.late ? 1 : 0}, ...O.log.filter(l => l.t0 !== t0)] }
      if(a.final !== 'NO'){
        if(!O.rec.some(e => e.t0 === t0)) O.rec.unshift({t0, at: n, dir: a.dir, e: a.entry, sld: a.sld, sp: a.sp, px: a.px, fl: +(a.dir === 'BUY' ? a.buy : 100 - a.buy).toFixed(1), vr: +a.vr.toFixed(2), res: '', pnl: 0});
        D.signal(`BTC ${a.final}`, {title: `💧 BTC ${a.final} · ऑर्डर फ्लो 5/5`, body: `पहला मिनट ${a.checks[0].v} · ${hm(t0 + SEND_TILL)} तक MT5 पर भेज सकते हैं`, tag: 'sfp-of'});
        D.accts();
      }
      save();
    }catch(e){
      O.err = e && e.message || 'नहीं चला'; O.errT0 = t0; O.errHid = !vis(); O.errOff = navigator.onLine === false; O.a = null;
      if(!O.log.some(l => l.t0 === t0)){ O.log = [{t0, at: now(), f: 'ERR', w: missWhy({online: !O.errOff, hidden: O.errHid, msg: O.err}), tr: O.tries, c: []}, ...O.log]; save() }
    }
    finally{ O.busy = false; draw(); drawLive(); drawRec() }
    if(O.a && O.a.t0 === t0 && O.a.final !== 'NO' && on()) $('ofRes').scrollIntoView({behavior: 'smooth', block: 'center'});   /* BUY / SELL + MT5 button saamne */
  }
  function press(){
    const n = now(), t0 = slot(n), el = n - t0; D.unlock();
    if(O.busy) return;
    if(el < M1 + 1000){ O.armed = t0; O.a = null; O.err = ''; draw(); D.toast('⏳ पहला मिनट पूरा होते ही जवाब'); return }
    run(t0, 'btn');
  }

  /* ---------- paper nateeja (1-second) ---------- */
  async function settleAll(){
    const P = O.rec.filter(e => !e.res); if(!P.length || O.st) return; O.st = true; let ch = false;
    try{ for(const e of P.slice(0, 4)){
      const n = now(); if(n < e.at + 4000) continue;
      let B = [], s = e.at, r = null;
      for(let k = 0; k < 8; k++){ const L = await kl('1s', 1000, '&startTime=' + s); const C = L.filter(x => x.t + 1000 <= now()); B = B.concat(C); r = settle(e, B); if(!r.open || L.length < 1000) break; s = L[L.length - 1].t + 1000 }
      if(r && !r.open){ e.res = r.res; e.pnl = +r.pnl.toFixed(2); e.x = +r.x.toFixed(2); e.end = r.at; ch = true }
      else if(n > e.t0 + 7 * 864e5){ e.res = 'NA'; ch = true }
    } }catch(err){}finally{ O.st = false }
    if(ch){ save(); if(on()) drawRec() }
  }

  /* ---------- MT5 (sirf DEMO, sirf button) ---------- */
  const demos = () => { const A = D.acctList(), p = A.filter(x => !x.real && D.pick().includes(x.login)), d = p.length ? p : A.filter(x => !x.real).slice(0, 1); return d };
  function btn(){
    const a = O.a, n = now(), last = O.m1[O.m1.length - 1], w = a ? sendWhy(a, last ? last.c : a.px, n) : '';
    if(O.sent) return {can: false, t: '🚀 MT5 पर भेजा ✓'}; if(w) return {can: false, t: '⏱ ' + w};
    const d = demos(); if(!d.length) return {can: false, t: 'DEMO खाता online नहीं'};
    if(!d.some(eaOk)) return {can: false, t: 'पहले EA v11.33 लगाएँ'};
    return {can: true, t: `🚀 MT5 डेमो पर भेजो · ${mmss(a.t0 + SEND_TILL - n)}`};
  }
  function mt5Line(){
    if(O.sent) return O.sent.map(k => { const o = O.mt5.find(x => x.key === k) || {}; return `${D.esc(o.acct || '')}: <b class="${o.st === 'PLACED' || o.pl > 0 ? 'pos' : /FAILED|SKIP|STALE/.test(o.st || '') || o.pl < 0 ? 'neg' : ''}">${D.esc(o.say || 'EA का इंतज़ार')}</b>` }).join('<br>');
    const d = demos(); if(!d.length) return 'VPS पर DEMO खाते में PERSONAL FX चालू हो तभी भेज सकते हैं।';
    const old = d.filter(x => !eaOk(x)); return old.length === d.length ? `इस खाते पर EA v${D.esc(d[0].ea || 'पुराना')} है। Strategy 9 के लिए chart पर PERSONAL FX v11.33 लगाएँ।` : 'खाता: ' + d.filter(eaOk).map(x => 'DEMO ' + D.esc(x.login)).join(', ') + ' · SL और ट्रेल EA लगाएगा';
  }
  async function send(){
    const a = O.a; if(!a || O.sent || O.sending) return; O.sending = true;
    try{
      await D.accts(); const b = btn(); if(!b.can){ D.toast(b.t); draw(); return }
      const L = demos().filter(eaOk), last = O.m1[O.m1.length - 1].c;
      if(!confirm(`🚀 BTCUSD ${a.dir} · 0.01 lot · MARKET\n\nखाता: ${L.map(x => 'DEMO ' + x.login).join(', ')}\nSL: $${(a.sld * OFR.lot).toFixed(2)} · +$${(OFR.lockAt * OFR.lot).toFixed(2)} पर +$${(OFR.lock * OFR.lot).toFixed(2)} पक्का, फिर ट्रेल\n\nभेजें?`)) return;
      const n = now(), w = sendWhy(a, last, n); if(w){ D.toast('नहीं भेजा: ' + w); return }
      const keys = [];
      for(const ac of L){ const key = D.orderKey(n + keys.length), body = flowOrder({a, px: last, now: n, acct: ac, n: keys.length}); await D.putOrder(key, body); keys.push(key); O.mt5.unshift({key, t0: a.t0, at: n, dir: a.dir, acct: 'DEMO ' + ac.login, st: 'NEW', say: 'EA का इंतज़ार'}) }
      O.sent = keys; save(); D.toast('🚀 गया — BTC ' + a.dir); draw(); O.mt5At = 0; watchMt5();
    }catch(e){ D.toast('Order नहीं गया: ' + (e.message || e)) }finally{ O.sending = false }
  }
  const SAY = {NEW: 'EA का इंतज़ार', PLACED: 'MT5 पर लगा', SKIP: 'EA ने नहीं लगाया', FAILED: 'नहीं लगा', STALE: 'देर से पहुँचा, नहीं लगा'};
  async function watchMt5(){
    const P = O.mt5.filter(o => (o.st === 'NEW' || o.st === 'PLACED') && now() - o.at < 2 * 864e5); if(!P.length || O.mw) return; O.mw = true; let ch = false;
    try{ for(const o of P.slice(0, 6)){ const j = await D.getOrder(o.key); if(!j){ if(now() - o.at > 3600e3){ o.st = 'GONE'; o.say = 'जानकारी नहीं मिली'; ch = true } continue }
      if(j.status && j.status !== o.st){ o.st = j.status; ch = true; if(j.status === 'CLOSED'){ o.pl = +j.pl; o.say = j.res === 'LOCK' ? 'नफ़ा लॉक पर बंद' : j.res === 'SL' ? 'SL लगा' : j.res === 'CANDLE BAND' ? 'candle बंद पर निकला' : 'बंद: ' + (j.res || '') } else o.say = (SAY[j.status] || j.status) + (j.msg && j.status !== 'PLACED' ? ' · ' + String(j.msg).slice(0, 90) : '') } } }catch(e){}finally{ O.mw = false }
    if(ch){ save(); if(on()){ draw(); drawRec() } }
  }

  /* ---------- dikhana ---------- */
  function draw(){
    const n = now(), t0 = slot(n), b = O.a && O.a.final !== 'NO' ? btn() : {can: false, t: ''};
    const kind = O.busy ? 'busy' : O.err ? 'err' : O.armed && O.armed === t0 ? 'wait1' : O.a ? 'a' : 'idle', ring = D.ringing();
    const V = {kind, a: O.a, err: O.err, errT0: O.errT0, errHid: O.errHid, errOff: O.errOff, auto: O.auto, tries: O.tries, tryWhy: O.tryWhy, shift: O.a && O.exn ? O.exn.bid - O.a.px : 0, exn: O.exn, canSend: b.can, btn: b.t, mt5: mt5Line(), ring};
    $('ofRes').innerHTML = resultHtml(V); $('ofChk').innerHTML = kind === 'a' ? checksHtml(O.a) : ''; O.rkey = kind + (O.a ? O.a.t0 : '') + ring + b.can + !!O.sent + O.auto;
    tickUI();
  }
  function drawRec(){ const op = [...$('ofRec').querySelectorAll('details')].map(d => d.open); $('ofRec').innerHTML = recordHtml(O.rec, O.mt5, O.log); [...$('ofRec').querySelectorAll('details')].forEach((d, i) => { d.open = !!op[i] }) }
  function tickUI(){
    const n = now(), t0 = slot(n), el = n - t0, i = Math.floor(el / M1);
    $('ofTime').textContent = `${hm(t0)} – ${hm(t0 + M5)}`;
    $('ofPh').innerHTML = [0, 1, 2, 3, 4].map(k => `<i class="${k === 0 ? 'f' : ''}"><u style="width:${k < i ? 100 : k === i ? (el - i * M1) / M1 * 100 : 0}%"></u></i>`).join('');
    $('ofPt').textContent = el < M1 ? `पहला मिनट: ${mmss(M1 - el)} बाकी` : `candle के ${mmss(M5 - el)} बाकी`;
    const nx = el < M1 ? t0 + M1 : t0 + M5 + M1, nt = $('ofNx'); nt.style.display = O.auto ? '' : 'none'; if(O.auto) $('ofNxT').textContent = mmss(nx - n);
    { const g = bgLine({auto: O.auto, ...D.bg()}), e = $('ofBg'); if(e.textContent !== g.t){ e.textContent = g.t; e.className = 'ofbg ' + g.c } e.style.display = g.t ? '' : 'none' }
    const l1 = $('ofLeft1'); if(l1) l1.textContent = mmss(M1 - el); const l2 = $('ofLeft2');
    if(l2 && O.a){ const e = O.a.t0 + SEND_TILL - n; l2.textContent = e > 0 ? mmss(e) + ' तक' : 'समय निकल गया' }
    if(O.a && O.a.final !== 'NO'){ const b = btn(), m = $('ofMt5'); if(m){ m.textContent = b.t; m.disabled = !b.can } }
  }
  function autoUI(){ const b = $('ofAuto'); b.classList.toggle('on', O.auto); b.textContent = O.auto ? '🤖 AUTO चालू' : '🤖 AUTO बंद'; tickUI() }
  function setAuto(x){
    if(O.auto === x) return; O.auto = x;
    if(x){ D.unlock(); const n = now(), t0 = slot(n); if(n - t0 > 90e3) O.done = Math.max(O.done, t0); D.toast('🤖 AUTO चालू — हर 5 मिनट candle के पहले मिनट के बाद जाँच') } else D.toast('🤖 AUTO बंद');
    D.autoChanged(); autoUI();
  }
  function tick(){
    const n = now(), t0 = slot(n), el = n - t0;
    if((O.auto || O.armed === t0) && !O.busy && O.done < t0 && el >= M1 + 1200 && el < OFR.late) run(t0, 'auto');
    if(O.armed && O.armed < t0){ O.armed = 0; if(on()) draw() }
    if(Date.now() - O.setAt > 10e3){ O.setAt = Date.now(); settleAll(); if(O.auto || on()) watchMt5() }
    if(!on()) return;
    live(); tickUI(); const k = (O.busy ? 'busy' : O.err ? 'err' : O.armed && O.armed === t0 ? 'wait1' : O.a ? 'a' : 'idle') + (O.a ? O.a.t0 : '') + D.ringing() + (O.a && O.a.final !== 'NO' ? btn().can : false) + !!O.sent; if(k + O.auto !== O.rkey) draw();
  }

  $('ofGo').onclick = press; $('ofAuto').onclick = () => setAuto(!O.auto);
  $('ofRes').addEventListener('click', e => { if(e.target.closest('#ofMt5')) send() });
  $('ofRec').addEventListener('click', e => { if(e.target.closest('#ofCsv')) D.csv('order flow record', O.rec.map(r => ({samay: new Date(r.at).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata'}), disha: r.dir, entry: r.e, sl_doori: r.sld, spread: r.sp, flow: r.fl, volume_guna: r.vr, nateeja: r.res, bahar: r.x || '', usd_001: r.res && r.res !== 'NA' ? +(r.pnl * OFR.lot).toFixed(2) : ''}))) });
  /* v1.1.18: net wapas aaye ya screen chalu ho to live data turant (purana data dikhta rahta hai) */
  window.addEventListener('online', () => { O.liveAt = 0; if(on()) live(true) });
  document.addEventListener('visibilitychange', () => { if(vis() && $('s-of').classList.contains('on')){ live(true); draw() } });
  setInterval(tick, 1000);
  return {show(){ draw(); drawRec(); drawLive(); autoUI(); live(true); D.accts() }, auto: () => O.auto, start(){ setAuto(true) }, stop(){ if(O.auto) setAuto(false) }, _: O, run, press};
}
