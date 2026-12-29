// Walks the app and the public pages and fails if the browser blocks anything under the Content Security Policy.
// Also prints the sha256 the policy needs for the small inline script in index.html.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), crypto = require('crypto');
(async () => { const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'); const m = /<script>([\s\S]*?)<\/script>/.exec(html); const want = "'sha256-" + crypto.createHash('sha256').update(m[1]).digest('base64') + "'";
  console.log((html.includes(want) ? 'PASS ' : 'FAIL ') + 'inline script hash in the policy is current  [' + want + ']');
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const bad = [], errs = [];
  const watch = pg => { pg.on('console', x => { if (/Content Security Policy|Refused to/i.test(x.text())) bad.push(x.text().slice(0, 220)); }); pg.on('pageerror', e => errs.push(e.message)); }; watch(p);
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1500);
  const ev = await p.evaluate(() => { const e = T('ed_events').find(e => /Tent Revival/.test(e.title)); return [e.id, e.slug]; });
  for (const t of ['home', 'mine', 'events', 'directory', 'board', 'todo', 'giving', 'settings']) { await p.evaluate((t) => { S.ev = null; S.mtg = null; S.tab = t; S.setSec = null; render(); }, t); await p.waitForTimeout(150); }
  await p.evaluate(() => { const m = T('ed_meetings')[0]; if (m) { S.tab = 'board'; S.mtg = m.id; render(); } }); await p.waitForTimeout(300);
  await p.evaluate((id) => { S.mtg = null; openEvent(id); }, ev[0]); await p.waitForTimeout(300);
  for (const a of ['overview', 'plan', 'people', 'prayer', 'money', 'share']) { await p.evaluate((a) => { S.evTab = a; render(); }, a); await p.waitForTimeout(200); }
  await p.evaluate(() => { const q = document.querySelector('main [data-a][data-v="qr"], main [data-a*="qr"]'); q && q.click(); }); await p.waitForTimeout(400); await p.evaluate(() => { S.sheet = null; renderLayer(); });
  await p.evaluate(() => { const d = document.querySelector('main [data-a="doc"], main [data-a="open-doc"], main [data-a*="doc"]'); d && d.click(); }); await p.waitForTimeout(500); await p.evaluate(() => { S.sheet = null; renderLayer(); });
  await p.evaluate(() => { try { whLoad(function () {}).catch(function () {}); } catch (e) {} }); await p.waitForTimeout(6000);
  for (const k of ['e', 'v', 'r', 'c', 'k']) { const pg = await c.newPage(); watch(pg); await pg.goto('http://127.0.0.1:8765/?demo#/' + k + '/' + ev[1]); await pg.waitForTimeout(700); await pg.close(); }
  const pg = await c.newPage(); watch(pg); await pg.goto('http://127.0.0.1:8765/'); await pg.waitForTimeout(1200); await pg.close();
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'nothing blocked by the policy'); [...new Set(bad)].forEach(x => console.log('   ' + x)); console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); })();
