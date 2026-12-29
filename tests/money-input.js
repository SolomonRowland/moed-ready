const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const mk = async (o) => { const c = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }, o || {})); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1200); return p; };
  let p = await mk(); const evId = await p.evaluate(() => T('ed_events').find(e => /Tent Revival/.test(e.title)).id);
  const openAdd = async (tab, sub) => { await p.evaluate(([id, tab]) => { S.sheet = null; renderLayer(); openEvent(id); S.evTab = tab; render(); }, [evId, tab]); await p.waitForTimeout(150); await p.evaluate((sub) => { const x = document.querySelector('main [data-v="' + sub + '"]'); x && x.click(); }, sub); await p.waitForTimeout(150); await p.evaluate(() => { const a = document.querySelector('.ws main .addb'); a && a.click(); }); await p.waitForTimeout(350); };
  const saveBtn = async () => { await p.evaluate(() => { const s = document.querySelector('#layer [data-a="sheet-save"]'); s && s.click(); }); await p.waitForTimeout(500); };
  const err = () => p.evaluate(() => (document.querySelector('#layer .err:not([hidden])') || {}).textContent || '');
  for (const v of ['-50', 'abc', '12.999', '1,250.10', '$40', '0', '']) { await openAdd('money', 'expenses'); await p.fill('#layer [name="description"]', 'Amt ' + v); await p.fill('#layer [name="amount"]', v); await saveBtn(); console.log('expense amount "' + v + '" ->', await p.evaluate((v) => { const r = T('ed_expenses').find(x => x.description === 'Amt ' + v); return r ? 'stored ' + r.amount : 'refused'; }, v), '|', await err()); }
  await openAdd('money', 'offerings'); await p.fill('#layer [name="service"]', 'Odd'); await p.fill('#layer [name="cash"]', '10.555'); await p.fill('#layer [name="checks"]', 'abc'); await p.fill('#layer [name="online"]', '1,250.10'); await p.fill('#layer [name="other"]', '-5'); await saveBtn();
  console.log('offering ->', await p.evaluate(() => { const r = T('ed_offerings').find(x => x.service === 'Odd'); return r ? JSON.stringify([r.cash, r.checks, r.online, r.other]) : 'refused'; }), '|', await err());
  // date order: event ending before it starts
  await p.evaluate(() => { S.sheet = null; renderLayer(); }); 
  // two tabs with longer waits
  const p2 = await p.context().newPage(); await p2.goto('http://127.0.0.1:8765/?demo'); await p2.waitForTimeout(1200);
  await p.evaluate(async () => { await save('ed_todos', { title: 'From tab A', done: false }); }); await p.waitForTimeout(1500);
  await p2.evaluate(async () => { await save('ed_todos', { title: 'From tab B', done: false }); }); await p2.waitForTimeout(1500);
  const p3 = await p.context().newPage(); await p3.goto('http://127.0.0.1:8765/?demo'); await p3.waitForTimeout(1200);
  console.log('two tabs, fresh load sees:', await p3.evaluate(() => T('ed_todos').map(x => x.title).filter(t => /From tab/.test(t)).join(',') || 'neither'));
  for (const tz of ['Pacific/Auckland', 'America/Los_Angeles', 'Pacific/Kiritimati']) { const q = await mk({ timezoneId: tz }); console.log('  tz', tz, await q.evaluate(() => 'TODAY=' + TODAY + ' local=' + new Date().toLocaleDateString('en-CA') + ' header=' + document.querySelector('.top').innerText.replace(/\n/g, ' ').slice(0, 70)), 'errs', q.errs.length); await q.close(); }
  console.log('date helpers:', await p.evaluate(() => Object.keys(window).filter(k => typeof window[k] === 'function' && /date|day|fmt/i.test(k)).join(',')));
  console.log('errs', p.errs); await b.close(); })();
