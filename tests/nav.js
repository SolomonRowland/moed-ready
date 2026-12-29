const { chromium } = require('playwright');
(async () => {
  const W = +(process.env.W || 390), H = W > 1000 ? 900 : 844;
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const chk = async (name) => { const r = await p.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1) out.push('hscroll ' + document.documentElement.scrollWidth);
      const cur = [...document.querySelectorAll('.bottomnav [aria-current]')].map(x => x.textContent.trim()).join('/'), sel = [...document.querySelectorAll('.top .areabar [aria-selected=true]')].map(x => x.textContent).join('/');
      const els = [...document.querySelectorAll('.top h1,.top .hact > *,.top .areabar,.top .hsub,main > .stats .stat')].filter(e => e.offsetWidth).map(e => [e.className || e.tagName, e.getBoundingClientRect()]);
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = els[i][1], d = els[j][1]; if (a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1) out.push(els[i][0] + ' x ' + els[j][0]); }
      return { title: document.querySelector('.top h1').textContent, cur, sel, out }; });
    console.log(name.padEnd(12), JSON.stringify(r)); await p.screenshot({ path: `n-${name}-${W}.png` }); };
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  await chk('home');
  await p.click(':is(.areabar,.bottomnav) [data-v="mine"]'); await p.waitForTimeout(300); await chk('mine');
  await p.click('.bottomnav [data-v="events"]'); await p.waitForTimeout(300); await chk('events');
  await p.click('.bottomnav [data-v="directory"]'); await p.waitForTimeout(300); await chk('people');
  await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(300); await chk('ministry');
  await p.click(':is(.areabar,.bottomnav) [data-v="budget"]'); await p.waitForTimeout(300); await chk('budget');
  await p.click(':is(.areabar,.bottomnav) [data-v="equipment"]'); await p.waitForTimeout(300); await chk('equip');
  await p.click('.bottomnav [data-v="directory"]'); await p.waitForTimeout(300); await chk('people2');
  await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(300); await chk('min-back');
  await p.click(':is(.areabar,.bottomnav) [data-v="board"]'); await p.waitForTimeout(300); await p.click('[data-a="mtg-open"]'); await p.waitForTimeout(400);
  console.log('meeting nav', await p.evaluate(() => [...document.querySelectorAll('.bottomnav [aria-current]')].map(x => x.textContent.trim()).join('/')));
  await p.click('[data-a="mtg-back"]'); await p.waitForTimeout(300); await chk('board-back');
  await p.click('.bottomnav [data-v="home"]'); await p.waitForTimeout(300); await p.click('.mycard'); await p.waitForTimeout(300); await chk('mycard');
  // non-board member view
  await p.evaluate(() => { S.acct.role = 'member'; S.db.ed_board = []; S.tab = 'home'; S.minTab = null; render(); });
  await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(300); await chk('nonboard');
  console.log('errors', errs); await b.close();
})();
