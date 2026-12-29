const { chromium } = require('playwright');
(async () => {
  const W = +(process.env.W || 390);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  await p.evaluate(() => { S.tab = 'settings'; S.setSec = 'team'; render(); }); await p.waitForTimeout(400);
  const chk = () => p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth + 1) o.push('hscroll'); document.querySelectorAll('main .row').forEach(r => { const k = [...r.querySelectorAll('.t,.pill,.chev,.iconbtn')].map(e => e.getBoundingClientRect()).filter(x => x.width); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (k[i].left < k[j].right - 1 && k[j].left < k[i].right - 1 && k[i].top < k[j].bottom - 1 && k[j].top < k[i].bottom - 1) o.push('overlap ' + r.textContent.slice(0, 30)); }); return o; });
  console.log('pills', await p.evaluate(() => [...document.querySelectorAll('main .row .pill')].map(x => x.textContent).join('|')), await chk());
  await p.screenshot({ path: `a1-${W}.png`, fullPage: true });
  await p.click('main [data-a="member-role"]'); await p.waitForTimeout(300); await p.screenshot({ path: `a2-${W}.png` });
  await p.click('#layer [data-a="member-set"][data-id$="|admin"]'); await p.waitForTimeout(500);
  console.log('roles', await p.evaluate(() => S.acct.members.map(m => m.role).join(',')), 'pills', await p.evaluate(() => [...document.querySelectorAll('main .row .pill')].map(x => x.textContent).join('|')), await chk());
  console.log('errors', errs); await b.close();
})();
