const { chromium } = require('playwright');
(async () => { for (const W of [360, 390, 1440]) {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ov = () => p.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1) out.push('hscroll'); const els = [...document.querySelectorAll('.top h1,.top .hact > *,.top .hrow > .iconbtn,.top .hrow > .brandmark')].filter(e => e.offsetWidth).map(e => [e.className || e.tagName, e.getBoundingClientRect()]); for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = els[i][1], d = els[j][1]; if (a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1) out.push(els[i][0] + ' x ' + els[j][0]); } const h1 = document.querySelector('.top h1').getBoundingClientRect(); out.push('h1w ' + Math.round(h1.width)); return out; });
  const plus = async (name) => { await p.click('.top .newev'); await p.waitForTimeout(450); const t = await p.evaluate(() => (document.querySelector('#layer h3,#layer .wiz-step h3,#layer h2') || {}).textContent); console.log(W, name.padEnd(10), '->', t, JSON.stringify(await ov())); await p.screenshot({ path: `p-${name}-${W}.png` }); await p.evaluate(() => { S.sheet = null; S.wiz = null; renderLayer(); render(); }); await p.waitForTimeout(150); };
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  await p.screenshot({ path: `p-top-${W}.png` });
  await plus('home');
  await p.click(':is(.areabar,.bottomnav) [data-v="mine"]'); await p.waitForTimeout(250); await plus('mine');
  await p.click('.bottomnav [data-v="events"]'); await p.waitForTimeout(250); await plus('events');
  await p.click('.bottomnav [data-v="directory"]'); await p.waitForTimeout(250); await plus('people');
  await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(250); await plus('board');
  await p.click(':is(.areabar,.bottomnav) [data-v="budget"]'); await p.waitForTimeout(250); await plus('budget');
  await p.click(':is(.areabar,.bottomnav) [data-v="equipment"]'); await p.waitForTimeout(250); await plus('equip');
  await p.click(':is(.areabar,.bottomnav) [data-v="board"]'); await p.waitForTimeout(250); await p.click('[data-a="mtg-open"]'); await p.waitForTimeout(400); await p.screenshot({ path: `p-mtg-${W}.png` }); await plus('meeting');
  // quick add -> each choice
  await p.click('.bottomnav [data-v="home"]'); await p.waitForTimeout(250);
  for (const sel of ['[data-a="dir-add"][data-id="ed_budget"]', '[data-a="mtg-new"]', '[data-a="contact-new"]']) { await p.click('.top .newev'); await p.waitForTimeout(300); await p.click('#layer ' + sel); await p.waitForTimeout(400); console.log('  quick', sel, '->', await p.evaluate(() => (document.querySelector('#layer h3') || {}).textContent)); await p.evaluate(() => { S.sheet = null; renderLayer(); }); }
  console.log('errors', errs); await b.close(); } })();
