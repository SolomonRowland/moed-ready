const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { errs.push('DIALOG ' + d.message()); d.dismiss(); });
  const ok = (n, v, x) => console.log((v ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  [' + x + ']' : ''));
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200);
  const evId = await p.evaluate(() => T('ed_events').find(e => /Tent Revival/.test(e.title)).id);
  const tour = async () => { const hs = []; for (const t of ['home','mine','events','directory','board','todo','giving']) { await p.evaluate((t) => { S.ev = null; S.mtg = null; S.tab = t; render(); }, t); await p.waitForTimeout(120); hs.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
    for (const d of ['budget','equipment']) { await p.evaluate((d) => { S.tab = 'directory'; S.dirTab = d; render(); }, d); await p.waitForTimeout(100); hs.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
    await p.evaluate((id) => openEvent(id), evId); await p.waitForTimeout(200);
    for (const a of ['overview','plan','people','prayer','money','share']) { await p.evaluate((a) => { S.evTab = a; render(); }, a); await p.waitForTimeout(120); hs.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
      const subs = await p.evaluate(() => [...document.querySelectorAll('main .subtabs button, main .seg-tabs button')].map((b, i) => i)); for (const i of subs) { await p.evaluate((i) => { const x = document.querySelectorAll('main .subtabs button, main .seg-tabs button')[i]; x && x.click(); }, i); await p.waitForTimeout(100); hs.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); } }
    return Math.max(...hs); };
  // 1. script injection through every text field we can reach by the data layer
  const X = '<img src=x onerror="window.__x=(window.__x||0)+1"><script>window.__x=99</script>"\'&';
  await p.evaluate(async ([X, evId]) => { const me = myMember();
    await save('ed_events', Object.assign({}, byId('ed_events', evId), { title: 'T ' + X, place: X, about: X, purpose: X, theme: X }));
    await save('ed_tasks', { event_id: evId, title: X, phase: 'planning', area: X, owner: X, notes: X, due_on: TODAY, done: false });
    await save('ed_people', { name: 'P ' + X, phone: X, email: X, notes: X, role: X, groups: ['Volunteer'] });
    await save('ed_vendors', { name: 'V ' + X, contact: X, phone: X, notes: X, category: X });
    await save('ed_schedule', { event_id: evId, on_date: byId('ed_events', evId).starts_on, start_time: '09:00', title: X, location: X, owner: X, notes: X });
    await save('ed_agenda', { event_id: evId, on_date: byId('ed_events', evId).starts_on, title: X, leader: X, minutes: 5, notes: X });
    await save('ed_prayer', { event_id: evId, kind: 'intercede', title: X, body: X }); await save('ed_prayer', { event_id: evId, kind: 'declare', title: X, body: X });
    await save('ed_expenses', { event_id: evId, title: X, amount: 5, notes: X, payer: X }); await save('ed_offerings', { event_id: evId, service: X, cash: 1, notes: X });
    await save('ed_todos', { title: X, owner: X, notes: X, done: false }); await save('ed_equipment', { name: 'E ' + X, category: X, location: X, quantity: 1, notes: X });
    await save('ed_gifts', { title: X, amount: 1, notes: X, on_date: TODAY }); await save('ed_budget', { title: X, amount: 1, notes: X, year: 2026 });
    const o = S.org || (S.acct && S.acct.org); if (o) o.name = 'Org ' + X; render(); }, [X, evId]).catch(e => console.log('inject err', e.message.slice(0, 200)));
  let hs = await tour();
  ok('script text never runs on any screen', !(await p.evaluate(() => window.__x)), 'flag=' + await p.evaluate(() => window.__x) + ' imgs=' + await p.evaluate(() => document.querySelectorAll('img[src="x"]').length));
  ok('markup text does not widen any page', hs <= 1, hs);
  // search
  await p.evaluate(() => { S.ev = null; S.tab = 'home'; render(); document.querySelector('[data-a=search]').click(); }); await p.waitForTimeout(300);
  const si = await p.$('#layer input'); if (si) { await si.fill('<img'); await p.waitForTimeout(400); } ok('search with markup is safe', !(await p.evaluate(() => window.__x)), await p.evaluate(() => document.querySelectorAll('#layer .row').length + ' rows'));
  await p.evaluate(() => { S.sheet = null; renderLayer(); });
  // public pages for the event
  const slug = await p.evaluate((id) => byId('ed_events', id).slug, evId);
  for (const k of ['e','v','r','c','k']) { const pg = await c.newPage(); let f = 0; pg.on('pageerror', e => errs.push('pub ' + k + ' ' + e.message)); await pg.goto('http://127.0.0.1:8765/?demo#/' + k + '/' + slug); await pg.waitForTimeout(900); f = await pg.evaluate(() => window.__x); ok('public page /' + k + '/ safe', !f, (await pg.evaluate(() => document.body.innerText.slice(0, 50).replace(/\n/g, ' | ')))); await pg.close(); }
  // 2. very long and unusual text
  const L = 'Supercalifragilisticexpialidocious'.repeat(9), U = 'Señor José 🙏🏽 Ærø Ñandú 日本語 مرحبا';
  await p.evaluate(async ([L, U, evId]) => { await save('ed_events', Object.assign({}, byId('ed_events', evId), { title: L, place: L, about: L, purpose: U, theme: U }));
    await save('ed_tasks', { event_id: evId, title: L, phase: 'planning', area: 'Admin', owner: L, due_on: TODAY, done: false }); await save('ed_tasks', { event_id: evId, title: U, phase: 'planning', owner: U, due_on: TODAY, done: false });
    await save('ed_people', { name: L, phone: '5'.repeat(40), email: L + '@example.com', groups: ['Volunteer'] }); await save('ed_people', { name: U, groups: ['Volunteer'] });
    await save('ed_expenses', { event_id: evId, title: L, amount: 123456789.129 }); await save('ed_todos', { title: L, owner: L, done: false }); await save('ed_equipment', { name: L, category: L, location: L, quantity: 99999 }); render(); }, [L, U, evId]);
  hs = await tour(); ok('300-letter words wrap, no sideways scroll at 390', hs <= 1, hs);
  await p.setViewportSize({ width: 320, height: 640 }); hs = await tour(); ok('same at 320', hs <= 1, hs);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(200); hs = await tour(); ok('same at 1440', hs <= 1, hs); await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate((id) => { openEvent(id); S.evTab = 'money'; render(); }, evId); await p.waitForTimeout(200); await p.screenshot({ path: 'a1-money-long.png' });
  console.log('  money tiles:', await p.evaluate(() => [...document.querySelectorAll('main .stat')].map(s => s.innerText.replace(/\n/g, '=')).join(' ; ')));
  // 3. money maths with awkward numbers
  console.log('  money() samples:', await p.evaluate(() => [0.1 + 0.2, 1234.5, -50, 1e12, 0.005, NaN, '12abc', ''].map(v => money(v)).join(' | ')), '| num():', await p.evaluate(() => ['1,234.50', '$40', '-5', 'abc', '1e3', ' 12 '].map(v => num(v)).join(' | ')));
  console.log('errors', errs.length, errs.slice(0, 8)); await b.close(); })();
