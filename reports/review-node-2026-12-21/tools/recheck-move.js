// Findings 2, 3 and 19 recorded again on the newest plugin: what moves, by how much, in how many frames.
// node recheck-move.js [only regex] -> data/recheck-move-<version>.json / .md
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec, say } = require('./move.js');
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const MAIN = '#main-content-container';
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  const version = await page.evaluate(() => ([...document.querySelectorAll('iframe')].map(f => f.src).find(s => /nodus/.test(s)) || '').replace(/.*__v__=/, ''));
  const out = [], md = [`# Movement, measured again on ${version}`, ''];
  const sidebarOff = () => page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  const run = async (name, go, act, back, ms = 1200) => {
    if (only && !only.test(name)) return;
    for (const n of [1, 2]) {
      action(`recheck-move ${version}: ${name} ${n}`);
      await kb.press('Escape'); await go(); await sleep(600);
      const a = await rec(L, `${name}-${n}`, act, { ms, dir: path.join(DATA, 'frames', 'recheck'), frames: false });
      const w = a.moved.filter(m => m.steps), first = w.length ? Math.min(...w.map(m => m.first)) : null;
      a.wait = first != null ? first - (a.pressAt ?? a.actAt) : null;
      out.push(a); md.push(say(a), `wait before the first move: ${a.wait} ms`, '');
      console.log(`${name}-${n}`.padEnd(44), 'wait', a.wait, 'moved', w.length, 'biggest', w.reduce((m, x) => Math.max(m, Math.abs(x.dy || 0), Math.abs(x.dx || 0)), 0), 'jumps', w.filter(x => x.kind === 'jump').length, a.note);
      if (back) await back(); await sleep(700);
    }
  };
  // 2. a tagged bullet opened in Direct: press into its words, then leave by Escape
  const openGas = async () => { await sidebarOff(); await L.go('Review: Middle'); await sleep(1500); await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /^Linked gas bill/.test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || '')); if (!r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); await sleep(2000);
    await page.evaluate(u => { const e = document.querySelector(`#main-content-container .lk-open .ls-block[blockid="${u}"]`); e.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 60; }, uid('L-filled')); await sleep(500); };
  const gasWords = () => page.evaluate(u => { const r = document.querySelector(`#main-content-container .lk-open .ls-block[blockid="${u}"] .block-title-wrap`).getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, uid('L-filled'));
  await run('2 press into an opened bullet', openGas, async () => { const p = await gasWords(); await page.mouse.click(p.x, p.y); });
  await run('2 leave it by Escape', async () => { await openGas(); const p = await gasWords(); await page.mouse.click(p.x, p.y); await sleep(1000); }, () => kb.press('Escape'));
  // 19. in the sidebar, a press on the tag of a bullet with empty properties
  const side = async () => { await L.go('Review: Dana Okafor'); await sidebarOff(); await page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:Review: Node kinds')); await page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); await sleep(2500);
    await page.evaluate(u => document.querySelector(`#right-sidebar .ls-block[blockid="${u}"]`).scrollIntoView({ block: 'center' }), uid('filled')); await sleep(500); };
  const tagAt = () => page.evaluate(u => { const t = document.querySelector(`#right-sidebar .ls-block[blockid="${u}"] .block-tags a.tag, #right-sidebar .ls-block[blockid="${u}"] a.tag`); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, uid('filled'));
  await run('19 sidebar: press on the tag', side, async () => { const p = await tagAt(); await page.mouse.click(p.x, p.y); }, async () => { await kb.press('Escape'); await sidebarOff(); });
  // 3. Now in Todo, in the sidebar: press Now on a task, then take it out again
  const todo = async () => { await sidebarOff(); await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800); await page.evaluate(() => { for (let e = document.querySelector('#right-sidebar .lk-todo'); e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0; }); await sleep(300); };
  const nowAt = () => page.evaluate(() => { const r = [...document.querySelectorAll('#right-sidebar .lk-todo .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith('Order timber')); const s = r.querySelector('.lk-end').getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top + s.height / 2 }; });
  await run('3 Now on a task (sidebar)', todo, async () => { const p = await nowAt(); await page.mouse.move(p.x, p.y); await sleep(300); await page.mouse.click(p.x, p.y); }, async () => { await sleep(600); const q = await nowAt(); await page.mouse.move(q.x, q.y); await sleep(300); await page.mouse.click(q.x, q.y); await sleep(1500); await sidebarOff(); }, 1600);
  fs.writeFileSync(path.join(DATA, `recheck-move-${version}.json`), JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(DATA, `recheck-move-${version}.md`), md.join('\n'));
  await sidebarOff(); await L.tidy(); process.exit(0);
})();
