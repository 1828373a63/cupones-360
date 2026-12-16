// Revisa cada enlace oficial y guarda el resultado en data.json.
// ok=true: responde · ok=false: 404/410 · ok=null: no se pudo verificar (el sitio bloquea bots, etc.)
const fs = require('fs');
const d = JSON.parse(fs.readFileSync('data.json', 'utf8'));
const cache = new Map();
async function check(url) {
  if (cache.has(url)) return cache.get(url);
  let r = null;
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Cupones360-linkcheck)' } });
    r = res.status < 400 ? true : (res.status === 404 || res.status === 410) ? false : null;
  } catch (e) { r = null; }
  cache.set(url, r);
  return r;
}
(async () => {
  for (const p of d.promos) { p[8] = await check(p[7]); }
  d.checked = new Date().toISOString();
  fs.writeFileSync('data.json', JSON.stringify(d));
  console.log('promos:', d.promos.length, 'con enlace caído:', d.promos.filter(p => p[8] === false).length);
})();
