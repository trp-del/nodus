// Part 3 in motion: fold and unfold, open in place, bands, Show more, the find line, the ⋯ menus, Select several. Each twice,
// recorded frame by frame (move.js). node fold.js [only words] [frames]  -> data/fold.json and fold.md
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec, say } = require('./move.js');
const [onlyArg = '', framesArg = ''] = process.argv.slice(2);
const FRAMES = framesArg === 'frames';
const MAIN = '#main-content-container';
const OUTN = process.env.RV_OUT || 'fold';
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page;
  const center = css => page.evaluate(css => { const e = typeof css === 'string' ? document.querySelector(css) : null; if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2 }; }, css);
  const findCss = (sel, re) => page.evaluate(({ sel, re }) => { const all = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length && new RegExp(re).test(e.textContent)); if (!all.length) return null; const e = all[0]; e.setAttribute('data-rv-target', '1'); return true; }, { sel, re });
  const press = async (sel, re, dx = null) => { await page.evaluate(() => document.querySelectorAll('[data-rv-target]').forEach(e => e.removeAttribute('data-rv-target'))); if (!(await findCss(sel, re))) throw new Error('not found: ' + sel + ' ' + re); const p = await page.evaluate(dx => { const e = document.querySelector('[data-rv-target]'); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: dx == null ? r.left + Math.min(r.width / 2, 30) : r.left + dx, y: r.top + Math.min(r.height / 2, 12) }; }, dx); await page.mouse.move(p.x, p.y); await sleep(250); await page.mouse.click(p.x, p.y); };
  const results = [], md = ['# The links sections in motion', ''];
  const run = async (name, go, act, back) => {
    if (onlyArg && !new RegExp(onlyArg).test(name)) return;
    for (const n of [1, 2]) {
      action(`fold: ${name} ${n}`);
      await page.keyboard.press('Escape'); await go(); await sleep(500);
      const a = await rec(L, `${name}-${n}`, act, { ms: 1400, dir: path.join(DATA, 'frames', 'fold'), frames: FRAMES });
      const w = a.moved.filter(m => m.steps); const first = w.length ? Math.min(...w.map(m => m.first)) : null, last = w.length ? Math.max(...w.map(m => m.lastT)) : null;
      a.wait = first != null ? first - (a.pressAt ?? a.actAt) : null; a.dur = first != null ? last - first : null;
      results.push(a); md.push(say(a), `wait before the first move: ${a.wait} ms; moving for ${a.dur} ms`, '');
      console.log(`${name}-${n}`.padEnd(40), 'wait', a.wait, 'dur', a.dur, 'moved', w.length, 'flashes', a.flashes.length, a.note);
      if (back) { await back(); await sleep(900); }
      fs.writeFileSync(path.join(DATA, OUTN + '.json'), JSON.stringify(results, null, 1)); fs.writeFileSync(path.join(DATA, OUTN + '.md'), md.join('\n'));
    }
  };
  const dana = () => L.go('Review: Dana Okafor');
  // a type, a list, the whole section: fold, then unfold
  await run('fold a type (Call)', dana, () => press(`${MAIN} .lk-group-head`, '^Call', 4), () => press(`${MAIN} .lk-group-head`, '^Call', 4));
  await run('unfold a type (Call)', async () => { await dana(); await press(`${MAIN} .lk-group-head`, '^Call', 4); await sleep(900); }, () => press(`${MAIN} .lk-group-head`, '^Call', 4));
  await run('fold a list (Related to)', dana, () => press(`${MAIN} .lk-list-head`, 'Related to', 6), () => press(`${MAIN} .lk-list-head`, 'Related to', 6));
  await run('unfold a list (Related to)', async () => { await dana(); await press(`${MAIN} .lk-list-head`, 'Related to', 6); await sleep(900); }, () => press(`${MAIN} .lk-list-head`, 'Related to', 6));
  await run('fold the section', dana, () => press(`${MAIN} .lk-relsec > .lk-relhead`, 'Direct Page Links', 30), () => press(`${MAIN} .lk-relsec > .lk-relhead`, 'Direct Page Links', 30));
  await run('unfold the section', async () => { await dana(); await press(`${MAIN} .lk-relsec > .lk-relhead`, 'Direct Page Links', 30); await sleep(900); }, () => press(`${MAIN} .lk-relsec > .lk-relhead`, 'Direct Page Links', 30));
  await run('fold Derived links', dana, () => press(`${MAIN} .lk-list-head`, '^Derived links', 6), () => press(`${MAIN} .lk-list-head`, '^Derived links', 6));
  // a row opened in place and closed
  const mid = () => L.go('Review: Middle');
  await run('open a row (gas bill)', mid, () => press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8), () => press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8));
  await run('close a row (gas bill)', async () => { await mid(); await press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8); await sleep(1800); }, () => press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8));
  // a value opened by its arrow inside the opened row (Bill Occurence of: › Electricity)
  const gasOpen = () => page.evaluate(() => !![...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /^Linked gas bill/.test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || ''))?.querySelector(':scope > .lk-open'));
  const openGas = async () => { await mid(); await sleep(600); if (!(await gasOpen())) { await press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8); await sleep(1800); } };
  const closeGas = async () => { if (await gasOpen()) { await press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8); await sleep(900); } };
  const valueArrow = () => page.evaluate(() => { const v = [...document.querySelectorAll('#main-content-container .lk-open .property-k')].find(e => e.textContent.trim() === 'Bill Occurence of')?.closest('.bottom-property-pill, .property-pair')?.querySelector('a.page-ref'); const r = v.getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height / 2 }; });
  await run('open a value by its arrow', openGas, async () => { const p = await valueArrow(); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); }, async () => { const p = await valueArrow(); if (p) { await page.mouse.click(p.x, p.y); await sleep(900); } await closeGas(); });
  await run('close a value by its arrow', async () => { await openGas(); const p = await valueArrow(); await page.mouse.click(p.x, p.y); await sleep(1800); }, async () => { const p = await valueArrow(); await page.mouse.move(p.x, p.y); await sleep(200); await page.mouse.click(p.x, p.y); }, closeGas);
  // a row inside an opened row: the gas bill's own Derived links row "Electricity, October"
  await run('open a row inside an opened row', openGas, () => press(`${MAIN} .lk-open .lk-row`, 'Electricity, October', 8), async () => { await press(`${MAIN} .lk-open .lk-row`, 'Electricity, October', 8); await sleep(900); await closeGas(); });
  // a derived row's band
  const hub = () => L.go('Review: Hub');
  await run('open a derived band', hub, () => press(`${MAIN} .lk-relwrap .lk-row .lk-viaw`, 'Review: Middle', 20), () => press(`${MAIN} .lk-relwrap .lk-row .lk-viaw`, 'Review: Middle', 20));
  await run('close a derived band', async () => { await hub(); await press(`${MAIN} .lk-relwrap .lk-row .lk-viaw`, 'Review: Middle', 20); await sleep(1500); }, () => press(`${MAIN} .lk-relwrap .lk-row .lk-viaw`, 'Review: Middle', 20));
  await run('open a derived row by its arrow', hub, () => press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8), () => press(`${MAIN} .lk-relwrap .lk-row`, 'Linked gas bill', 8));
  // Show more and Show fewer, on the page named 210 times
  const busy = () => L.go('Review: Busy place');
  await run('show more', busy, () => press(`${MAIN} .lk-more`, 'more', 10), () => press(`${MAIN} .lk-more`, 'fewer', 10));
  await run('show fewer', async () => { await busy(); await press(`${MAIN} .lk-more`, 'more', 10); await sleep(1500); }, () => press(`${MAIN} .lk-more`, 'fewer', 10));
  // the find line
  await run('the find line', dana, async () => { await L.run('lk-relations-find'); await sleep(600); await page.keyboard.type('cafe', { delay: 60 }); }, async () => { await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); });
  // the ⋯ menus: Organize by Flat list and back, Sort by Name
  const dots = async () => { await press(`${MAIN} .lk-list-head .lk-dots`, '', 10); await sleep(700); };
  const item = async re => { await press('button.lk-item', re, 20); await sleep(500); };
  const pick = async (sub, word) => { await dots(); await item('^\\s*' + sub); await item('^\\s*' + word); };
  await run('Organize by: Flat list', dana, () => pick('Organize by', 'Flat list'), () => pick('Organize by', 'Type'));
  await run('Organize by: Type (back)', async () => { await dana(); await pick('Organize by', 'Flat list'); await sleep(1200); }, () => pick('Organize by', 'Type'));
  await run('Sort by: Name', async () => { await dana(); await pick('Organize by', 'Flat list'); await sleep(1200); }, () => pick('Sort by', 'Name'), async () => { await pick('Sort by', 'Date'); await sleep(900); await pick('Organize by', 'Type'); });
  await run('Select several', dana, async () => { await dots(); await item('^\\s*Select several'); }, async () => { await page.keyboard.press('Escape'); await sleep(500); await page.keyboard.press('Escape'); });
  fs.writeFileSync(path.join(DATA, 'fold.json'), JSON.stringify(results, null, 1));
  fs.writeFileSync(path.join(DATA, 'fold.md'), md.join('\n'));
  await page.keyboard.press('Escape'); await L.tidy(); process.exit(0);
})();
