// Todo, in the sidebar and as its own page: at rest in each grouping, and in motion (add, Done and undo, Now, change the
// day, write in a task's words). node todo.js [side|page] [frames]  -> data/todo-<where>.json and .md
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec, say } = require('./move.js');
const [where = 'side', framesArg = ''] = process.argv.slice(2);
const FRAMES = framesArg === 'frames';
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  const ROOT = where === 'side' ? '#right-sidebar .lk-todo' : '#main-content-container .lk-todo';
  const open = async () => { await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); }); await L.go('Review: Dana Okafor'); await L.run(where === 'side' ? 'lk-todo-side' : 'lk-todo'); await sleep(1500); await page.evaluate(root => { for (let e = document.querySelector(root); e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0; }, ROOT); await sleep(300); };
  const out = { rest: {}, moves: [] }, md = [`# Todo (${where})`, ''];
  const restNow = async label => { action(`todo ${where} rest: ${label}`); await L.lib(); out.rest[label] = await page.evaluate(root => [...document.querySelectorAll(root + ' .lk-row')].filter(e => e.getClientRects().length).map(el => window.__rv.node(el)), ROOT); console.log('rest', label, out.rest[label].length); };
  const menuItems = () => page.evaluate(() => [...document.querySelectorAll('.lk-menu .lk-item, .lk-menu [role="menuitem"]')].filter(e => e.getClientRects().length).map(e => e.textContent.trim()));
  const pressText = async (css, re) => { const p = await page.evaluate(({ css, re }) => { const e = [...document.querySelectorAll(css)].find(e => e.getClientRects().length && new RegExp(re).test(e.textContent.trim())); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 30), y: r.top + r.height / 2 }; }, { css, re }); if (!p) throw new Error('not found ' + css + ' ' + re); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); };
  await open();
  await restNow('default');
  // the groupings: what the two menus offer
  const views = await page.evaluate(root => [...document.querySelectorAll(root + ' .lk-todo-view .lk-change')].map(b => b.textContent.trim()), ROOT);
  out.menus = {};
  if (!process.env.RV_SKIPMENUS) for (const v of views) { await pressText(`${ROOT} .lk-todo-view .lk-change`, '^' + v); await sleep(700); out.menus[v] = await menuItems(); await kb.press('Escape'); await sleep(400); }
  console.log('menus', JSON.stringify(out.menus));
  if (!process.env.RV_SKIPMENUS) for (const [v, items] of Object.entries(out.menus)) for (const it of items.slice(0, 8)) {
    try { await open(); await pressText(`${ROOT} .lk-todo-view .lk-change`, '^' + v.split(' ')[0]); await sleep(600); await pressText('.lk-menu .lk-item, .lk-menu [role="menuitem"]', '^' + it.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'); await sleep(1200); await restNow(`${v} → ${it}`); } catch (e) { console.log('menu', v, it, e.message); }
  }
  await open();
  const cycle = async (name, act, back, ms = 1500) => {
    for (const n of [1, 2]) {
      action(`todo ${where}: ${name} ${n}`); await open();
      const a = await rec(L, `todo-${where}-${name}-${n}`, act, { ms, dir: path.join(DATA, 'frames', 'todo-' + where), frames: FRAMES });
      const w = a.moved.filter(m => m.steps); const f0 = w.length ? Math.min(...w.map(m => m.first)) : null; const dn = (a.downs || []).filter(d => f0 != null && d.t <= f0 + 1).pop(); a.wait = f0 != null ? f0 - (dn ? dn.t : a.actAt) : null; a.pressKind = dn ? dn.type : 'act';
      out.moves.push(a); md.push(say(a), `wait before the first move: ${a.wait} ms`, '');
      console.log(`${name}-${n}`.padEnd(36), 'moved', w.length, 'max', Math.max(0, ...w.map(m => Math.abs(m.dy))), 'flashes', a.flashes.length, a.note);
      if (back) { try { await back(); } catch (e) { console.log('back failed', e.message); } await sleep(900); }
    }
  };
  // add a task from its line
  await cycle('add a task', async () => { await pressText(`${ROOT} .lk-add .lk-field`, ''); await kb.type('Water the plants on the balcony', { delay: 40 }); await kb.press('Enter'); }, async () => {
    await page.evaluate(async () => { const api = window.logseq.api; const r = await api.datascript_query('[:find ?u :where [?b :block/title "Water the plants on the balcony"] [?b :block/uuid ?u]]'); for (const [u] of r) await api.remove_block(u); }); });
  // tick Done, then the same press again (undo)
  const statusOf = re => pressText(`${ROOT} .lk-row .lk-status`, '').then(() => {});
  const pressStatus = async title => { const p = await page.evaluate(({ root, title }) => { const r = [...document.querySelectorAll(root + ' .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith(title)); const s = r?.querySelector('.lk-status'); if (!s) return null; r.scrollIntoView({ block: 'center' }); const b = s.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, { root: ROOT, title }); if (!p) throw new Error('no task ' + title); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); };
  const setTodo = async key => page.evaluate(async u => { await window.logseq.api.upsert_block_property(u, 'logseq.property/status', 'todo').catch(() => {}); }, uid(key));
  const statusIs = t => page.evaluate(async t => { const r = await window.logseq.api.datascript_query(`[:find ?s :where [?b :block/title "${t}"] [?b :logseq.property/status ?x] [?x :block/title ?s]]`); return r.map(x => x[0]).join(','); }, t);
  if (!process.env.RV_SKIPMENUS) await cycle('tick Done', async () => { await pressStatus('Return the library books'); await sleep(700); return 'status now ' + await statusIs('Return the library books'); }, async () => { await kb.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z'); await sleep(800); console.log('  after undo:', await statusIs('Return the library books')); });
  // Now on a task, and off again
  const pressNow = async title => { const p = await page.evaluate(({ root, title }) => { const r = [...document.querySelectorAll(root + ' .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith(title)); const s = r?.querySelector('.lk-end'); if (!s) return null; r.scrollIntoView({ block: 'nearest' }); const b = s.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, { root: ROOT, title }); if (!p) throw new Error('no Now for ' + title); await page.mouse.move(p.x, p.y); await sleep(300); await page.mouse.click(p.x, p.y); };
  await cycle('press Now', () => pressNow('Order timber for the shed'), () => pressNow('Order timber for the shed'));
  // change its day: press the day, then the first day the menu offers
  if (!process.env.RV_SKIPMENUS) await cycle('change the day', async () => { await pressText(`${ROOT} .lk-row .lk-day`, 'Dec 28'); await sleep(800); const items = await menuItems(); await pressText('.lk-menu .lk-item, .lk-menu [role="menuitem"]', items.find(i => /Tomorrow|Next week|Today/.test(i)) ? '^(Tomorrow|Next week)' : '.'); return 'menu: ' + items.slice(0, 8).join(' / '); },
    async () => { await page.evaluate(async u => { await window.logseq.api.upsert_block_property(u, 'logseq.property/scheduled', Date.UTC(2026, 11, 28)); }, uid('tasksc')); });
  // write in a task's words, long enough to wrap
  await cycle('type a long task', async () => { const p = await page.evaluate(root => { const r = [...document.querySelectorAll(root + ' .lk-row')].find(r => /Book the boiler/.test(r.textContent)); const w = r.querySelector('.lk-words').getBoundingClientRect(); return { x: w.left + 40, y: w.top + 10 }; }, ROOT); await page.mouse.click(p.x, p.y); await sleep(900); await kb.press('End'); await kb.type(' and ask them to look at the radiator in the back room, which has been cold since the autumn', { delay: 25 }); }, async () => { await kb.press('Escape'); await page.evaluate(async u => { await window.logseq.api.update_block(u, 'Book the boiler service'); }, uid('tasksc')); }, 2500);
  fs.writeFileSync(path.join(DATA, `todo-${where}.json`), JSON.stringify(out, null, 1));
  fs.writeFileSync(path.join(DATA, `todo-${where}.md`), md.join('\n'));
  await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); }); await L.tidy(); process.exit(0);
})();
