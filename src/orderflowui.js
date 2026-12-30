/* SAMU FX PRIME v1.1.14 — 💧 ऑर्डर फ्लो page ka HTML (pure). Hisaab orderflow.js me, chalana orderflowpage.js me. */
import {OFR, ofStats} from './orderflow.js';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const IST = {timeZone: 'Asia/Kolkata'};
export const hm = t => new Date(t).toLocaleTimeString('en-IN', {...IST, hour: 'numeric', minute: '2-digit', hour12: true}).replace(/\b(am|pm)\b/i, x => x.toUpperCase());
export const dhm = t => new Date(t).toLocaleDateString('en-IN', {...IST, day: 'numeric', month: 'short'}) + ' ' + hm(t);
export const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
const px = v => Number.isFinite(v) ? v.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}) : '—';
const bt = v => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
export const usd = v => (v >= 0 ? '+$' : '−$') + Math.abs(v).toFixed(2);

/* live order flow: 5 minute ki pattiyan. R = minutes(). Hamesha BUYERS baayi taraf, SELLERS daayi taraf (user, 29 Dec 2026) */
export function liveHtml(R, price){
  const T = R.reduce((a, r) => a + r.tot, 0), B = R.reduce((a, r) => a + r.buy, 0), mx = Math.max(1e-9, ...R.map(r => Math.max(r.buy, r.sell))), f = R[0], bp = T > 0 ? B / T * 100 : null;
  const row = r => `<div class="ofr${r.i === 1 ? ' one' : ''}${r.st === 'next' ? ' nx' : ''}"><span class="ofm">${r.i}${r.st === 'now' ? '<i></i>' : ''}</span><span class="ofn">${r.tot ? bt(r.buy) : ''}</span>`
    + `<span class="ofb b"><i style="width:${(r.buy / mx * 100).toFixed(1)}%"></i></span><span class="ofb s"><i style="width:${(r.sell / mx * 100).toFixed(1)}%"></i></span><span class="ofn r">${r.tot ? bt(r.sell) : ''}</span>`
    + `<b class="${r.pct == null ? '' : r.pct >= OFR.flow ? 'pos' : r.pct <= 100 - OFR.flow ? 'neg' : ''}">${r.pct == null ? '—' : r.pct >= 50 ? Math.floor(r.pct + 1e-9) + '% ▲' : Math.floor(100 - r.pct + 1e-9) + '% ▼'}</b></div>`;
  return `<div class="oftot"><span class="pos">बायर्स ${bp == null ? '—' : bp.toFixed(0) + '%'}</span><b>$${px(price)}</b><span class="neg">सेलर्स ${bp == null ? '—' : (100 - bp).toFixed(0) + '%'}</span></div>
   <div class="ofsplit" role="img" aria-label="पूरी candle: बायर्स ${bp == null ? 0 : bp.toFixed(0)}%"><i class="b" style="width:${bp == null ? 50 : bp}%"></i><i class="s" style="width:${bp == null ? 50 : 100 - bp}%"></i></div>
   <div class="ofr hd"><span class="ofm">मिनट</span><span class="ofn">BTC</span><span class="ofh b">बायर्स</span><span class="ofh s">सेलर्स</span><span class="ofn r">BTC</span><b>ज़ोर</b></div>
   ${R.map(row).join('')}`;
}

/* v1.1.17 (user: "मोबाइल की स्क्रीन बंद है तो भी जब भी मैच होगा तब मुझे ऑटो टोन सुनाई देना चाहिए"): button ke neeche ek line — tone sach me bajegi ya nahi.
   B = {auto, tone, playing, why} -> {c: 'yes'|'wn'|'', t} */
export function bgLine(B){
  if(B.auto && B.tone) return B.playing ? {c: 'yes', t: '🔔 Power बटन से स्क्रीन बंद कर दें, सिग्नल पर tone फिर भी बजेगी। App बंद न करें।'}
    : B.why ? {c: 'wn', t: '⚠ स्क्रीन बंद वाली tone रुकी हुई है। यहाँ एक बार tap करें।'} : {c: '', t: '🔔 स्क्रीन बंद वाली tone चालू हो रही है…'};
  if(B.tone) return {c: 'wn', t: '⚠ AUTO बंद है, इसलिए सिग्नल पर tone नहीं बजेगी। 🤖 AUTO दबाएँ।'};
  if(B.auto) return {c: 'wn', t: '🔕 TONE बंद है, सिग्नल पर आवाज़ नहीं आएगी।'};
  return {c: '', t: ''};
}

/* v1.1.18: jaanch na ho paaye to saaf wajah. AUTO chalu = agli candle par apne aap phir (button dabane ki zaroorat nahi) */
export function errText(V){
  const t0 = V.errT0, why = V.errOff ? ' उस समय phone का internet बंद था।' : V.errHid ? ' उस समय स्क्रीन बंद थी, phone ने internet रोका होगा।' : '';
  if(V.auto && t0) return `${hm(t0)} वाली candle की जाँच नहीं हो पाई: ${esc(V.err)}।${why}<br>🤖 AUTO अगली candle पर अपने आप फिर जाँचेगा (${hm(t0 + 360e3)})। कुछ दबाने की ज़रूरत नहीं।`;
  return esc(V.err) + (t0 ? ` (${hm(t0)} वाली candle)।` : '') + why + '<br>Internet देखकर फिर 🔍 ANALYSIS दबाएँ।';
}

/* bada jawab. V = {kind: 'idle'|'wait1'|'busy'|'err'|'a', a, left, err, shift, exn, canSend, sent, ring} */
export function resultHtml(V){
  const box = (cls, big, small, extra = '') => `<div class="ofres ${cls}"><div class="ofbig">${big}</div><div class="ofsm">${small}</div>${extra}</div>`;
  if(V.kind === 'busy') return V.tries ? box('w', '🔄', `Binance से जुड़ नहीं पाए, फिर कोशिश कर रहे हैं (${V.tries + 1})…<br><small>${esc(V.tryWhy)} · जवाब 2:00 तक आ सकता है</small>`) : box('w', '⏳', 'जाँच चल रही है…');
  if(V.kind === 'err') return box('w', '⚠', errText(V));
  if(V.kind === 'wait1') return box('w', '⏳ <span id="ofLeft1"></span>', 'पहला मिनट पूरा होते ही जवाब अपने आप आएगा');
  if(V.kind === 'idle' || !V.a) return box('w', 'BUY / SELL / WAIT', '🔍 ANALYSIS दबाएँ, या 🤖 AUTO चालू करें');
  const a = V.a, buy = a.dir === 'BUY', bad = [...a.checks, ...a.gates].filter(c => !c.ok).map(c => c.n);
  if(a.final === 'NO'){
    if(a.late) return box('w', '⏸ WAIT', `इस candle में देर हो चुकी (entry सिर्फ़ 1:00 से 2:00 के बीच)। अगली जाँच ${hm(a.t0 + 360e3)} पर, 🤖 AUTO चालू रखें।<br>पहले मिनट में था: <b class="${buy ? 'pos' : 'neg'}">${a.dir} ${a.n}/5</b>${bad.length ? ' · कम: ' + esc(bad.join(', ')) : ''}`);
    return box('w', '⏸ WAIT', `ट्रेड नहीं · ${a.dir} की तरफ़ ${a.n}/5 ✓<br>कम रहा: <b>${esc(bad.join(', '))}</b>`);
  }
  const sh = V.shift || 0, e = a.entry + sh, sl = a.sl + sh, s = buy ? 1 : -1, risk = a.sld * OFR.lot;
  return box(buy ? 'b' : 's', (buy ? '▲ BUY' : '▼ SELL'), `5/5 ✓ · अभी के भाव पर (MARKET) · <span id="ofLeft2"></span>`,
    `<button class="mt5big" id="ofMt5" type="button"${V.canSend ? '' : ' disabled'}>${esc(V.btn)}</button><div class="note" id="ofMt5Box" style="margin:5px 2px 0">${V.mt5 || ''}</div>
     ${V.ring ? '<button class="atm-sig" type="button" data-sigstop="1">🔔 tone रोकें</button>' : ''}
     <div class="oflv"><div><span>Entry${V.exn ? ' (Exness)' : ' (Binance)'}</span><b>${px(e)}</b></div><div><span>SL (${buy ? 'सपोर्ट के नीचे' : 'रेजिस्टेंस के ऊपर'}${a.slCap ? ', $2 की हद' : ''})</span><b class="neg">${px(sl)}</b><small>−$${risk.toFixed(2)}</small></div>
     <div><span>पक्का नफ़ा</span><b class="pos">${px(e + s * OFR.lock)}</b><small>+$${(OFR.lock * OFR.lot).toFixed(2)}</small></div><div><span>TP</span><b class="pos">ट्रेल</b><small>हर $${(OFR.step * OFR.lot).toFixed(2)} पर आगे</small></div></div>
     <div class="ofhow">0.01 lot · +$${(OFR.lockAt * OFR.lot).toFixed(2)} होते ही SL +$${(OFR.lock * OFR.lot).toFixed(2)} पर, फिर पीछे-पीछे। ${hm(a.t0 + 300e3)} तक लॉक न लगे तो ट्रेड बंद।</div>`);
}

/* 5 check + 2 safety */
export function checksHtml(a, prov){
  if(!a) return '';
  const row = c => `<div class="ofc ${c.warn ? 'wn' : c.ok ? 'yes' : 'no'}"><i>${c.warn ? '⚠️' : c.ok ? '✅' : '❌'}</i><span>${esc(c.n)}${c.why ? `<small>${esc(c.why)}</small>` : ''}</span><b>${esc(c.v)}</b><em>${esc(c.need)}</em></div>`;
  return `<div class="card ofck"><div class="ofch"><b>${prov ? 'अभी तक (पहला मिनट अधूरा)' : `${hm(a.t0)} वाली candle का पहला मिनट`}</b><span>${a.dir} की तरफ़ ${a.n}/5</span></div>${a.checks.map(row).join('')}<div class="ofcg">${a.gates.map(row).join('')}</div></div>`;
}

const RES = {SL: 'SL लगा', LOCK: 'नफ़ा लॉक', TIME: 'candle बंद', NA: 'data नहीं मिला'};
export function recordHtml(rec, mt5, log){
  const S = ofStats(rec), rows = rec.slice(0, 12).map(e => `<div class="edt"><span class="${e.dir === 'BUY' ? 'pos' : 'neg'}">${e.dir}</span><span>${px(e.e)}<small>${esc(dhm(e.at))} · ${e.res ? RES[e.res] || e.res : 'चल रहा है'}</small></span><b class="${e.pnl > 0 ? 'pos' : e.pnl < 0 ? 'neg' : ''}">${e.res && e.res !== 'NA' ? usd(e.pnl * OFR.lot) : '…'}</b></div>`).join('');
  const D = (mt5 || []).filter(o => o.st === 'CLOSED' && Number.isFinite(o.pl)), dp = D.reduce((x, o) => x + o.pl, 0), dw = D.filter(o => o.pl > 0).length;
  const mrows = (mt5 || []).slice(0, 8).map(o => `<div class="edt"><span class="${o.dir === 'BUY' ? 'pos' : 'neg'}">${o.dir}</span><span>${esc(o.acct || '')}<small>${esc(dhm(o.at))} · ${esc(o.say || o.st || 'भेजा')}</small></span><b class="${o.pl > 0 ? 'pos' : o.pl < 0 ? 'neg' : ''}">${Number.isFinite(o.pl) ? usd(o.pl) : '…'}</b></div>`).join('');
  const lrows = (log || []).slice(0, 40).map(l => l.f === 'ERR' ? `<div>${esc(dhm(l.at))} · <b class="neg">⚠ जाँच छूटी</b> ${esc(l.w || '')}${l.tr ? ` · ${l.tr + 1} कोशिश` : ''}</div>` : `<div>${esc(dhm(l.at))} · <b class="${l.f === 'BUY' ? 'pos' : l.f === 'SELL' ? 'neg' : ''}">${l.f === 'NO' ? 'WAIT' : l.f}</b> ${l.dir} ${l.n}/5 <code>${l.c.map(x => x ? '●' : '○').join('')}</code> फ्लो ${l.fl}%</div>`).join('');
  return `<div class="card"><div class="edh"><b>📝 पेपर record</b><span class="edbg">${S.wait ? S.wait + ' चल रहा' : 'अपने आप'}</span></div>
    <div class="edk" style="margin-top:8px"><span><b>${S.n}</b>ट्रेड</span><span><b>${S.wp == null ? '—' : S.wp + '%'}</b>जीत</span><span><b class="${S.usd > 0 ? 'pos' : S.usd < 0 ? 'neg' : ''}">${S.n ? usd(S.usd) : '—'}</b>कुल (0.01)</span></div>
    ${rows ? `<details class="edtr"><summary>सारे पेपर ट्रेड</summary>${rows}</details>` : '<div class="note">हर BUY / SELL सिग्नल यहाँ अपने आप जुड़ेगा, नतीजा Binance के 1-second भाव से।</div>'}
    <div class="edh" style="margin-top:12px"><b>🚀 MT5 डेमो</b><span class="edbg">${D.length ? `${D.length} बंद · ${dw} जीते · ${usd(dp)}` : 'अभी कोई नहीं'}</span></div>${mrows ? `<details class="edtr"><summary>भेजे गए order</summary>${mrows}</details>` : ''}
    <details class="edtr"><summary>पिछली जाँचें (${(log || []).length})</summary><div class="brlog">${lrows || '<div>अभी कोई नहीं</div>'}</div><div class="note">● = ✅ · ○ = ❌ (क्रम: फ्लो, ट्रेंड, वॉल्यूम, भाव, जगह)</div></details>
    ${rec.length ? '<button class="chip" id="ofCsv" style="margin-top:8px">⬇ CSV</button>' : ''}</div>`;
}
