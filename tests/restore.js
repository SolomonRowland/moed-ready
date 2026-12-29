const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const ok = (n, v, x) => console.log((v ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  [' + x + ']' : ''));
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => { const zip = makeZip(backupFiles()); const n0 = T('ed_tasks').length, t0 = T('ed_tasks')[0], title0 = t0.title;
    await DB.remove('ed_tasks', T('ed_tasks')[1].id); S.db.ed_tasks.splice(1, 1); await save('ed_tasks', Object.assign({}, t0, { title: 'Changed after backup' })); await save('ed_tasks', { event_id: t0.event_id, title: 'Added after backup', phase: 'planning', done: false });
    const mid = T('ed_tasks').length; const buf = await zip.arrayBuffer(); const txt = unzipOne(buf, 'full-backup.json'); const bk = JSON.parse(txt); await restoreBackup(bk.tables);
    return { n0, mid, after: T('ed_tasks').length, title: byId('ed_tasks', t0.id).title === title0, kept: T('ed_tasks').some(t => t.title === 'Added after backup'), app: bk.app }; });
  ok('restore brings back the deleted task, the old title, and keeps the new task', r.after === r.n0 + 1 && r.title && r.kept, JSON.stringify(r));
  // the UI path with a real file
  await p.evaluate(() => { S.tab = 'settings'; S.setSec = 'backup'; render(); }); await p.waitForTimeout(200);
  const data = await p.evaluate(async () => Array.from(new Uint8Array(await makeZip(backupFiles()).arrayBuffer())));
  await p.setInputFiles('input[data-change="restore-file"]', { name: 'table-and-task-backup.zip', mimeType: 'application/zip', buffer: Buffer.from(data) }); await p.waitForTimeout(500);
  ok('picking a backup asks before restoring', /Restore the backup from/.test(await p.evaluate(() => (document.querySelector('#layer h3') || {}).textContent || '')), await p.evaluate(() => (document.querySelector('#layer .lead') || {}).textContent)); await p.screenshot({ path: 'rest1.png' });
  await p.click('#layer [data-a="sheet-save"]'); await p.waitForTimeout(5000); ok('restore finishes', /Restored/.test(await p.evaluate(() => S.toast || (document.querySelector('.toast') || {}).textContent || '')), await p.evaluate(() => S.toast));
  await p.evaluate(() => { S.sheet = null; renderLayer(); }); await p.setInputFiles('input[data-change="restore-file"]', { name: 'x.zip', mimeType: 'application/zip', buffer: Buffer.from('not a zip at all') }); await p.waitForTimeout(400); ok('a wrong file is refused', /not a backup/.test(await p.evaluate(() => S.toast || '')));
  // team login view
  await p.evaluate(() => { S.acct.role = 'member'; S.tab = 'home'; S.setSec = null; render(); }); await p.waitForTimeout(200);
  const team = await p.evaluate(() => { const out = {}; S.tab = 'todo'; render(); out.minTabs = [...document.querySelectorAll('[data-a="min-tab"]')].map(b => b.getAttribute('data-v')).join(','); S.tab = 'giving'; render(); out.givingRedirect = S.tab; openEvent(T('ed_events').find(e => /Tent Revival/.test(e.title)).id); out.areas = [...document.querySelectorAll('.top .areabar button')].map(b => b.getAttribute('data-v')).join(','); S.evTab = 'money'; render(); out.moneyRedirect = S.evTab; out.tiles = [...document.querySelectorAll('main .stat .k, main .glance .k')].map(x => x.textContent).join(','); eventMenu(); out.del = !!document.querySelector('#layer [data-a="delete-event"]'); return out; });
  ok('Team login: no Giving, Budget, Money or Delete Event', !/giving|budget/.test(team.minTabs) && !/money/.test(team.areas) && team.givingRedirect === 'todo' && team.moneyRedirect === 'overview' && !team.del && !/Committed|Given/.test(team.tiles), JSON.stringify(team));
  await p.evaluate(() => { S.sheet = null; S.acct.role = 'owner'; S.ev = null; S.tab = 'settings'; S.setSec = null; render(); }); await p.waitForTimeout(200); ok('Delete My Account row shows in Settings', await p.evaluate(() => !!document.querySelector('[data-a="delete-account"]')));
  console.log('errs', errs); await b.close(); })();
