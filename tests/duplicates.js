const { chromium } = require('playwright');
(async () => { for (const W of [390, 1440]) { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const ok = (n, v) => console.log((v ? 'PASS ' : 'FAIL ') + n);
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200); await p.click('.bottomnav [data-v="directory"]'); await p.waitForTimeout(300);
  console.log(W, 'demo dups', await p.evaluate(() => Object.keys(dupSet()).length));
  // new contact with an existing phone is refused
  await p.click('.top .newev'); await p.waitForTimeout(300); await p.click('#layer [data-id="board"]'); await p.waitForTimeout(300);
  await p.fill('#layer [name="name"]', 'Kelly Rowland'); await p.fill('#layer [name="phone"]', '+1 555-555-0101'); await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(400);
  const err = await p.evaluate(() => (document.querySelector('#layer .err:not([hidden])') || {}).textContent); ok('same phone refused: ' + err, /already has this phone/.test(err || '')); await p.screenshot({ path: `dup1-${W}.png` });
  await p.fill('#layer [name="phone"]', '(555) 777-1212'); await p.fill('#layer [name="email"]', 'PAM@example.com'); await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(400);
  ok('same email refused', /already has this email/.test(await p.evaluate(() => (document.querySelector('#layer .err:not([hidden])') || {}).textContent || '')));
  await p.fill('#layer [name="email"]', 'kelly@example.com'); await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(900);
  ok('unique contact saves', await p.evaluate(() => T('ed_people').some(x => x.name === 'Kelly Rowland')));
  ok('board type reaches the Board page without opening it', await p.evaluate(() => seats().some(s => s.name === 'Kelly Rowland' && s.contact)));
  await p.evaluate(() => { S.sheet = null; renderLayer(); });
  // editing own record keeps its own phone
  await p.evaluate(() => { const r = T('ed_people').find(x => x.name === 'Kelly Rowland'); editDir('ed_people', r); }); await p.waitForTimeout(300);
  const ed = await p.$('#layer [data-a="rec-edit"]'); if (ed) { await ed.click(); await p.waitForTimeout(250); }
  ok('edit form open', await p.evaluate(() => !!document.querySelector('#layer [name="phone"]')));
  await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(500); ok('saving own record is not a duplicate', await p.evaluate(() => !(document.querySelector('#layer .err:not([hidden])') || {}).textContent));
  await p.evaluate(() => { S.sheet = null; renderLayer(); });
  // untick Board -> seat removed
  await p.evaluate(() => { const r = T('ed_people').find(x => x.name === 'Kelly Rowland'); return save('ed_people', Object.assign({}, r, { groups: ['Team Member'] })); }); await p.waitForTimeout(700);
  ok('removing Board type removes the seat', await p.evaluate(() => !seats().some(s => s.name === 'Kelly Rowland')));
  // existing duplicates get flagged
  await p.evaluate(() => DB.save('ed_people', { org_id: org().id, name: 'Pam H', groups: ['Volunteer'], status: 'current', phone: '555 555 0101', email: '', address: '', notes: '' }).then(r => { put('ed_people', r); render(); })); await p.waitForTimeout(400);
  ok('duplicate notice shows', await p.evaluate(() => !!document.querySelector('.dupnote')));
  await p.click('.dupnote [data-a="dir-dups"]'); await p.waitForTimeout(300); ok('show them lists 2', await p.evaluate(() => document.querySelectorAll('main .list .row').length === 2)); await p.screenshot({ path: `dup2-${W}.png` });
  ok('no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  console.log('errors', errs); await b.close(); } })();
