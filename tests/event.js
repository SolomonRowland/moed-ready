const { chromium } = require('playwright');
(async () => { for (const W of [390, 1440]) {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { S.schemaOld = true; render(); }); await p.waitForTimeout(200); await p.screenshot({ path: `e1-${W}.png` });
  await p.evaluate(() => { S.schemaOld = false; render(); });
  await p.click('[data-a="mtg-new"]'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#layer [name="location"]').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `e2-${W}.png` });
  console.log('defaults', await p.evaluate(() => [document.querySelector('#layer [name="location"]').value, document.querySelector('#layer [name="start_time"]').value]));
  await p.click('#layer [data-a="close"]'); await p.waitForTimeout(300); const d = await p.$('#layer [data-a="sheet-save"]'); if (d) { await d.click(); await p.waitForTimeout(300); }
  await p.click('[data-a="mtg-open"]'); await p.waitForTimeout(400); await p.screenshot({ path: `e3-${W}.png` });
  console.log(W, 'hscroll', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), errs);
  await b.close(); } })();
