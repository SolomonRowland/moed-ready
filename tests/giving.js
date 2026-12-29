const { chromium } = require('playwright');
(async () => {
  const W = +(process.env.W || 390);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const chk = () => p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth + 1) o.push('hscroll'); document.querySelectorAll('main .row, main .btnrow, main .sec, .top .areabar').forEach(r => { const k = [...r.querySelectorAll('.t,.pill,.chev,.amt,.btn,h2,select,button')].filter(e => !e.querySelector('.t')).map(e => e.getBoundingClientRect()).filter(x => x.width); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (k[i].left < k[j].right - 1 && k[j].left < k[i].right - 1 && k[i].top < k[j].bottom - 1 && k[j].top < k[i].bottom - 1) o.push('overlap ' + r.textContent.slice(0, 30)); }); document.querySelectorAll('.top .areabar button').forEach(x => { if (x.scrollWidth > x.clientWidth + 1) o.push('clipped tab ' + x.textContent); }); return o; });
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  await p.evaluate(() => { goMinistry('giving'); render(); }); await p.waitForTimeout(400);
  console.log('tabs', await p.evaluate(() => [...document.querySelectorAll('.top .areabar button')].map(x => x.textContent.trim()).join('|')), 'rows', await p.evaluate(() => document.querySelectorAll('main .list .row').length), await chk());
  await p.screenshot({ path: `v1-${W}.png`, fullPage: true });
  // ministry offering
  await p.click('.top [data-a="gift-new"]'); await p.waitForTimeout(300);
  await p.fill('#layer [name="service"]', 'Building Fund'); await p.fill('#layer [name="cash"]', '100'); await p.screenshot({ path: `v2-${W}.png` });
  await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(600);
  console.log('gift saved', await p.evaluate(() => T('ed_gifts').some(g => g.service === 'Building Fund' && g.org_id && !('event_id' in g))), await p.evaluate(() => (document.querySelector('#layer .err') || {}).textContent || ''));
  // event offering
  const n0 = await p.evaluate(() => T('ed_offerings').length);
  await p.click('.top [data-a="gift-new"]'); await p.waitForTimeout(300);
  await p.fill('#layer [name="service"]', 'Night 9'); await p.selectOption('#layer [name="event_id"]', { index: 1 }); await p.fill('#layer [name="checks"]', '250');
  await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(600);
  console.log('event offering saved', await p.evaluate(n0 => { const o = T('ed_offerings'); const x = o.find(g => g.service === 'Night 9'); return [o.length - n0, !!(x && x.event_id), x && !('org_id' in x)]; }, n0), await chk());
  await p.click('main .row[data-a="gift-edit"]'); await p.waitForTimeout(300); console.log('edit', await p.evaluate(() => document.querySelector('#layer h3').textContent)); await p.evaluate(() => closeSheet());
  await p.click('[data-a="give-qr"]'); await p.waitForTimeout(300); console.log('qr', await p.evaluate(() => !!document.querySelector('#layer .qrbig-sheet svg'))); await p.screenshot({ path: `v3-${W}.png` }); await p.evaluate(() => closeSheet());
  // settings as team login
  await p.evaluate(() => { S.acct.role = 'member'; S.tab = 'settings'; S.setSec = null; render(); }); await p.waitForTimeout(300);
  console.log('team sees', await p.evaluate(() => [...document.querySelectorAll('main .setgrp .row .t')].map(x => x.textContent).join('|')));
  await p.evaluate(() => { S.setSec = 'backup'; render(); }); console.log('blocked', await p.evaluate(() => document.querySelector('main').innerText.slice(0, 60)));
  console.log('errors', errs); await b.close();
})();
