/* SAMU FX PRIME v1.1.20 — 🎙 बोलो page (user 30 Dec 2026): bolkar order -> padhkar dikhana -> jaanch + app ki raay -> aapka ✓ -> MT5 (PERSONAL FX).
   Mic: Chrome ka SpeechRecognition (muft, Google ka, internet chahiye) — koi Gemini nahi. Na chale (APK / dusra browser) to likhne ka box.
   Order sirf ✓ dabane par. Account: pehle se DEMO (Settings me REAL chuna ho to laal chetavni + dobara puchhna).
   Chart: TradingView widget (aam indicator) + "📺 TradingView app" link — apna login / paid indicator app ke andar nahi chal sakta (TradingView ka niyam). */
import {SPECS} from './symbols.js';
import {bestParse, parseVoice, checkOrder, blocked, judge, voiceOrder, levels, inferKind, tvLink, orderLine} from './voice.js';

const QUICK = [['XAU/USD', '🥇 Gold'], ['USOIL', '🛢 Oil'], ['BTC/USD', '₿ BTC']];
const MARK = {ok: 'pos', warn: 'gold', bad: 'neg'};
/* chart alag box me: har draw par TradingView dobara na khule */
const CHART = `<div class="card" id="voChart"><div class="vohd"><b id="voTvH">📈 TradingView</b><a class="chip" id="voTvApp" href="https://www.tradingview.com/chart/" target="_blank" rel="noopener">📺 TradingView app में</a></div>
  <div class="votv" id="voTv"></div>
  <div class="note">आपका अपना TradingView login और MILLIONAIRE NEXUS जैसा paid indicator इस chart में नहीं आ सकता — TradingView किसी app के अंदर इसकी इजाज़त नहीं देता। उसके लिए phone का split screen: ऊपर TradingView app (अपने indicator के साथ), नीचे यह page।</div></div>`;

export function voInit(D){
  const $ = id => document.getElementById(id), esc = D.esc, now = () => Date.now();
  const V = {lang: D.LS.get('voLang', 'hi-IN'), say: D.LS.get('voSay', 1) ? 1 : 0, sym: D.LS.get('voSym', '') || D.defSym(), text: '', orders: [], q: null, at: 0,
    an: null, anBusy: false, anT0: 0, anFor: '', rec: null, listening: false, interim: '', edit: -1, sending: false, sent: null, hist: D.LS.get('voHist', []) || [], tvKey: ''};
  const on = () => $('s-vo') && $('s-vo').classList.contains('on');
  const save = () => { V.hist = V.hist.slice(0, 20); D.LS.set('voHist', V.hist) };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dg = sym => SPECS[sym] ? SPECS[sym].d : 2;

  /* ---------- mic ---------- */
  function listen(){
    if(V.listening){ try{ V.rec && V.rec.stop() }catch(e){} return }
    if(!SR){ D.toast('इस browser में mic नहीं चलता — नीचे लिखकर ▶ दबाएँ (Chrome में खोलें)'); $('voTxt').focus(); return }
    const r = new SR(); V.rec = r;
    r.lang = V.lang; r.interimResults = true; r.maxAlternatives = 4; r.continuous = false;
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

  /* ---------- samajhna + jaanch ---------- */
  async function got(alts){
    const p = bestParse(alts.filter(Boolean), V.sym);
    V.text = p.text; V.orders = p.orders; V.sent = null; V.edit = -1; V.an = null; V.at = now();
    if($('voTxt')) $('voTxt').value = p.text;
    if(V.orders[0] && V.orders[0].sym && V.orders[0].sym !== V.sym){ V.sym = V.orders[0].sym; D.LS.set('voSym', V.sym); mountTv() }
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
    V.orders.forEach(o => { o.miss = o.miss || []; inferKind(o, live); o.ck = checkOrder(o, V.q, {d: dg(o.sym)}) });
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
      const real = L.filter(a => a.real);
      if(real.length && !window.confirm(`🔴🔴 REAL खाता ${real.map(a => a.login).join(', ')} 🔴🔴\n\n${V.orders.map(o => (SPECS[o.sym] ? SPECS[o.sym].n : '') + ' ' + orderLine(o, dg(o.sym))).join('\n')}\n\nअसली पैसे वाला खाता — फिर भी भेजें?`)) return;
      const n = now(), batch = 'V' + n.toString(36), keys = [];
      for(const ac of L){
        let i = 0;
        for(const o of V.orders){
          i++;
          const key = D.orderKey(n + keys.length), body = voiceOrder(o, {name: D.brokerName(o.sym), d: dg(o.sym), now: n, acct: ac, n: keys.length, batch, legs: V.orders.length, leg: i, said: V.text});
          await D.putOrder(key, body);
          keys.push({key, acct: (ac.real ? 'REAL ' : 'DEMO ') + ac.login, line: (SPECS[o.sym] ? SPECS[o.sym].n : '') + ' ' + orderLine(o, dg(o.sym)), st: 'NEW', msg: '', at: n, said: V.text});
        }
      }
      V.sent = keys; V.hist = keys.concat(V.hist); save();
      D.toast('✓ MT5 को भेजा'); draw(); watch();
    }catch(e){ D.toast('Order नहीं गया: ' + (e.message || e)) }
    finally{ V.sending = false; draw() }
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

  /* ---------- chart ---------- */
  function mountTv(force){
    const box = $('voTv'); if(!box || !on()) return;
    const tvs = D.tvSym(V.sym), key = tvs; if(!force && V.tvKey === key) return; V.tvKey = key;
    box.innerHTML = '<div class="msg">TradingView chart खुल रहा है…</div><div class="tradingview-widget-container" style="height:100%;width:100%;position:relative"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
    const sc = document.createElement('script');
    sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'; sc.async = true;
    sc.innerHTML = JSON.stringify({autosize: true, symbol: tvs, interval: '5', timezone: 'Asia/Kolkata', theme: 'dark', style: '1', locale: 'in', backgroundColor: '#0b0b0b',
      gridColor: 'rgba(255,255,255,0.04)', hide_side_toolbar: false, allow_symbol_change: true, save_image: false, calendar: false, studies: ['STD;RSI', 'STD;EMA'], support_host: 'https://www.tradingview.com'});
    sc.onerror = () => { const m = box.querySelector('.msg'); if(m) m.textContent = 'TradingView नहीं खुला — internet देखें' };
    box.lastChild.appendChild(sc);
    const a = $('voTvApp'); if(a) a.href = tvLink(tvs);
  }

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
      <div class="vobig"><span class="${o.dir === 'SELL' ? 'neg' : 'pos'}">${esc(o.dir || '?')} ${esc(o.kind || '?')}</span> <b>${esc(n)}</b>${o.kind !== 'MARKET' ? ` <b class="vopx">${o.entry > 0 ? (+o.entry).toFixed(d) : '—'}</b>` : ' <small>अभी के भाव पर</small>'}${o.guess ? ' <small>(type अंदाज़ा)</small>' : ''}</div>
      ${o.sl > 0 || o.tp > 0 ? `<div class="note">SL ${o.sl > 0 ? (+o.sl).toFixed(d) : '—'} · TP ${o.tp > 0 ? (+o.tp).toFixed(d) : '—'} (सिर्फ़ record)</div>` : ''}
      <ul class="vock">${ck.map(c => `<li class="${c.ok ? 'pos' : c.block ? 'neg' : 'gold'}">${c.ok ? '✓' : c.block ? '❌' : '⚠'} ${esc(c.t)}</li>`).join('')}</ul>
      ${V.anBusy && i === 0 ? `<div class="voan busy">🧠 App जाँच रहा है… <b id="voAnT">0 सेकंड</b></div>` : v ? `<div class="voan ${MARK[v.mark]}"><b>${esc(v.head)}</b>${v.why.length ? '<ul>' + v.why.map(w => `<li>${esc(w)}</li>`).join('') + '</ul>' : ''}${i === 0 && V.an ? `<small>${(V.an.ms / 1000).toFixed(1)} सेकंड में · सिर्फ़ सलाह, फ़ैसला आपका</small>` : ''}</div>` : ''}
      ${bad ? '' : ''}<button class="chip" data-edit="${i}">✎ बदलें</button>${ed}</div>`;
  }
  function draw(){
    const box = $('voBox'); if(!box) return;
    const vd = verdicts(), L = chosen(), real = L.some(a => a.real), bad = V.orders.some(o => blocked(o.ck || []));
    const canSend = V.orders.length && !bad && L.length && !V.sent && !V.sending;
    const acct = L.length ? L.map(a => `<b class="${a.real ? 'neg' : ''}">${a.real ? '🔴 REAL ' : 'DEMO '}${esc(a.login)}</b>`).join(' + ') : '<b class="neg">कोई खाता online नहीं</b>';
    const top = $('voTop'); if(top) top.innerHTML = `
      <div class="card votop">
        <div class="vohd"><b>🎙 बोलकर order</b><span>${QUICK.map(([s, t]) => `<button class="chip${V.sym === s ? ' on' : ''}" data-vsym="${s}">${t}</button>`).join('')}${QUICK.some(x => x[0] === V.sym) ? '' : `<button class="chip on">${esc(SPECS[V.sym] ? SPECS[V.sym].n : V.sym)}</button>`}</span></div>
        <button class="vomic${V.listening ? ' live' : ''}" id="voMic">${V.listening ? '⏹ सुन रहे हैं… (रोकें)' : '🎙 बोलें'}</button>
        <div class="vohear" id="voHear">${V.listening ? '🎙 ' + esc(V.interim || '…') : SR ? 'जैसे: "gold sell limit 3562" · "बाय स्टॉप 58.20" · "बाय लिमिट 3540 और सेल लिमिट 3580"' : '⚠ इस browser में mic नहीं — Chrome में खोलें, या नीचे लिखें'}</div>
        <div class="vorow"><input id="voTxt" placeholder="या यहाँ लिखें: gold buy limit 3540" value="${esc(V.text)}"><button class="chip" id="voGo">▶ समझो</button></div>
        <div class="vorow sm"><button class="chip${V.lang === 'hi-IN' ? ' on' : ''}" data-vlang="hi-IN">हिंदी mic</button><button class="chip${V.lang === 'en-IN' ? ' on' : ''}" data-vlang="en-IN">English mic</button><button class="chip${V.say ? ' on' : ''}" id="voSay">${V.say ? '🔊 पढ़कर सुनाए' : '🔇 चुप'}</button></div>
        <div class="note">Pair न बोलें तो ऊपर चुना pair। Lot, SL, lock / trail PERSONAL FX अपनी चालू Strategy से लगाएगा।</div>
      </div>`;
    box.innerHTML = `
      ${V.orders.map((o, i) => orderCard(o, i, vd)).join('')}
      ${V.orders.length ? `<div class="card vosend">
        <div class="note" style="margin:0">खाता: ${acct}${real ? ' <b class="neg">— असली पैसे</b>' : ''}</div>
        ${V.sent ? V.sent.map(k => { const s = ST[k.st] || [k.st, '']; return `<div>${esc(k.acct)} · ${esc(k.line)}: <b class="${s[1]}">${esc(s[0])}</b>${k.msg ? `<br><small>${esc(D.hint ? D.hint({status: k.st, msg: k.msg}) || k.msg : k.msg)}</small>` : ''}</div>` }).join('') :
          `<div class="vobtns"><button class="big${real ? ' realb' : ''}" id="voSend"${canSend ? '' : ' disabled'}>${V.sending ? 'भेज रहे हैं…' : bad ? '❌ पहले ठीक करें' : `✓ MT5 में लगाओ${V.orders.length > 1 ? ' (' + V.orders.length + ' order)' : ''}`}</button><button class="chip" id="voCancel">✕ रद्द</button></div>`}
        ${V.sent ? '<button class="chip" id="voNew">🎙 नया order</button>' : ''}
      </div>` : ''}
      ${V.hist.length ? `<div class="card"><details><summary>पिछले order (${V.hist.length})</summary>${V.hist.slice(0, 20).map(h => { const s = ST[h.st] || [h.st, '']; return `<div class="vohist"><small>${new Date(h.at).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})}</small> ${esc(h.acct)} · ${esc(h.line)} · <b class="${s[1]}">${esc(s[0])}</b>${h.said ? `<br><small>बोला: "${esc(h.said)}"</small>` : ''}</div>` }).join('')}</details></div>` : ''}
      <div class="risk">App की राय सिर्फ़ सलाह है, guarantee नहीं। पहले DEMO पर परखें।</div>`;
    const h = $('voTvH'); if(h) h.textContent = '📈 TradingView · ' + (SPECS[V.sym] ? SPECS[V.sym].n : '') + ' 5m';
    mountTv();
  }
  /* chart har draw par dobara na bane: box bahar rakho */
  function layout(){
    const s = $('s-vo'); if(!s || $('voBox')) return;
    s.innerHTML = '<div id="voTop"></div><div id="voBox"></div>' + CHART;
  }

  /* ---------- clicks ---------- */
  function bind(){
    const s = $('s-vo'); if(!s || s.dataset.bound) return; s.dataset.bound = '1';
    s.addEventListener('click', async e => {
      const t = e.target;
      if(t.closest('#voMic')){ listen(); return }
      if(t.closest('#voGo')){ const v = $('voTxt').value.trim(); if(v) got([v]); return }
      if(t.closest('#voSend')){ send(); return }
      if(t.closest('#voCancel') || t.closest('#voNew')){ V.orders = []; V.text = ''; V.an = null; V.sent = null; V.edit = -1; draw(); return }
      if(t.closest('#voSay')){ V.say = V.say ? 0 : 1; D.LS.set('voSay', V.say); draw(); return }
      const ls = t.closest('[data-vlang]'); if(ls){ V.lang = ls.dataset.vlang; D.LS.set('voLang', V.lang); draw(); return }
      const vs = t.closest('[data-vsym]'); if(vs){ V.sym = vs.dataset.vsym; D.LS.set('voSym', V.sym); V.orders.forEach(o => { o.sym = V.sym }); if(V.orders.length){ await recheck(); analyse() } else draw(); return }
      const edt = t.closest('[data-edit]'); if(edt){ V.edit = V.edit === +edt.dataset.edit ? -1 : +edt.dataset.edit; draw(); return }
      const ok = t.closest('[data-edok]'); if(ok){
        const i = +ok.dataset.edok, o = V.orders[i], w = s.querySelector(`.voed[data-i="${i}"]`); if(!o || !w) return;
        const g = f => w.querySelector(`[data-f="${f}"]`).value.trim(), nb = x => { const v = parseFloat(String(x).replace(',', '.')); return v > 0 ? v : null };
        o.dir = g('dir'); o.kind = g('kind'); o.entry = o.kind === 'MARKET' ? null : nb(g('entry')); o.sl = nb(g('sl')); o.tp = nb(g('tp')); o.guess = false; o.bad = '';
        o.miss = []; if(!o.dir) o.miss.push('BUY / SELL'); if(o.kind !== 'MARKET' && !(o.entry > 0)) o.miss.push('भाव');
        V.edit = -1; V.sent = null; await recheck(); analyse(); return }
    });
    s.addEventListener('input', e => { if(e.target.id === 'voTxt') V.text = e.target.value });
    s.addEventListener('keydown', e => { if(e.target.id === 'voTxt' && e.key === 'Enter'){ const v = e.target.value.trim(); if(v) got([v]) } });
  }
  function show(){ layout(); bind(); draw(); D.accts().then(() => { if(on()) draw() }).catch(() => {}); watch() }
  return {show, parse: (t, sym) => parseVoice(t, sym || V.sym), _V: V, _got: got, _send: send};
}
