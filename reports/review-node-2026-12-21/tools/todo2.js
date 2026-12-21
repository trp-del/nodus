// Todo in the sidebar, the actions todo.js could not reach: Done through the status menu (and back), the day's own press.
// Puts back what todo.js changed (Show: Backlog ticked; grouping: Day). node todo2.js -> data/todo2-side.json and .md
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec, say } = require('./move.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  const ROOT = '#right-sidebar .lk-todo';
  const open = async () => { await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); }); await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1500); await page.evaluate(root => { for (let e = document.querySelector(root); e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0; }, ROOT); await sleep(300); };
  const at = (css, re) => page.evaluate(({ css, re }) => { const e = [...document.querySelectorAll(css)].find(e => e.getClientRects().length && new RegExp(re).test(e.textContent.trim())); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: e.classList.contains('on') }; }, { css, re });
  const press = async (css, re) => { const p = await at(css, re); if (!p) throw new Error('not found ' + css + ' ' + re); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); await sleep(600); return p; };
  const out = { moves: [], notes: [] }, md = ['# Todo (sidebar), second part', ''];
  // put back: Backlog ticked in Show, grouping by Day
  await open();
  await press(`${ROOT} .lk-todo-view .lk-change`, '.'); const bl = await at('.lk-menu .lk-item', '^Backlog$');
  if (bl && !bl.on) { await page.mouse.click(bl.x, bl.y); await sleep(600); out.notes.push('Backlog ticked again'); }
  await kb.press('Escape'); await sleep(400);
  const views = await page.evaluate(root => [...document.querySelectorAll(root + ' .lk-todo-view .lk-change')].map(b => b.textContent.trim()), ROOT);
  await press(`${ROOT} .lk-todo-view .lk-change`, '^' + views[1].split(' ')[0]); await press('.lk-menu .lk-item', '^Day$'); await kb.press('Escape'); await sleep(400);
  out.notes.push('views now: ' + JSON.stringify(await page.evaluate(root => [...document.querySelectorAll(root + ' .lk-todo-view .lk-change')].map(b => b.textContent.trim()), ROOT)));
  const statusIs = t => page.evaluate(async t => { const r = await window.logseq.api.datascript_query(`[:find ?s :where [?b :block/title "${t}"] [?b :logseq.property/status ?x] [?x :block/title ?s]]`); return r.map(x => x[0]).join(','); }, t);
  const rowPart = (title, part) => page.evaluate(({ root, title, part }) => { const r = [...document.querySelectorAll(root + ' .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith(title)); const s = r?.querySelector(part); if (!s) return null; const b = s.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, inView: b.top > 60 && b.bottom < innerHeight - 10 }; }, { root: ROOT, title, part });
  const cycle = async (name, prep, act, back) => {
    for (const n of [1, 2]) {
      action(`todo side: ${name} ${n}`); await open(); if (prep) await prep();
      const a = await rec(L, `todo2-side-${name}-${n}`, act, { ms: 1800, dir: path.join(DATA, 'frames', 'todo-side'), frames: false });
      const w = a.moved.filter(m => m.steps); const f0 = w.length ? Math.min(...w.map(m => m.first)) : null; const dn = (a.downs || []).filter(d => f0 != null && d.t <= f0 + 1).pop();
      a.wait = f0 != null ? f0 - (dn ? dn.t : a.actAt) : null; a.dur = f0 != null ? Math.max(...w.map(m => m.lastT)) - f0 : null;
      out.moves.push(a); md.push(say(a), `wait from the last press to the first move: ${a.wait} ms; moving for ${a.dur} ms`, '');
      console.log(`${name}-${n}`.padEnd(30), 'wait', a.wait, 'dur', a.dur, 'moved', w.length, 'max', Math.max(0, ...w.map(m => Math.abs(m.dy))), 'jumps', w.filter(m => m.kind === 'jump').length, 'flashes', a.flashes.length, a.note);
      if (back) { try { await back(); } catch (e) { console.log('back failed', e.message); } await sleep(900); }
    }
  };
  const T = 'Return the library books';
  // the status press, then Done in its menu
  const statusMenu = async () => { const p = await rowPart(T, '.lk-status'); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); await sleep(700); out.notes.push('status menu: ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.lk-menu .lk-item')].filter(e => e.getClientRects().length).map(e => e.textContent.trim())))); };
  await cycle('Done from the status menu', statusMenu, async () => { await press('.lk-menu .lk-item', '^Done$'); await sleep(500); return 'status now ' + await statusIs(T); },
    async () => { await page.evaluate(async t => { const api = window.logseq.api; const r = await api.datascript_query(`[:find ?u :where [?b :block/title "${t}"] [?b :block/uuid ?u]]`); for (const [u] of r) await api.upsert_block_property(String(u), 'logseq.property/status', 'Todo'); }, T); console.log('  put back:', await statusIs(T)); });
  // the day's own press on Book the boiler service (Dec 28)
  const dayPress = async () => { const p = await rowPart('Book the boiler', '.lk-day'); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); await sleep(900); const what = await page.evaluate(() => { const els = [...document.querySelectorAll('.lk-menu, [class*=date-picker], [class*=datepicker], [class*=calendar], .ui__popover-content, [role=dialog]')].filter(e => e.getClientRects().length); return els.slice(0, 3).map(e => String(e.className).slice(0, 60) + '|' + e.textContent.trim().slice(0, 80)); }); return 'opened: ' + JSON.stringify(what); };
  await cycle('press the day', null, dayPress, async () => { await kb.press('Escape'); await sleep(400); await kb.press('Escape'); });
  out.notes.push('Book the boiler status: ' + await statusIs('Book the boiler service'));
  fs.writeFileSync(path.join(DATA, 'todo2-side.json'), JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(DATA, 'todo2-side.md'), md.join('\n'));
  console.log(out.notes.join('\n'));
  await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); }); await L.tidy(); process.exit(0);
})();
