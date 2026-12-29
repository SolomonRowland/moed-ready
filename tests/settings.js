const { chromium } = require('playwright');
(async () => {
  const W = +(process.env.W || 390);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  const chk = () => p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth + 1) o.push('hscroll'); document.querySelectorAll('main .row, main .btnrow, main .swrow').forEach(r => { const k = [...r.querySelectorAll('.t,.pill,.chev,.iconbtn,.btn,.sw,b')].map(e => e.getBoundingClientRect()).filter(x => x.width); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (k[i].left < k[j].right - 1 && k[j].left < k[i].right - 1 && k[i].top < k[j].bottom - 1 && k[j].top < k[i].bottom - 1) o.push('overlap ' + r.textContent.slice(0, 30)); if (r.getBoundingClientRect().right > innerWidth + 1) o.push('off ' + r.textContent.slice(0, 20)); }); return o; });
  for (const s of ['', 'ministry', 'team', 'backup', 'me', 'notify', 'calendar', 'look', 'help', 'version']) {
    await p.evaluate(s => { S.tab = 'settings'; S.setSec = s || null; render(); }, s); await p.waitForTimeout(s === 'help' ? 1500 : 350);
    console.log((s || 'menu').padEnd(9), JSON.stringify(await chk()), await p.evaluate(() => [...document.querySelectorAll('main .sec h2')].map(x => x.textContent.trim()).join(' | ')));
    await p.screenshot({ path: `s-${s || 'menu'}-${W}.png`, fullPage: true });
  }
  console.log('errors', errs); await b.close();
})();
