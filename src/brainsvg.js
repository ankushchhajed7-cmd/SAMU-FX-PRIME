/* SAMU FX PRIME v1.0.38 — 🧠 gola (user 23 Dec 2026): "एक गोल सर्कल के ऊपर 6 एआई एजेंट ... उसके ऊपर और एक सर्कल और उसमें एनालिसिस" +
   "अलग अलग कलर ... मेन पॉइंट पर फोकस ... डिंडी मारती लाइट जिस पे ध्यान देना चाहिए".
   Pure SVG string (tests + preview ke liye DOM nahi chahiye).
   - har agent ka apna rang (andar ki patli ring + naam), bahar ki ring = uska vote (हरा BUY / लाल SELL / स्लेटी —)
   - beech ka bada gola = sabka analysis: BUY / SELL / WAIT, confidence ka sone ka ghera (75% par nishaan), 4/4 aur 6 में से गिनती
   - BUY / SELL aaya: beech ka gola + saath wale agent dhadakte (brpulse); ulta agent laal jhapakta (blink) */
export const ACC = {cur: '#e9c46a', m1: '#4cc9f0', l3: '#b388ff', ema: '#2ec4b6', of: '#ff9f1c', rsi: '#ff6fb5'};
const VC = {BUY: '#2ecc71', SELL: '#ff5a5f', WAIT: '#f4a261', MARKET: '#e9c46a', '70+': '#f4a261', '30−': '#f4a261', '—': '#6b6f74'};
const NM = {cur: ['5m', 'Candle'], m1: ['1-min', 'दबाव'], l3: ['3', 'Candle'], ema: ['EMA', '20'], of: ['Order', 'Flow'], rsi: ['RSI', '14']};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function brainSvg5(B, fx = v => String(v)){
  const W = 340, C = 170, R = 122, n = B.agents.length, fin = B.final, go = fin === 'BUY' || fin === 'SELL', fc = go ? VC[fin] : '#6b6f74', ok = go && B.q === 'ok';   /* ok = पक्का (4/4 + 75%): sirf tab dhadkan */
  const conf = Math.max(0, Math.min(100, B.conf || 0)), md = go ? fin : B.dir;
  const nodes = B.agents.map((a, i) => {
    const ang = -Math.PI / 2 + i * 2 * Math.PI / n, x = (C + R * Math.cos(ang)).toFixed(1), y = C + R * Math.sin(ang), Y = v => (y + v).toFixed(1);
    const col = VC[a.v] || '#6b6f74', acc = ACC[a.k] || '#c9ced3', nm = NM[a.k] || [a.n];
    const withV = !!(md && a.v === md), opp = !!a.opp;
    const cls = opp ? ' blink' : withV && ok ? ' brpulse' : '';
    return `<line x1="${C}" y1="${C}" x2="${x}" y2="${Y(0)}" stroke="${col}" stroke-opacity="${a.v === '—' ? .25 : withV ? .85 : .5}" stroke-width="${withV ? 2.6 : 1.3}" ${a.vote ? '' : 'stroke-dasharray="3 3"'}/>
      <g class="brn${cls}" data-k="${a.k}">${withV && ok ? `<circle cx="${x}" cy="${Y(0)}" r="40" fill="${col}" fill-opacity=".16"/>` : ''}
      <circle cx="${x}" cy="${Y(0)}" r="34" fill="#0d0c0a" stroke="${col}" stroke-width="${withV ? 3.2 : 2}"/>
      <circle cx="${x}" cy="${Y(0)}" r="29.5" fill="none" stroke="${acc}" stroke-opacity=".85" stroke-width="1.3"/>
      <text x="${x}" y="${Y(-16)}" class="brno" fill="${acc}">${a.no}${a.vote ? '' : ' ⓘ'}</text>
      ${nm.map((t, j) => `<text x="${x}" y="${Y(-4 + j * 10)}" class="brnm" fill="${acc}">${esc(t)}</text>`).join('')}
      <text x="${x}" y="${Y(23)}" class="brv" fill="${col}">${esc(a.v)}${opp ? ' ⚠' : withV ? ' ✓' : ''}</text></g>`;
  }).join('');
  /* confidence ka ghera: upar se ghadi ki disha, 75% par nishaan */
  const RA = 74, arc = p => { const t = -Math.PI / 2 + 2 * Math.PI * Math.min(p, 99.9) / 100; return [(C + RA * Math.cos(t)).toFixed(1), (C + RA * Math.sin(t)).toFixed(1)] };
  const [ex, ey] = arc(conf), big = conf > 50 ? 1 : 0, [tx, ty] = arc(75);
  const cc = conf >= 75 ? 'url(#brg)' : '#9a7b3a';
  const sub = go ? `${B.type} ${fx(B.levels.entry)}` : `${B.n4 || 0}/4 · ${B.dir || '—'}`;   /* v1.0.38: WAIT ka shabd nahi (user) */
  const sub2 = go ? `${ok ? '✅ पक्का' : '⚠ कमज़ोर'} · ${B.n4 || 0}/4 · ${conf}%` : `${conf}% · 6 में ${B.n6 || 0} साथ`;
  return `<svg viewBox="0 0 ${W} ${W}" class="brsvg" role="img" aria-label="AI BRAIN: ${fin}">
    <defs><linearGradient id="brg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a17"/><stop offset=".25" stop-color="#f7e29a"/><stop offset=".5" stop-color="#c8962e"/><stop offset=".65" stop-color="#fff3c4"/><stop offset="1" stop-color="#b07f22"/></linearGradient>
    <linearGradient id="brs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f7378"/><stop offset=".3" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#9ca2a8"/><stop offset=".7" stop-color="#ffffff"/><stop offset="1" stop-color="#878c92"/></linearGradient>
    <radialGradient id="brc" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="${fc}" stop-opacity="${ok ? .35 : go ? .18 : .1}"/><stop offset="1" stop-color="#0b0a08" stop-opacity="1"/></radialGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="url(#brs)" stroke-opacity=".45" stroke-width="1.2"/>
    ${nodes}
    <g class="${ok ? 'brpulse' : ''}">
    <circle cx="${C}" cy="${C}" r="${RA}" fill="none" stroke="#2a2620" stroke-width="5"/>
    ${conf > 0 ? `<path d="M ${C} ${C - RA} A ${RA} ${RA} 0 ${big} 1 ${ex} ${ey}" fill="none" stroke="${cc}" stroke-width="5" stroke-linecap="round"/>` : ''}
    <circle cx="${tx}" cy="${ty}" r="3.2" fill="#fff3c4" stroke="#0b0a08" stroke-width="1"/>
    <circle cx="${C}" cy="${C}" r="66" fill="#0b0a08"/><circle cx="${C}" cy="${C}" r="66" fill="url(#brc)" stroke="url(#brg)" stroke-width="3.5"/>
    <circle cx="${C}" cy="${C}" r="59" fill="none" stroke="${fc}" stroke-opacity="${ok ? .9 : .45}" stroke-width="${ok ? 2.4 : 1.4}"${go && !ok ? ' stroke-dasharray="5 4"' : ''}/></g>
    <text x="${C}" y="${C - 32}" class="brcap">AI BRAIN · 5m · 6 में ${B.n6 || 0}</text>
    ${go ? `<text x="${C}" y="${C + 4}" class="brfin" fill="${fc}">${fin}</text>` : `<text x="${C}" y="${C + 2}" class="brfin q" fill="#5c564b">·</text>`}
    <text x="${C}" y="${C + 22}" class="brsub">${esc(sub)}</text>
    <text x="${C}" y="${C + 37}" class="brsub2">${esc(sub2)}</text></svg>`;
}
