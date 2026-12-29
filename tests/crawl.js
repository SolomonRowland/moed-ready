const { chromium } = require('playwright');
const W = +(process.env.W || 390), H = W > 1000 ? 900 : 844;
const SKIP = /^(nav|close|sheet-save|sheet-del|reset-demo|leave-demo|sign-out|delete-event|leave-org|search|open-settings|close-settings|mtg-back|ev-back|back|undo|theme|update-app|rec-start|st-go|import|print|share|copy|dl-|export|backup|mtg-print|mtg-pdf|mtg-agenda|call|text|email|open-link|min-tab|ev-tab|sub-tab|dir-tab|mine-tab|home-jump|open-event|mtg-open|mi-done|fu-done|toggle|task-done|check)/;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block', hasTouch: W < 800 });
  const p = await c.newPage(); const errs = []; let where = '';
  p.on('pageerror', e => errs.push(where + ' :: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource/.test(m.text())) errs.push(where + ' :: console ' + m.text().slice(0, 160)); });
  p.on('dialog', d => d.dismiss());
  const issues = [];
  const audit = async (scope) => { const r = await p.evaluate((scope) => {
      const out = [], root = scope === 'sheet' ? document.querySelector('#layer .sheet') : document.querySelector('#app'); if (!root) return out;
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push('hscroll page ' + document.documentElement.scrollWidth);
      if (scope === 'sheet' && root.scrollWidth > root.clientWidth + 1) out.push('hscroll sheet');
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const desc = e => (e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal !== undefined ? '' : e.className).split(' ').slice(0, 2).join('.') + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28) + '"');
      // tap targets
      root.querySelectorAll('button,a[href],input[type=checkbox],select').forEach(e => { if (!vis(e) || e.closest('.docprev,.minutes,.transcript,.hsteps')) return; const r = e.getBoundingClientRect(); let h = r.height, w = r.width; if (e.type === 'checkbox') { const l = e.closest('label'); if (l) { const q = l.getBoundingClientRect(); h = q.height; w = q.width; } } if ((h < 30 || w < 30) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline') && !e.classList.contains('link')) out.push('small ' + Math.round(w) + 'x' + Math.round(h) + ' ' + desc(e)); if (r.right > innerWidth + 1 || r.left < -1) { if (!e.closest('.tabs,.subtabs,.chips,.hscroll,[style*="overflow"]')) out.push('offscreen ' + desc(e)); } });
      // empty buttons
      root.querySelectorAll('button').forEach(e => { if (vis(e) && !e.textContent.trim() && !e.getAttribute('aria-label') && !e.querySelector('svg,img')) out.push('empty button ' + desc(e)); });
      // overlap among siblings-ish inside rows/cards/heads
      root.querySelectorAll('.row,.sec,.hrow,.card,.acts,.btnrow,.toolbar,.filters,.stats,.fgrid').forEach(box => { if (!vis(box)) return; const kids = [...box.querySelectorAll(':scope > *, :scope > .main > *')].filter(vis).filter(k => !['absolute', 'fixed'].includes(getComputedStyle(k).position)); for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue; const a = kids[i].getBoundingClientRect(), d = kids[j].getBoundingClientRect(); const ox = Math.min(a.right, d.right) - Math.max(a.left, d.left), oy = Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top); if (ox > 2 && oy > 2) out.push('overlap ' + desc(kids[i]) + ' x ' + desc(kids[j]) + ' in ' + box.className.split(' ')[0]); } });
      // clipped text in buttons and pills
      root.querySelectorAll('.btn,.pill,.stat .k,.stat .v').forEach(e => { if (vis(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis') out.push('clipped ' + desc(e)); });
      root.querySelectorAll('img').forEach(e => { if (vis(e) && e.complete && !e.naturalWidth) out.push('broken img'); });
      return [...new Set(out)]; }, scope);
    r.forEach(x => issues.push(where + ' [' + scope + '] ' + x)); };
  const closeAll = async () => { await p.evaluate(() => { S.sheet = null; if (window.S && S.wiz) S.wiz = null; try { renderLayer(); } catch (e) {} }); await p.waitForTimeout(60); };
  const sheets = async () => { const acts = await p.evaluate(() => [...new Set([...document.querySelectorAll('#app [data-a]')].filter(e => e.offsetWidth).map(e => e.getAttribute('data-a')))]);
    for (const a of acts) { if (SKIP.test(a)) continue; const base = where; where = base + ' > ' + a;
      try { const st = await p.evaluate(() => JSON.stringify([S.tab, S.evTab, S.sub, S.dirTab, S.mtg, S.ev && S.ev.id]));
        const el = await p.$('#app [data-a="' + a + '"]'); if (!el) { where = base; continue; } await el.click({ timeout: 1500, force: true }).catch(() => {}); await p.waitForTimeout(220);
        if (await p.$('#layer .sheet')) { await audit('sheet'); await closeAll(); }
        const st2 = await p.evaluate(() => JSON.stringify([S.tab, S.evTab, S.sub, S.dirTab, S.mtg, S.ev && S.ev.id])); if (st2 !== st) { await p.evaluate((st) => { const v = JSON.parse(st); S.tab = v[0]; S.evTab = v[1]; S.sub = v[2]; S.dirTab = v[3]; S.mtg = v[4]; S.ev = v[5] ? byId('ed_events', v[5]) : null; render(); }, st); await p.waitForTimeout(120); }
      } catch (e) { errs.push(where + ' :: crawl ' + e.message.slice(0, 100)); } where = base; } };
  await p.goto('http://127.0.0.1:8765/?demo'); await p.waitForTimeout(1300);
  const visit = async (name, fn) => { where = name; await p.evaluate(fn); await p.waitForTimeout(250); await audit('page'); if (!process.env.NOSHEETS) await sheets(); };
  await visit('home', () => { S.ev = null; S.mtg = null; S.tab = 'home'; render(); });
  await visit('mine', () => { S.tab = 'mine'; render(); });
  await visit('mine-created', () => { S.mineTab = 'created'; render(); });
  await visit('events', () => { S.mineTab = 'assigned'; S.tab = 'events'; render(); });
  await visit('people', () => { S.tab = 'directory'; S.dirTab = 'contacts'; render(); });
  await visit('equipment', () => { S.dirTab = 'equipment'; render(); });
  await visit('budget', () => { S.dirTab = 'budget'; render(); });
  await visit('board', () => { S.tab = 'board'; render(); });
  const mids = await p.evaluate(() => T('ed_meetings').map(m => m.id));
  for (const id of mids) await visit('meeting ' + id.slice(0, 4), new Function(`S.tab='board'; S.mtg='${id}'; render();`));
  await visit('settings', () => { S.mtg = null; S.prevTab = 'home'; S.tab = 'settings'; S.setSec = null; render(); });
  const secs = await p.evaluate(() => [...document.querySelectorAll('[data-a="set-sec"],[data-a="open-settings"][data-v]')].map(e => e.getAttribute('data-v') || e.getAttribute('data-id')).filter(Boolean));
  for (const s of [...new Set(secs)]) await visit('settings/' + s, new Function(`S.tab='settings'; S.setSec='${s}'; render();`));
  const evs = await p.evaluate(() => T('ed_events').map(e => [e.id, e.title]));
  for (const [id, title] of evs.slice(0, +(process.env.EVS || 2))) {
    await p.evaluate((id) => { S.tab = 'events'; openEvent ? openEvent(id) : 0; }, id).catch(() => {}); await p.waitForTimeout(300);
    let areas = await p.evaluate(() => [...document.querySelectorAll('.top .areabar button')].map(b => b.getAttribute('data-v'))); const desk = !areas.length; if (desk) areas = ['overview','plan','people','prayer','money'];
    for (const a of areas.concat(['share'])) { await visit(title.slice(0, 14) + '/' + a, new Function(`S.evTab='${a}'; render();`));
      const subs = await p.evaluate((a) => [...document.querySelectorAll('main .subtabs button, main .seg-tabs button, .bottomnav [data-a="sub-tab"][data-k="area_' + a + '"]')].map(b => [b.getAttribute('data-a'), b.getAttribute('data-v')]), a);
      for (const [act, v] of subs) { where = title.slice(0, 14) + '/' + a + '/' + v; const el = await p.$(`:is(main,.bottomnav) [data-a="${act}"][data-v="${v}"]`); if (!el) continue; await el.click().catch(() => {}); await p.waitForTimeout(220); await audit('page'); if (!process.env.NOSHEETS) await sheets(); } }
  }
  const uniq = [...new Set(issues)]; console.log('W', W, 'issues', uniq.length); uniq.forEach(x => console.log('  ' + x)); console.log('errors', [...new Set(errs)].length); [...new Set(errs)].forEach(x => console.log('  ' + x));
  await b.close();
})();
