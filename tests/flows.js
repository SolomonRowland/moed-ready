const { chromium } = require('playwright');
(async () => { const W = +(process.env.W || 390);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const ok = (n, v) => console.log((v ? 'PASS ' : 'FAIL ') + n);
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  // board follow-up in My Stuff + meeting in week
  await p.evaluate(() => { const i = T('ed_meeting_items').find(x => x.follow_up); i.owner = myMember().name; render(); });
  ok('home week has board meeting', await p.evaluate(() => !!document.querySelector('main [data-a="mtg-open"]')));
  ok('my stuff card counts follow-up', await p.evaluate(() => /board follow-up/.test(document.querySelector('.mycard').textContent)));
  await p.click('main [data-a="mtg-open"]'); await p.waitForTimeout(300); ok('week row opens meeting', await p.evaluate(() => !!document.querySelector('.mtgpage')));
  await p.click('.bottomnav [data-v="home"]'); await p.click(':is(.areabar,.bottomnav) [data-v="mine"]'); await p.waitForTimeout(300);
  ok('my stuff lists board follow-up', await p.evaluate(() => [...document.querySelectorAll('.sec h2')].some(h => /Board Follow-Ups/.test(h.textContent))));
  await p.screenshot({ path: 'f-mine.png', fullPage: true });
  // new event through the wizard
  await p.click('.bottomnav [data-v="events"]'); await p.waitForTimeout(200); const n0 = await p.evaluate(() => T('ed_events').length);
  await p.click('.top .newev'); await p.waitForTimeout(400);
  for (let i = 0; i < 16; i++) { const done = await p.evaluate(() => !document.querySelector('#layer .sheet')); if (done) break;
    await p.evaluate(() => { const sh = document.querySelector('#layer .sheet'); const t = sh.querySelector('[name="title"]'); if (t && !t.value) { t.value = 'Spring Revival Test'; t.dispatchEvent(new Event('input', { bubbles: true })); } sh.querySelectorAll('input').forEach(i => { if (!i.value && (i.type === 'number' || i.inputMode === 'numeric' || i.inputMode === 'decimal')) { i.value = '10'; i.dispatchEvent(new Event('input', { bubbles: true })); } }); const d = sh.querySelector('[name="starts_on"]'); if (d && !d.value) { d.value = '2027-03-12'; d.dispatchEvent(new Event('input', { bubbles: true })); d.dispatchEvent(new Event('change', { bubbles: true })); } });
    const qf = await p.$('#layer button:has-text("Big Event")'); if (qf) { await qf.click(); await p.waitForTimeout(200); }
    const btn = await p.$('#layer .acts [data-a="wiz-next"], #layer .acts [data-a="wiz-done"], #layer .acts [data-a="sheet-save"], #layer .acts .btn:not(.plain):not(.ghost)'); if (!btn) break; await btn.click(); await p.waitForTimeout(450); }
  const made = await p.evaluate((n0) => T('ed_events').length > n0 && !!S.ev, n0); ok('wizard creates an event and opens it', made);
  if (!made) { console.log('  stuck at:', await p.evaluate(() => (document.querySelector('#layer .sheet') || document.body).innerText.slice(0, 200))); }
  await p.evaluate(() => { S.sheet = null; renderLayer(); });
  // every area of the new event renders; add a task and a schedule item by data layer, check they show and reach My Stuff
  const areas = await p.evaluate(() => [...document.querySelectorAll('.top .areabar button')].map(b => b.getAttribute('data-v')));
  for (const a of areas) { await p.click('.top .areabar [data-v="' + a + '"]'); await p.waitForTimeout(200); }
  ok('all event areas open: ' + areas.join(','), errs.length === 0);
  await p.evaluate(async () => { const me = myRefs()[0]; await save('ed_tasks', { event_id: S.ev.id, title: 'Book the sound crew', phase: 'planning', due_on: TODAY, owner: myMember().name, assignee_refs: me ? [me] : [], done: false }); await save('ed_schedule', { event_id: S.ev.id, on_date: '2027-03-12', start_time: '18:00', title: 'Sound check', owner: myMember().name }); render(); });
  await p.evaluate(() => { closeEvent(); }); await p.waitForTimeout(200); await p.click('.bottomnav [data-v="home"]'); await p.click(':is(.areabar,.bottomnav) [data-v="mine"]'); await p.waitForTimeout(300);
  ok('new task reaches My Stuff', await p.evaluate(() => /Book the sound crew/.test(document.querySelector('main').textContent)));
  ok('schedule item reaches My Stuff', await p.evaluate(() => /Sound check/.test(document.querySelector('main').textContent)));
  // share page of the big demo event and its public sign-up page
  await p.evaluate(() => { openEvent(T('ed_events').find(e => /Tent Revival/.test(e.title)).id); S.evTab = 'share'; render(); }); await p.waitForTimeout(300);
  const links = await p.evaluate(() => [...document.querySelectorAll('main input[readonly], main a[href*="?"], main [data-copy]')].map(e => e.value || e.getAttribute('href') || e.getAttribute('data-copy')).filter(Boolean).slice(0, 6));
  console.log('  share links', links);
  for (const l of [...new Set(links)].filter(x => /\?/.test(x)).slice(0, 3)) { const q = l.slice(l.indexOf('?')); const pg = await c.newPage(); const pe = []; pg.on('pageerror', e => pe.push(e.message)); await pg.goto('http://127.0.0.1:8765/' + q + (q.includes('demo') ? '' : '&demo')); await pg.waitForTimeout(900); const txt = await pg.evaluate(() => document.body.innerText.slice(0, 80).replace(/\n/g, ' | ')); ok('public page ' + q.slice(0, 40) + ' -> ' + txt, pe.length === 0 && txt.length > 10 && await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await pg.screenshot({ path: 'f-pub-' + W + '.png' }); await pg.close(); }
  console.log('errors', errs); await b.close(); })();
