const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ok = (n, v, x) => console.log((v ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  [' + x + ']' : ''));
  for (const W of [390, 1440]) { const c = await b.newContext({ viewport: { width: W, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('about:blank'); await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
    const st = () => p.evaluate(() => [S.tab, S.ev ? 'ev' : '', S.mtg ? 'mtg' : '', S.sheet ? 'sheet' : '', S.setSec || ''].filter(Boolean).join('/') + ' @' + location.href.replace(/^.*8765/, ''));
    const back = async () => { await p.goBack({ waitUntil: 'commit' }).catch(() => {}); await p.waitForTimeout(350); return p.url().startsWith('http://127.0.0.1') ? st() : 'LEFT APP'; };
    await p.click('.bottomnav [data-v="events"]'); await p.waitForTimeout(200); await p.click('main [data-a="open-event"]'); await p.waitForTimeout(300);
    await p.evaluate(() => { S.evTab = 'plan'; render(); }); await p.evaluate(() => { const a = document.querySelector('.ws main .addb'); a && a.click(); }); await p.waitForTimeout(300);
    console.log(W, 'start', await st());
    let r = await back(); ok('Back closes the form', /events\/ev @/.test(r) && !/sheet/.test(r), r);
    r = await back(); ok('Back closes the event', /^events @/.test(r), r);
    r = await back(); ok('Back goes to Home', /^home @/.test(r), r);
    await p.evaluate(() => document.querySelector('[data-a="open-settings"]').click()); await p.waitForTimeout(300); await p.evaluate(() => { const x = document.querySelector('[data-a="set-sec"]'); x && x.click(); }); await p.waitForTimeout(300); console.log('  settings', await st());
    r = await back(); console.log('  back ->', r); if (W < 1100) { r = await back(); console.log('  back ->', r); } ok('Back leaves Settings to Home', /^home @/.test(r), r);
    await p.click('.bottomnav [data-v="ministry"]'); await p.waitForTimeout(200); await p.evaluate(() => { const x = document.querySelector('main [data-a="mtg-open"]'); x && x.click(); }); await p.waitForTimeout(300); console.log('  meeting', await st());
    r = await back(); ok('Back closes the meeting', /^board @/.test(r), r); r = await back(); ok('then Home', /^home @/.test(r), r);
    // in-app navigation home should not leave a stray entry: one Back from Home leaves
    await p.click('.bottomnav [data-v="directory"]'); await p.waitForTimeout(200); await p.click('.bottomnav [data-v="home"]'); await p.waitForTimeout(500);
    r = await back(); ok('Back on Home leaves the app', r === 'LEFT APP', r);
    console.log('errs', errs); await c.close(); }
  // conflict check with a pretend cloud
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  const res = await p.evaluate(async () => { const t = T('ed_todos')[0]; t.updated_at = '2026-12-29T10:00:00.000Z'; const realList = DB.list, realMode = DB.mode; let saved = 0; const realSave = DB.save; DB.mode = 'cloud'; DB.save = function (a, b) { saved++; return realSave.call(DB, a, b); };
    DB.list = function () { return Promise.resolve([Object.assign({}, t, { title: 'Changed by someone else', updated_at: '2026-12-29T10:05:00.000Z' })]); };
    let msg = ''; try { await save('ed_todos', Object.assign({}, t, { title: 'My change' })); } catch (e) { msg = e.message; }
    const after = byId('ed_todos', t.id).title; DB.list = function () { return Promise.resolve([Object.assign({}, byId('ed_todos', t.id))]); }; let ok2 = true; try { await save('ed_todos', Object.assign({}, byId('ed_todos', t.id), { title: 'My change 2' })); } catch (e) { ok2 = false; }
    DB.list = realList; DB.mode = realMode; DB.save = realSave; return { msg, after, saved, ok2, final: byId('ed_todos', t.id).title }; });
  ok('stale save is refused and theirs is shown', /Someone else/.test(res.msg) && res.after === 'Changed by someone else', JSON.stringify(res)); ok('fresh save goes through', res.ok2 && res.final === 'My change 2' && res.saved === 1);
  await b.close(); })();
