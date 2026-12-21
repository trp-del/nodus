// Re-check: the arrow of each list's heading on Review: Dana Okafor — where it is, whether it shows when pointed at,
// what lies under its middle, and how many rows the list shows before and after a press there.  -> data/dlcheck.json
const { fs, path, sleep, start, action, DATA } = require('./common.js');
(async () => {
  const L = await start(); const page = L.page; action('re-check Derived links arrow');
  await L.go('Review: Dana Okafor'); await sleep(1500);
  const out = [];
  for (const kind of ['assoc', 'mentions', 'property']) {
    const pos = await page.evaluate(kind => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === kind); l.scrollIntoView({ block: 'center' }); const f = l.querySelector(':scope > .lk-list-head > .lk-fold'); const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, kind);
    await sleep(300); await page.mouse.move(pos.x, pos.y); await sleep(500);
    const before = await page.evaluate(({ kind, x, y }) => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === kind); const f = l.querySelector(':scope > .lk-list-head > .lk-fold'); const e = document.elementFromPoint(x, y); const rows = [...l.querySelectorAll('.lk-row')].filter(r => r.getClientRects().length).length; return { opacityPointed: getComputedStyle(f).opacity, visibility: getComputedStyle(f).visibility, underMiddle: e ? e.tagName.toLowerCase() + '.' + [...e.classList].join('.') : null, underIsArrow: !!(e && f.contains(e)), rows, heading: l.querySelector('.lk-plain')?.textContent.trim() }; }, { kind, ...pos });
    await page.mouse.down(); await page.mouse.up(); await sleep(900);
    const after = await page.evaluate(kind => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === kind); return [...l.querySelectorAll('.lk-row')].filter(r => r.getClientRects().length).length; }, kind);
    out.push({ kind, arrow: pos, ...before, rowsAfter: after });
    if (after !== before.rows) { await page.mouse.down(); await page.mouse.up(); await sleep(900); }
  }
  fs.writeFileSync(path.join(DATA, 'dlcheck.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
  await L.tidy(); process.exit(0);
})();
