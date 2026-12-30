/* SAMU FX PRIME v1.1.20 — 🎙 बोलो page (user 30 Dec 2026): bolkar order -> padhkar dikhana -> jaanch + app ki raay -> aapka ✓ -> MT5 (PERSONAL FX).
   Mic: Chrome ka SpeechRecognition (muft, Google ka, internet chahiye) — koi Gemini nahi. Na chale (APK / dusra browser) to likhne ka box.
   Order sirf ✓ dabane par. Account: pehle se DEMO (Settings me REAL chuna ho to laal chetavni + dobara puchhna).
   Chart: TradingView widget (aam indicator) + "📺 TradingView app" link — apna login / paid indicator app ke andar nahi chal sakta (TradingView ka niyam). */
import {SPECS} from './symbols.js';
import {bestParse, parseVoice, checkOrder, blocked, judge, voiceOrder, levels, inferKind, inferDir, fixPrice, norm, tvLink, orderLine} from './voice.js';
import {chartCmd, applyCmd, overlays, tvStudies, cfgLine, CH_DEF, pxAt, tapTypes, tapStep} from './voicechart.js';   /* v1.1.22 Exness | TradingView + bolkar chart command */
import {mergeLive, exSvg, agoTxt} from './exchart.js';

const QUICK = [['XAU/USD', '🥇 Gold'], ['USOIL', '🛢 Oil'], ['BTC/USD', '₿ BTC']];
const MARK = {ok: 'pos', warn: 'gold', bad: 'neg'};
/* chart alag box me: har draw par TradingView dobara na khule. v1.1.22: Exness | TradingView switch + toggle chips */
/* v1.1.23 (user photo: "एक ही नज़र में पूरा दिखना चाहिए बोलो और ट्रेडिंग चार्ट"): ek patli line me switch + chips, chart baaki screen bharta hai */
const CHART = `<div class="card" id="voChart"><div class="vochips" id="voChipsRow"><span class="vosw" id="voSw"><button class="chip sm" data-vsrc="ex">📈 Exness</button><button class="chip sm" data-vsrc="tv">TV</button></span><span id="voChips"></span><a class="chip sm" id="voTvApp" href="https://www.tradingview.com/chart/" target="_blank" rel="noopener">📺 app</a></div>
  <div class="voexh" id="voExH"></div>
  <div class="votvw" id="voTvW"><div class="votv" id="voTv"></div><div class="vopop" id="voPop" hidden></div></div></div>`;

export function voInit(D){
  const $ = id => document.getElementById(id), esc = D.esc, now = () => Date.now();
  const V = {kb: false, eng: D.LS.get('voEng', ''), gemBusy: false, recOn: false, heard: '',
    lang: D.LS.get('voLang', 'hi-IN'), say: D.LS.get('voSay', 1) ? 1 : 0, sym: D.LS.get('voSym', '') || D.defSym(), text: '', orders: [], q: null, at: 0,
    an: null, anBusy: false, anT0: 0, anFor: '', rec: null, listening: false, interim: '', edit: -1, sending: false, sent: null, hist: D.LS.get('voHist', []) || [], tvKey: '',
    ch: applyCmd(D.LS.get('voCh', null) || CH_DEF, null), chSay: '', ex: {sym: '', bars: null, barsAt: 0, live: null, err: '', why: '', at: 0, busy: false}, exN: +D.LS.get('voExN', 70) || 70};
  const on = () => $('s-vo') && $('s-vo').classList.contains('on');
  const save = () => { V.hist = V.hist.slice(0, 20); D.LS.set('voHist', V.hist) };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dg = sym => SPECS[sym] ? SPECS[sym].d : 2;

  /* ---------- mic ---------- */
  /* v1.1.22: 🎯 Gemini आवाज़ (VOICE RATE jaisa, key ho to) ya Chrome mic */
  const useGem = () => (V.eng || (D.gem && D.gem.has() ? 'gem' : 'chrome')) === 'gem' && D.gem && D.gem.has() && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function listen(){
    if(V.gemBusy) return;
    if(V.recOn){ stopRec(); return }
    if(useGem()) return gemListen();
    if(V.listening){ try{ V.rec && V.rec.stop() }catch(e){} return }
    if(!SR){ D.toast('इस browser में mic नहीं चलता — नीचे लिखकर ▶ दबाएँ (Chrome में खोलें)'); $('voTxt').focus(); return }
    const r = new SR(); V.rec = r;
    r.lang = V.lang; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;   /* VOICE RATE jaisa: 5 andaaze */
    V.listening = true; V.interim = ''; draw();
    r.onresult = e => {
      const res = e.results[e.results.length - 1];
      if(!res.isFinal){ V.interim = res[0].transcript; const t = $('voHear'); if(t) t.textContent = '🎙 ' + V.interim; return }
      const alts = [...res].map(a => a.transcript);
      V.listening = false; got(alts);
    };
    r.onerror = e => { V.listening = false; D.toast(e.error === 'not-allowed' ? 'Mic की इजाज़त नहीं — Chrome में 🔒 → Microphone → Allow' : e.error === 'no-speech' ? 'कुछ सुनाई नहीं दिया, फिर बोलें' : e.error === 'network' ? 'Mic को internet चाहिए' : 'Mic: ' + e.error); draw() };
    r.onend = () => { if(V.listening){ V.listening = false; if(V.interim) got([V.interim]); else draw() } };
    try{ r.start() }catch(e){ V.listening = false; D.toast('Mic शुरू नहीं हुआ: ' + e.message); draw() }
  }

  /* Gemini: record -> chup hone par (1.3 sec) ya 10 sec / dobara dabane par ruko -> Gemini -> wahi parser + jaanch */
  let mr = null, chunks = [], ac = null, stopT = null, rafT = null;
  async function gemListen(){
    let st;
    try{ st = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}) }
    catch(e){ D.toast('Mic की इजाज़त नहीं — Chrome में 🔒 → Microphone → Allow'); return }
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(m => { try{ return MediaRecorder.isTypeSupported(m) }catch(e){ return false } }) || '';
    chunks = []; mr = mime ? new MediaRecorder(st, {mimeType: mime}) : new MediaRecorder(st);
    mr.ondataavailable = e => { if(e.data && e.data.size) chunks.push(e.data) };
    mr.onstop = () => { st.getTracks().forEach(t => t.stop()); try{ ac && ac.close() }catch(e){} ac = null; clearTimeout(stopT); clearInterval(rafT); V.recOn = false; gemSend(new Blob(chunks, {type: mr.mimeType || mime || 'audio/webm'})) };
    mr.start(); V.recOn = true; V.interim = ''; draw();
    stopT = setTimeout(stopRec, 10000);
    /* chup pehchaan: bolna shuru hone ke baad 1.3 sec shaanti = ruko */
    try{ const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an);
      const buf = new Uint8Array(an.fftSize); let spoke = false, quiet = 0, base = null; const t0 = Date.now();
      rafT = setInterval(() => { an.getByteTimeDomainData(buf); let sum = 0; for(const v of buf){ const x = (v - 128) / 128; sum += x * x } const rms = Math.sqrt(sum / buf.length);
        if(base === null || Date.now() - t0 < 400) base = base === null ? rms : Math.min(base, rms);
        const loud = rms > Math.max(0.02, base * 2.5); if(loud){ spoke = true; quiet = 0 } else if(spoke) quiet += 100;
        if(spoke && quiet >= 1300) stopRec() }, 100) }catch(e){}
  }
  function stopRec(){ try{ if(mr && mr.state === 'recording') mr.stop() }catch(e){} }
  async function gemSend(blob){
    if(!blob || blob.size < 1500){ D.toast('कुछ सुनाई नहीं दिया, फिर बोलें'); draw(); return }
    V.gemBusy = true; draw();
    try{
      const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob) });
      const px = D.pxMap ? await D.pxMap(V.sym).catch(() => ({})) : {};
      const j = await D.gem.ask(b64, (blob.type || 'audio/webm').split(';')[0], px, SPECS[V.sym] ? SPECS[V.sym].n : V.sym);
      V.heard = String((j && j.heard) || '').slice(0, 160);
      const txt = D.gem.text(j);
      V.gemBusy = false;
      if(!txt){ D.toast('Gemini को order / chart command नहीं मिला' + (V.heard ? ': "' + V.heard + '"' : '') + ' — फिर बोलें'); draw(); return }
      got([txt], {heard: V.heard});
    }catch(e){
      V.gemBusy = false; draw();
      D.toast('Gemini नहीं चला (' + String(e.message || e).slice(0, 80) + ') — नीचे "Chrome mic" चुनकर बोलें');
    }
  }

  /* ---------- samajhna + jaanch ---------- */
  async function got(alts, meta = {}){
    alts = alts.filter(Boolean);
    V.heard = meta.heard || '';
    /* v1.1.22: chart command (order kabhi nahi). Kisi bhi andaaze me BUY / SELL + type ho to order wala raasta */
    const anyOrder = alts.some(a => parseVoice(a, V.sym).orders.some(o => o.dir && (o.kind || o.entry > 0)));
    if(!anyOrder){ for(const a of alts){ const c = chartCmd(a); if(c){ chartDo(c, a); return } } }
    const p = bestParse(alts, V.sym);
    V.text = p.text; V.orders = p.orders;
    if(meta.heard){ const hn = norm(meta.heard).replace(/\D+/g, ' '); V.orders.forEach(o => { const ip = o.entry > 0 ? String(Math.floor(o.entry)) : ''; if(ip && !hn.replace(/ /g, '').includes(ip)){ o.pxGuess = true; o.pxFrom = meta.heard; o.pxAlts = [o.entry] } }) } V.sent = null; V.edit = -1; V.an = null; V.at = now();
    if($('voTxt')) $('voTxt').value = p.text;
    if(V.orders[0] && V.orders[0].sym && V.orders[0].sym !== V.sym){ V.sym = V.orders[0].sym; D.LS.set('voSym', V.sym); mountChart() }
    draw();
    if(!V.orders.length){ D.toast('Order समझ नहीं आया — जैसे "gold sell limit 3562" बोलें'); return }
    await recheck();
    speak();
    analyse();
  }
  async function recheck(){
    const sym = V.orders[0] && V.orders[0].sym; if(!sym) { draw(); return }
    try{ V.q = await D.quote(sym) }catch(e){ V.q = null }
    const live = V.q ? (V.q.bid + (V.q.ask || V.q.bid)) / 2 : 0;
    V.orders.forEach(o => { o.miss = o.miss || []; fixPrice(o, live); inferDir(o, live); inferKind(o, live); o.ck = checkOrder(o, V.q, {d: dg(o.sym)}) });
    V.at = now(); draw();
  }
  function speak(){
    const SS = window.speechSynthesis, SU = window.SpeechSynthesisUtterance; if(!V.say || !SS || !SU || !V.orders.length) return;
    try{ const t = V.orders.map(o => `${SPECS[o.sym] ? SPECS[o.sym].n : ''} ${o.dir} ${o.kind}${o.entry > 0 && o.kind !== 'MARKET' ? ' ' + o.entry : ''}`).join(', और ');
      const u = new SU(t); u.lang = 'hi-IN'; u.rate = 1.05; SS.cancel(); SS.speak(u) }catch(e){}
  }
  async function analyse(){
    const o = V.orders[0]; if(!o || !o.sym || !SPECS[o.sym]) return;
    const key = o.sym + V.at; V.anFor = key; V.anBusy = true; V.anT0 = now(); V.an = null; draw();
    const tk = setInterval(() => { const e = $('voAnT'); if(e) e.textContent = ((now() - V.anT0) / 1000).toFixed(0) + ' सेकंड' }, 500);
    let r = null;
    try{ r = await D.analyze(o.sym) }catch(e){ r = {err: e.short || e.message} }
    clearInterval(tk);
    if(V.anFor !== key) return;
    V.anBusy = false; V.an = {r, ms: now() - V.anT0, at: now()}; draw();
  }
  function verdicts(){
    const a = V.an && V.an.r; if(!a) return [];
    if(a.err) return V.orders.map(() => ({mark: 'warn', head: '⚠ App की जाँच नहीं चली', why: [a.err]}));
    const lv = levels(a.b5, now()), live = a.live;
    return V.orders.map(o => judge(o, {B: a.B, atr: lv.atr, hi: lv.hi, lo: lv.lo, live, d: dg(o.sym)}));
  }

  /* ---------- account ---------- */
  const chosen = () => { const A = D.acctList(), p = A.filter(a => D.pick().includes(a.login)); if(p.length) return p; const d = A.find(a => !a.real); return d ? [d] : [] };

  /* ---------- bhejna (sirf ✓ par) ---------- */
  async function send(){
    if(V.sending || V.sent || !V.orders.length) return;
    V.sending = true; draw();
    try{
      await D.accts();
      const L = chosen(); if(!L.length){ D.toast('VPS पर कोई PERSONAL FX खाता online नहीं'); return }
      if(now() - V.at > 120e3){ await recheck(); D.toast('भाव फिर जाँचा — एक बार और देखकर ✓ दबाएँ'); return }   /* 2 min purana = dobara dekho */
      if(V.orders.some(o => blocked(o.ck || []))){ D.toast('❌ वाली जाँच ठीक करें — order नहीं गया'); return }
      await putAll(L, V.orders, V.text);
    }catch(e){ D.toast('Order नहीं गया: ' + (e.message || e)) }
    finally{ V.sending = false; draw() }
  }
  /* bolkar (✓ ke baad) aur chhoo-kar (type dabate hi) — dono yahi. REAL = dobara puchhna */
  async function putAll(L, orders, said){
    const real = L.filter(a => a.real);
    if(real.length && !window.confirm(`🔴🔴 REAL खाता ${real.map(a => a.login).join(', ')} 🔴🔴\n\n${orders.map(o => (SPECS[o.sym] ? SPECS[o.sym].n : '') + ' ' + orderLine(o, dg(o.sym))).join('\n')}\n\nअसली पैसे वाला खाता — फिर भी भेजें?`)) return false;
    const n = now(), batch = 'V' + n.toString(36), keys = [];
    for(const ac of L){
      let i = 0;
      for(const o of orders){
        i++;
        const key = D.orderKey(n + keys.length), body = voiceOrder(o, {name: D.brokerName(o.sym), d: dg(o.sym), now: n, acct: ac, n: keys.length, batch, legs: orders.length, leg: i, said});
        await D.putOrder(key, body);
        keys.push({key, acct: (ac.real ? 'REAL ' : 'DEMO ') + ac.login, line: (SPECS[o.sym] ? SPECS[o.sym].n : '') + ' ' + orderLine(o, dg(o.sym)), st: 'NEW', msg: '', at: n, said});
      }
    }
    V.sent = keys; V.hist = keys.concat(V.hist); save();
    D.toast('✓ MT5 को भेजा'); draw(); watch();
    return true;
  }

  /* ---------- v1.1.24 chhoo-kar order (user: "जहाँ पे मैं टच करूँ वहाँ पे मुझे ऑप्शन पूछे ... उस पर मैं क्लिक करूँ तो सेम ऑर्डर इमीडिएट प्लेस") ---------- */
  const anCache = {sym: '', at: 0, r: null, busy: false};
  async function anFor(sym){
    if(anCache.sym === sym && now() - anCache.at < 90e3 && anCache.r) return anCache.r;
    if(anCache.busy) return null;
    anCache.busy = true;
    try{ const r = await D.analyze(sym); Object.assign(anCache, {sym, at: now(), r}); return r }catch(e){ Object.assign(anCache, {sym, at: now(), r: {err: e.short || e.message}}); return anCache.r }finally{ anCache.busy = false }
  }
  function liveQ(){ const L = V.ex.live; return L && L.b > 0 ? {bid: +L.b, ask: +L.a > 0 ? +L.a : +L.b, src: 'mt5'} : (V.tapQ && V.tapQ.sym === V.sym && now() - V.tapQ.at < 30e3 ? V.tapQ.q : null) }
  function openTap(cx, cy){
    if(V.ch.src !== 'ex' || V.sending) return;
    const svg = $('voTv') && $('voTv').querySelector('svg.exsvg'); if(!svg) return;
    const ds = svg.dataset, m = {hi: +ds.hi, lo: +ds.lo, top: +ds.top, ph: +ds.ph, pw: +ds.pw, w: +ds.w, h: +ds.h};
    const px = pxAt(m, svg.getBoundingClientRect(), cx, cy); if(px == null) return;
    const d = dg(V.sym), lv = levels(V.ex.bars || [], now());
    V.tap = {px: +px.toFixed(d), step: tapStep(lv.atr, d), at: now(), up: (cy - (svg.getBoundingClientRect().top || 0)) < (svg.getBoundingClientRect().height || m.h) / 2};
    drawPop(); exDraw();
    if(!(V.ex.live && V.ex.live.b > 0)){ const sym = V.sym; Promise.resolve(D.quote(sym)).then(q => { if(q){ V.tapQ = {sym, q, at: now()}; if(V.tap) drawPop() } }).catch(() => {}) }
    anFor(V.sym).then(() => { if(V.tap) drawPop() });
  }
  function closeTap(){ V.tap = null; const p = $('voPop'); if(p){ p.hidden = true; p.innerHTML = '' } exDraw() }
  function tapOrder(t){ return {sym: V.sym, dir: t.dir, kind: t.kind, entry: t.kind === 'MARKET' ? null : V.tap.px, sl: null, tp: null, lot: null, miss: [], nums: [], bad: '', pxOk: true} }
  function drawPop(){
    const p = $('voPop'); if(!p) return;
    if(!V.tap){ p.hidden = true; return }
    const q = liveQ(), d = dg(V.sym), T = tapTypes(V.tap.px, q && q.bid, q && q.ask), r = anCache.sym === V.sym ? anCache.r : null, lv = levels(V.ex.bars || [], now());
    const L = chosen(), real = L.some(a => a.real);
    const vd = t => { if(!r || r.err) return null; return judge(tapOrder(t), {B: r.B, atr: lv.atr, hi: lv.hi, lo: lv.lo, live: q ? q.bid : r.live, d}) };
    const MK = {ok: '✅', warn: '⚠', bad: '❌'};
    const where = q ? (V.tap.px > q.ask ? 'बाज़ार से ऊपर' : V.tap.px < q.bid ? 'बाज़ार से नीचे' : 'बाज़ार के भाव पर') : '';
    const head = r && !r.err && r.B ? (r.B.closed ? '⚠ ' + (r.B.big || 'बाज़ार बंद') : `🧠 app: ${r.B.final === 'WAIT' || r.B.even ? 'साफ़ दिशा नहीं' : r.B.dir + ' ' + r.B.conf + '%'}`) : r && r.err ? '⚠ राय नहीं: ' + esc(String(r.err).slice(0, 60)) : '🧠 राय आ रही है…';
    p.hidden = false; p.className = 'vopop ' + (V.tap.up ? 'dn' : 'upp');
    p.innerHTML = `<div class="vopoph"><button class="chip sm" data-tz="-">−</button><b class="vopopx">${(+V.tap.px).toFixed(d)}</b><button class="chip sm" data-tz="+">+</button><small>${where}</small><button class="chip sm" data-tclose aria-label="बंद">✕</button></div>
      <div class="vopopb">${T.map((t, i) => { const v = vd(t); return `<button class="tbtn ${t.dir === 'BUY' ? 'b' : 's'}" data-tt="${i}"${V.sending ? ' disabled' : ''}>${t.dir} ${t.kind}${v ? ` <i>${MK[v.mark]}</i>` : ''}</button>` }).join('')}</div>
      <div class="vopopn">${head} · दबाते ही order → ${L.length ? L.map(a => `<b class="${a.real ? 'neg' : ''}">${a.real ? 'REAL ' : 'DEMO '}${esc(a.login)}</b>`).join(' + ') : '<b class="neg">कोई खाता online नहीं</b>'}${real ? ' (REAL पर दोबारा पूछेगा)' : ''}</div>`;
  }
  async function tapPick(i){
    if(!V.tap || V.sending) return;
    const q = liveQ() || await Promise.resolve(D.quote(V.sym)).catch(() => null), T = tapTypes(V.tap.px, q && q.bid, q && q.ask), t = T[i]; if(!t) return;
    const o = tapOrder(t); o.ck = checkOrder(o, q, {d: dg(V.sym)});
    const bad = o.ck.find(c => c.block); if(bad){ D.toast('❌ ' + bad.t); drawPop(); return }
    V.sending = true; drawPop();
    try{
      await D.accts();
      const L = chosen(); if(!L.length){ D.toast('VPS पर कोई PERSONAL FX खाता online नहीं'); return }
      V.orders = [o]; V.text = 'छूकर: ' + orderLine(o, dg(o.sym)); V.heard = ''; V.an = null; V.at = now(); V.edit = -1; V.sent = null;
      const ok = await putAll(L, [o], V.text);
      if(ok){ closeTap(); const r = anCache.sym === V.sym ? anCache.r : null; if(r && !r.err) V.an = {r, ms: 0, at: now()} }
      else { V.orders = []; V.text = '' }
    }catch(e){ D.toast('Order नहीं गया: ' + (e.message || e)) }
    finally{ V.sending = false; draw(); drawPop() }
  }
  let wT = null;
  async function watch(){
    clearTimeout(wT);
    const P = V.hist.filter(h => h.st === 'NEW' && now() - h.at < 15 * 60e3).slice(0, 8); if(!P.length) return;
    let ch = false;
    for(const h of P){ try{ const j = await D.getOrder(h.key); if(j && j.status && j.status !== h.st){ h.st = j.status; h.msg = String(j.msg || '').slice(0, 140); ch = true } }catch(e){} }
    if(ch){ save(); if(on()) draw() }
    if(V.hist.some(h => h.st === 'NEW' && now() - h.at < 15 * 60e3)) wT = setTimeout(watch, P.some(h => now() - h.at < 60e3) ? 3000 : 15000);
  }

  /* ---------- chart (v1.1.22: Exness | TradingView) ---------- */
  function chartDo(cmds, said){
    const before = V.ch.src;
    V.ch = applyCmd(V.ch, cmds);
    const line = cmds.some(c => c.what === 'sr' || c.what === 'tl') && cmds.some(c => c.act === 'add');
    let note = '';
    if(line && V.ch.src === 'tv'){ V.ch.src = 'ex'; note = ' · line सिर्फ़ Exness chart पर लगती है, इसलिए Exness खोला' }
    if(V.ch.src === 'ex' && cmds.some(c => c.act === 'tf')) note = ' · Exness chart सिर्फ़ 5 मिनट का है, TradingView पर दिखेगा';
    if(V.ch.src === 'tv' && cmds.some(c => c.what === 'ema' && c.n && c.n !== 9)) note = ' · TradingView में EMA की लंबाई नहीं बदल सकते, EMA ' + cmds.find(c => c.what === 'ema').n + ' Exness chart पर दिखेगा';
    V.chSay = '🎙 ' + cmds.map(c => c.say).join(', ') + note;
    D.LS.set('voCh', V.ch);
    if($('voTxt')) $('voTxt').value = said || '';
    D.toast(cmds.map(c => c.say).join(', '));
    if(V.say){ try{ const SS = window.speechSynthesis, SU = window.SpeechSynthesisUtterance; if(SS && SU){ const u = new SU(cmds.map(c => c.say).join(', ')); u.lang = 'hi-IN'; SS.cancel(); SS.speak(u) } }catch(e){} }
    V.tvKey = ''; if(before !== V.ch.src){ V.ex.sym = ''; V.tap = null; const pp = $('voPop'); if(pp) pp.hidden = true }
    mountChart(true);
  }
  function chipsHtml(){
    const c = V.ch, t = (k, on, lab) => `<button class="chip sm${on ? ' on' : ''}" data-vtog="${k}">${lab}</button>`;
    const tf = c.src === 'tv' ? ['1', '5', '15', '60'].map(k => `<button class="chip sm${c.tvTf === k ? ' on' : ''}" data-vtf="${k}">${k === '60' ? '1H' : k + 'm'}</button>`).join('') : '';
    return t('ema', (c.ema || []).length, 'EMA' + ((c.ema || []).length && c.src === 'ex' ? ' ' + c.ema.join('/') : '')) + t('rsi', c.rsi, 'RSI') + (c.src === 'ex' ? t('sr', c.sr, 'S/R') + t('tl', c.tl, 'Trend') : '') + tf
      + (V.chSay ? `<span class="vochsay">${esc(V.chSay)}</span>` : '');
  }
  function mountChart(force){
    const box = $('voTv'); if(!box || !on()) return;
    [...($('voSw') || {children: []}).children].forEach(b => b.classList.toggle('on', b.dataset.vsrc === V.ch.src));
    const a = $('voTvApp'); if(a){ a.href = tvLink(D.tvSym(V.sym)); a.style.display = V.ch.src === 'tv' ? '' : 'none' }
    const ch = $('voChips'); if(ch) ch.innerHTML = chipsHtml();
    if(V.ch.src === 'tv') return mountTv(force);
    if(V.tvKey){ V.tvKey = ''; box.innerHTML = '' }
    if(V.ex.sym !== V.sym){ V.ex = {sym: V.sym, bars: null, barsAt: 0, live: null, err: '', why: '', at: 0, busy: false}; box.innerHTML = '<div class="msg">Exness भाव आ रहे हैं…</div>' }
    exDraw(); exTick(true);
  }
  /* draw ke saath halka: sirf switch / chips; chart tabhi dobara jab pair / source badle */
  function chartSync(){
    if(!on() || !$('voTv')) return;
    if(V.ch.src === 'tv'){ if(!V.tvKey.startsWith(D.tvSym(V.sym) + '|')) mountChart(); return }
    if(V.ex.sym !== V.sym || V.tvKey) mountChart();
  }
  function mountTv(force){
    const box = $('voTv'); if(!box || !on()) return;
    const tvs = D.tvSym(V.sym), st = tvStudies(V.ch), key = tvs + '|' + V.ch.tvTf + '|' + st.join(','); if(!force && V.tvKey === key) return; V.tvKey = key;
    const h = $('voExH'); if(h) h.innerHTML = `<b>${esc(SPECS[V.sym] ? SPECS[V.sym].n : '')}</b> · TradingView`;
    box.innerHTML = '<div class="msg">TradingView chart खुल रहा है…</div><div class="tradingview-widget-container" style="height:100%;width:100%;position:relative"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
    const sc = document.createElement('script');
    sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'; sc.async = true;
    sc.innerHTML = JSON.stringify({autosize: true, symbol: tvs, interval: V.ch.tvTf || '5', timezone: 'Asia/Kolkata', theme: 'dark', style: '1', locale: 'in', backgroundColor: '#0b0b0b',
      gridColor: 'rgba(255,255,255,0.04)', hide_side_toolbar: true, allow_symbol_change: true, save_image: false, calendar: false, studies: st, support_host: 'https://www.tradingview.com'});
    sc.onerror = () => { const m = box.querySelector('.msg'); if(m) m.textContent = 'TradingView नहीं खुला — internet देखें' };
    box.lastChild.appendChild(sc);
  }
  /* Exness: VPS ke Data Feed EA se (Chart 1 jaisa) — live har 3 sec, band candles har minute / nayi candle par */
  async function exTick(force){
    const X = V.ex; if(V.ch.src !== 'ex' || X.busy || !on() || !D.feed) return;
    if(!force && document.visibilityState === 'hidden') return;
    X.busy = true; const sym = V.sym;
    try{
      const st = await D.feed.status(); X.meta = st.meta || X.meta;
      if(!st.ok && !(st.meta && st.meta.at)){ X.err = /Auth/i.test(st.why || '') ? 'auth' : 'off'; X.why = st.why || ''; return }
      const L = await D.feed.live(), q = L ? L[D.feed.key(sym, L)] : null;
      if(sym !== V.sym) return;
      if(!q){ X.err = 'missing'; X.live = null; return }
      X.live = q;
      const f = q.f && q.f['5min'], lastC = X.bars && X.bars.filter(b => !b.live).slice(-1)[0];
      if(!X.bars || Date.now() - X.barsAt > 60e3 || (f && lastC && f[0] * 1000 > lastC.t + 300e3)){
        try{ X.bars = await D.feed.bars(sym); X.barsAt = Date.now(); X.err = '' }catch(e){ if(!X.bars){ X.err = 'nobars'; X.why = e.message } }
      } else X.err = '';
    }catch(e){ X.err = /40[13]/.test(e.message) ? 'auth' : 'off'; X.why = e.message }
    finally{ X.busy = false; X.at = Date.now(); if(sym === V.sym) exDraw() }
  }
  function exDraw(){
    const box = $('voTv'), h = $('voExH'); if(!box || V.ch.src !== 'ex') return;
    const X = V.ex, d = dg(V.sym), nm = SPECS[V.sym] ? SPECS[V.sym].n : V.sym, L = X.live;
    const bars = X.bars ? mergeLive(X.bars, L) : null, fAge = X.meta && X.meta.at ? Date.now() - X.meta.at * 1000 : null;
    if(h) h.innerHTML = `<b>${esc(nm)} · Exness 5m</b>${L && L.b > 0 ? ` <b class="gold">${(+L.b).toFixed(d)}</b>` : ''}${L && L.sp > 0 ? ` <small>spread ${(+L.sp).toFixed(d)}</small>` : ''} <small class="${fAge != null && fAge > 60e3 ? 'neg' : 'pos'}">● ${fAge == null ? '' : fAge > 60e3 ? 'feed रुका · ' + agoTxt(fAge) : 'live · ' + agoTxt(fAge)}</small><span class="vozm"><button type="button" class="chip sm" data-vz="-">−</button><button type="button" class="chip sm" data-vz="+">+</button></span>`;
    if(!bars || !bars.length){
      const why = X.err === 'missing' ? `VPS के Data Feed EA में ${esc(nm)} नहीं है — उसके Inputs में Pairs में जोड़ें, या TradingView चुनें।` : X.err === 'auth' ? 'Firebase ने मना किया — "और" tab → Keys में Firebase Auth डालें।'
        : X.err === 'nobars' ? '5m candles अभी नहीं आईं — थोड़ी देर में अपने आप दिखेंगी।' : X.err ? 'VPS का Data Feed EA अभी Exness भाव नहीं भेज रहा। VPS पर Exness MT5 और Data Feed EA चालू हों। तब तक TradingView चुन सकते हैं।' : 'Exness भाव आ रहे हैं…';
      box.innerHTML = `<div class="msg">${why}</div>`; return;
    }
    const W = box.clientWidth || 380, H = box.clientHeight || 460;
    box.innerHTML = exSvg({bars, bid: L && L.b, ask: L && L.a, W, H, n: V.exN, off: 0, d, sel: null, ov: Object.assign(overlays(bars, V.ch, L && L.b), {tap: V.tap ? V.tap.px : 0})});
    if(V.tap) drawPop();
  }
  setInterval(() => { if(V.ch.src === 'ex' && on()) exTick() }, 3000);

  /* ---------- dikhana ---------- */
  const ST = {NEW: ['EA का इंतज़ार', 'gold'], PLACED: ['MT5 पर लगा', 'pos'], FAILED: ['नहीं लगा', 'neg'], SKIP: ['EA ने नहीं लगाया', 'neg'], STALE: ['देर से पहुँचा', 'neg'], EXPIRED: ['60 मिनट में नहीं भरा, हटा', 'mu'], REPLACED: ['नए order ने जगह ली', 'mu'], CANCELLED: ['Cancel', 'mu']};
  function orderCard(o, i, vd){
    const d = dg(o.sym), n = SPECS[o.sym] ? SPECS[o.sym].n : '?', ck = o.ck || [], bad = blocked(ck);
    const ed = V.edit === i ? `<div class="voed" data-i="${i}">
      <select data-f="dir"><option${o.dir === 'BUY' ? ' selected' : ''}>BUY</option><option${o.dir === 'SELL' ? ' selected' : ''}>SELL</option></select>
      <select data-f="kind">${['LIMIT', 'STOP', 'MARKET'].map(k => `<option${o.kind === k ? ' selected' : ''}>${k}</option>`).join('')}</select>
      <input data-f="entry" inputmode="decimal" placeholder="भाव" value="${o.entry > 0 ? o.entry : ''}">
      <input data-f="sl" inputmode="decimal" placeholder="SL (record)" value="${o.sl > 0 ? o.sl : ''}">
      <input data-f="tp" inputmode="decimal" placeholder="TP (record)" value="${o.tp > 0 ? o.tp : ''}">
      <button class="chip" data-edok="${i}">✓ ठीक</button></div>` : '';
    const v = vd && vd[i];
    return `<div class="card vocard ${o.dir === 'SELL' ? 'sell' : 'buy'}">
      <div class="vobig"><span class="${o.dir === 'SELL' ? 'neg' : 'pos'}">${esc(o.dir || '?')} ${esc(o.kind || '?')}</span> <b>${esc(n)}</b>${o.kind !== 'MARKET' ? ` <b class="vopx">${o.entry > 0 ? (+o.entry).toFixed(d) : '—'}</b>` : ' <small>अभी के भाव पर</small>'}${o.guess ? ' <small>(type अंदाज़ा)</small>' : ''}${o.dirGuess ? ' <small>(BUY / SELL अंदाज़ा)</small>' : ''}</div>
      ${o.sl > 0 || o.tp > 0 ? `<div class="note">SL ${o.sl > 0 ? (+o.sl).toFixed(d) : '—'} · TP ${o.tp > 0 ? (+o.tp).toFixed(d) : '—'} (सिर्फ़ record)</div>` : ''}
      ${o.pxGuess ? `<div class="vopxq">भाव पक्का करें: ${(o.pxAlts || [o.entry]).map(v => `<button class="chip${v === o.entry ? ' on' : ''}" data-vpx="${i}|${v}">हाँ, ${(+v).toFixed(d)}</button>`).join('')}</div>` : ''}
      <ul class="vock">${ck.map(c => `<li class="${c.ok ? 'pos' : c.block ? 'neg' : 'gold'}">${c.ok ? '✓' : c.block ? '❌' : '⚠'} ${esc(c.t)}</li>`).join('')}</ul>
      ${V.anBusy && i === 0 ? `<div class="voan busy">🧠 App जाँच रहा है… <b id="voAnT">0 सेकंड</b></div>` : v ? `<div class="voan ${MARK[v.mark]}"><b>${esc(v.head)}</b>${v.why.length ? '<ul>' + v.why.map(w => `<li>${esc(w)}</li>`).join('') + '</ul>' : ''}${i === 0 && V.an ? `<small>${(V.an.ms / 1000).toFixed(1)} सेकंड में · सिर्फ़ सलाह, फ़ैसला आपका</small>` : ''}</div>` : ''}
      ${bad ? '' : ''}<button class="chip" data-edit="${i}">✎ बदलें</button>${ed}</div>`;
  }
  function draw(){
    const box = $('voBox'); if(!box) return;
    const vd = verdicts(), L = chosen(), real = L.some(a => a.real), bad = V.orders.some(o => blocked(o.ck || []));
    const canSend = V.orders.length && !bad && L.length && !V.sent && !V.sending;
    const acct = L.length ? L.map(a => `<b class="${a.real ? 'neg' : ''}">${a.real ? '🔴 REAL ' : 'DEMO '}${esc(a.login)}</b>`).join(' + ') : '<b class="neg">कोई खाता online नहीं</b>';
    const top = $('voTop'), eng = D.gem && D.gem.has(), g = useGem();
    if(top) top.innerHTML = `
      <div class="card votop">
        <div class="vobar">${QUICK.map(([s, t]) => `<button class="chip sm${V.sym === s ? ' on' : ''}" data-vsym="${s}">${t}</button>`).join('')}${QUICK.some(x => x[0] === V.sym) ? '' : `<button class="chip sm on">${esc(SPECS[V.sym] ? SPECS[V.sym].n : V.sym)}</button>`}<span class="vosp"></span>${eng ? `<button class="chip sm${g ? ' on' : ''}" data-veng="${g ? 'chrome' : 'gem'}" title="आवाज़ कौन समझे">${g ? '🎯 Gemini' : '🎤 Chrome'}</button>` : ''}${g ? '' : `<button class="chip sm" data-vlang="${V.lang === 'hi-IN' ? 'en-IN' : 'hi-IN'}">${V.lang === 'hi-IN' ? 'हिं' : 'En'}</button>`}<button class="chip sm${V.say ? ' on' : ''}" id="voSay">${V.say ? '🔊' : '🔇'}</button><button class="chip sm${V.kb ? ' on' : ''}" id="voKb" title="लिखकर">⌨</button></div>
        <button class="vomic${V.listening || V.recOn ? ' live' : ''}" id="voMic"${V.gemBusy ? ' disabled' : ''}>${V.gemBusy ? '🎯 समझ रहा है…' : V.recOn ? '⏹ बोलिए… (रुकते ही अपने आप)' : V.listening ? '⏹ सुन रहे हैं… (रोकें)' : '🎙 बोलें'}</button>
        <div class="vohear" id="voHear">${V.listening ? '🎙 ' + esc(V.interim || '…') : V.heard ? '🎯 सुना: "' + esc(V.heard) + '"' : V.text ? '✎ ' + esc(V.text) : SR || g ? 'जैसे: "gold sell limit 3562" · "EMA 50 लगाओ"' : '⚠ mic नहीं — ⌨ दबाकर लिखें'}</div>
        ${V.kb ? `<div class="vorow"><input id="voTxt" placeholder="gold buy limit 3540" value="${esc(V.text)}"><button class="chip" id="voGo">▶</button></div>` : `<input id="voTxt" type="hidden" value="${esc(V.text)}"><button id="voGo" hidden></button>`}
      </div>`;
    box.classList.toggle('vosheet', !!V.orders.length);
    box.innerHTML = `
      ${V.orders.length ? '<div class="voshh"><b>🎙 आपका order</b><button class="chip sm" id="voClose" aria-label="बंद">✕</button></div>' : ''}
      ${V.orders.map((o, i) => orderCard(o, i, vd)).join('')}
      ${V.orders.length ? `<div class="card vosend">
        <div class="note" style="margin:0">खाता: ${acct}${real ? ' <b class="neg">— असली पैसे</b>' : ''}</div>
        ${V.sent ? V.sent.map(k => { const s = ST[k.st] || [k.st, '']; return `<div>${esc(k.acct)} · ${esc(k.line)}: <b class="${s[1]}">${esc(s[0])}</b>${k.msg ? `<br><small>${esc(D.hint ? D.hint({status: k.st, msg: k.msg}) || k.msg : k.msg)}</small>` : ''}</div>` }).join('') :
          `<div class="vobtns"><button class="big${real ? ' realb' : ''}" id="voSend"${canSend ? '' : ' disabled'}>${V.sending ? 'भेज रहे हैं…' : bad ? '❌ पहले ठीक करें' : `✓ MT5 में लगाओ${V.orders.length > 1 ? ' (' + V.orders.length + ' order)' : ''}`}</button><button class="chip" id="voCancel">✕ रद्द</button></div>`}
        ${V.sent ? '<button class="chip" id="voNew">🎙 नया order</button>' : ''}
      </div>` : ''}
      `;
    const hb = $('voHistBox'); if(hb) hb.innerHTML = `
      ${V.hist.length ? `<div class="card"><details><summary>पिछले order (${V.hist.length})</summary>${V.hist.slice(0, 20).map(h => { const s = ST[h.st] || [h.st, '']; return `<div class="vohist"><small>${new Date(h.at).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})}</small> ${esc(h.acct)} · ${esc(h.line)} · <b class="${s[1]}">${esc(s[0])}</b>${h.said ? `<br><small>बोला: "${esc(h.said)}"</small>` : ''}</div>` }).join('')}</details></div>` : ''}
      <div class="risk">App की राय सिर्फ़ सलाह है, guarantee नहीं। पहले DEMO पर परखें।</div>`;
    chartSync(); fit();
  }
  /* chart har draw par dobara na bane: box bahar rakho */
  function layout(){
    const s = $('s-vo'); if(!s || $('voBox')) return;
    s.innerHTML = '<div id="voTop"></div>' + CHART + '<div id="voBox"></div><div id="voHistBox"></div>';
  }

  /* chart ki oonchai: mic ke neeche se neeche ki nav tak (ek nazar me dono) */
  let fitH = 0;
  function fit(){
    const tv = $('voTv'); if(!tv || !on()) return;
    const nav = document.getElementById('nav'), navH = nav ? nav.offsetHeight : 62, r = tv.getBoundingClientRect(), y = (window.scrollY || 0) + r.top;
    const h = Math.max(260, Math.round((window.innerHeight || 700) - y - navH - 10));
    if(Math.abs(h - fitH) > 4){ fitH = h; tv.style.height = h + 'px'; if(V.ch.src === 'ex') exDraw() }
  }
  window.addEventListener('resize', () => { fitH = 0; fit() });

  /* ---------- clicks ---------- */
  function bind(){
    const s = $('s-vo'); if(!s || s.dataset.bound) return; s.dataset.bound = '1';
    s.addEventListener('click', async e => {
      const t = e.target;
      if(t.closest('#voMic')){ listen(); return }
      if(t.closest('[data-tclose]')){ closeTap(); return }
      const tz = t.closest('[data-tz]'); if(tz && V.tap){ V.tap.px = +(V.tap.px + (tz.dataset.tz === '+' ? 1 : -1) * V.tap.step).toFixed(dg(V.sym)); drawPop(); exDraw(); return }
      const tt = t.closest('[data-tt]'); if(tt){ tapPick(+tt.dataset.tt); return }
      if(t.closest('#voKb')){ V.kb = !V.kb; draw(); if(V.kb){ const x = $('voTxt'); if(x) x.focus() } return }
      if(t.closest('#voClose')){ V.orders = []; V.an = null; V.sent = null; V.edit = -1; draw(); return }
      const sw = t.closest('[data-vsrc]'); if(sw){ chartDo([{act: 'src', src: sw.dataset.vsrc, say: sw.dataset.vsrc === 'ex' ? 'Exness chart' : 'TradingView chart'}]); return }
      const tg = t.closest('[data-vtog]'); if(tg){ const k = tg.dataset.vtog, on1 = k === 'ema' ? (V.ch.ema || []).length > 0 : !!V.ch[k], NM = {ema: 'EMA', rsi: 'RSI', sr: 'Support / Resistance', tl: 'Trend line'};
        chartDo([{act: on1 ? 'del' : 'add', what: k, say: NM[k] + (on1 ? ' हटाया' : ' लगाया')}]); return }
      const tf = t.closest('[data-vtf]'); if(tf){ chartDo([{act: 'tf', tf: tf.dataset.vtf, say: 'TradingView ' + (tf.dataset.vtf === '60' ? '1 घंटा' : tf.dataset.vtf + ' मिनट')}]); return }
      const z = t.closest('[data-vz]'); if(z){ V.exN = Math.max(24, Math.min(240, Math.round(V.exN * (z.dataset.vz === '+' ? 0.75 : 1.33)))); D.LS.set('voExN', V.exN); exDraw(); return }
      if(t.closest('#voGo')){ const v = $('voTxt').value.trim(); if(v) got([v]); return }
      if(t.closest('#voSend')){ send(); return }
      if(t.closest('#voCancel') || t.closest('#voNew')){ V.orders = []; V.text = ''; V.an = null; V.sent = null; V.edit = -1; draw(); return }
      if(t.closest('#voSay')){ V.say = V.say ? 0 : 1; D.LS.set('voSay', V.say); draw(); return }
      const eg = t.closest('[data-veng]'); if(eg){ V.eng = eg.dataset.veng; D.LS.set('voEng', V.eng); draw(); return }
      const vp = t.closest('[data-vpx]'); if(vp){ const [i, v] = vp.dataset.vpx.split('|'), o = V.orders[+i]; if(o){ o.entry = +v; o.pxGuess = false; o.pxOk = true; o.dirGuess = false; o.dir = o.dirAuto ? '' : o.dir; V.sent = null; await recheck(); analyse() } return }
      const ls = t.closest('[data-vlang]'); if(ls){ V.lang = ls.dataset.vlang; D.LS.set('voLang', V.lang); draw(); return }
      const vs = t.closest('[data-vsym]'); if(vs){ V.sym = vs.dataset.vsym; D.LS.set('voSym', V.sym); V.tap = null; { const pp = $('voPop'); if(pp) pp.hidden = true } mountChart(); V.orders.forEach(o => { o.sym = V.sym }); if(V.orders.length){ await recheck(); analyse() } else draw(); return }
      const edt = t.closest('[data-edit]'); if(edt){ V.edit = V.edit === +edt.dataset.edit ? -1 : +edt.dataset.edit; draw(); return }
      const ok = t.closest('[data-edok]'); if(ok){
        const i = +ok.dataset.edok, o = V.orders[i], w = s.querySelector(`.voed[data-i="${i}"]`); if(!o || !w) return;
        const g = f => w.querySelector(`[data-f="${f}"]`).value.trim(), nb = x => { const v = parseFloat(String(x).replace(',', '.')); return v > 0 ? v : null };
        o.dir = g('dir'); o.kind = g('kind'); o.entry = o.kind === 'MARKET' ? null : nb(g('entry')); o.sl = nb(g('sl')); o.tp = nb(g('tp')); o.guess = false; o.bad = ''; o.dirAuto = false; o.dirGuess = false; o.pxGuess = false; o.pxOk = true;
        o.miss = []; if(!o.dir) o.miss.push('BUY / SELL'); if(o.kind !== 'MARKET' && !(o.entry > 0)) o.miss.push('भाव');
        V.edit = -1; V.sent = null; await recheck(); analyse(); return }
    });
    s.addEventListener('input', e => { if(e.target.id === 'voTxt') V.text = e.target.value });
    /* chhoona: sirf ek ungli ka saaf tap (10px se kam hilna, 450ms se kam) — scroll / zoom / do ungli se kabhi nahi */
    const P = new Map(); let tapT = null;
    s.addEventListener('pointerdown', e => { if(!e.target.closest || !e.target.closest('#voTv')) return; P.set(e.pointerId == null ? 1 : e.pointerId, {x: e.clientX, y: e.clientY, t: now(), multi: P.size > 0}); if(P.size > 1) P.forEach(v => { v.multi = true }) });
    s.addEventListener('pointermove', e => { const v = P.get(e.pointerId == null ? 1 : e.pointerId); if(v && Math.hypot(e.clientX - v.x, e.clientY - v.y) > 10) v.moved = true });
    s.addEventListener('pointercancel', e => { P.delete(e.pointerId == null ? 1 : e.pointerId) });
    s.addEventListener('pointerup', e => { const id = e.pointerId == null ? 1 : e.pointerId, v = P.get(id); P.delete(id); if(!v || v.multi || v.moved || e.isPrimary === false) return;
      if(Math.hypot(e.clientX - v.x, e.clientY - v.y) > 10 || now() - v.t > 450) return;
      if(tapT && now() - tapT < 350) return;   /* double tap = zoom, order nahi */
      tapT = now(); openTap(e.clientX, e.clientY) });
    s.addEventListener('keydown', e => { if(e.target.id === 'voTxt' && e.key === 'Enter'){ const v = e.target.value.trim(); if(v) got([v]) } });
  }
  function show(){ layout(); bind(); draw(); mountChart(true); fitH = 0; setTimeout(fit, 60); D.accts().then(() => { if(on()) draw() }).catch(() => {}); watch() }
  return {_tap: openTap, show, parse: (t, sym) => parseVoice(t, sym || V.sym), _V: V, _got: got, _send: send};
}
