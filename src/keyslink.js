/* purane app jaisa keys code: "SAI1:<base64 JSON>" / "...#keys=<code>" / JSON {fbUrl, fbAuth, tdKey, gKey}. v1.1.1: app.js se yahan (test ke liye) + 📋 Laptop link */
export function parseKeys(str){
  let t = String(str || '').trim();
  const h = t.indexOf('#keys='); if(h >= 0) t = t.slice(h + 6);
  if(t.startsWith('SAI1:')) t = t.slice(5);
  t = t.replace(/\s+/g, '');
  const j = t.startsWith('{') ? JSON.parse(t) : JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/')))));
  const out = {}; ['fbUrl', 'fbAuth', 'tdKey', 'gKey'].forEach(k => { if(j[k]) out[k] = String(j[k]).trim() });
  if(!Object.keys(out).length) throw new Error('code में कोई key नहीं');
  return out;
}
export function keysLink(k, base){
  const o = {}; ['fbAuth', 'tdKey', 'gKey'].forEach(x => { if(k[x]) o[x] = k[x] }); if(k.fbUrl && k.from && k.from.fbUrl !== 'default') o.fbUrl = k.fbUrl;
  if(!o.fbAuth && !o.tdKey) throw new Error('इस phone में भी Firebase Auth / TwelveData key नहीं');
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_');
  return base + '?desk=1#keys=SAI1:' + b;
}
