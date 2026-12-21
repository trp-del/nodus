// 16 again: in Search, the dot of a bullet's row against the # and P of a tag's and a property's row, and the dot on a page.
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 820 }); const page = L.page, kb = page.keyboard;
  action('16: the dots in Search'); await L.go('Review: Node kinds'); await sleep(1500); await L.lib();
  const pageDot = await page.evaluate(u => { const d = document.querySelector(`#main-content-container .ls-block[blockid="${u}"] .bullet-container .bullet`); const s = getComputedStyle(d); return { bg: s.backgroundColor, box: window.__rv.box(d) && { ink: window.__rv.box(d).ink, contrast: window.__rv.box(d).contrast } }; }, uid('plain'));
  await L.run('lk-search'); await sleep(900); await kb.type('bill', { delay: 50 }); await sleep(1600); await L.lib();
  const rows = await page.evaluate(() => [...document.querySelectorAll('.lk-search-pop .lk-row')].filter(r => r.getClientRects().length).slice(0, 6).map(r => { const d = r.querySelector('.lk-bul'); const s = getComputedStyle(d, '::before'); const b = window.__rv.box(d); return { words: r.querySelector('.lk-words')?.textContent.trim().slice(0, 30), kind: d.dataset.lkKind || 'bullet', before: s.backgroundColor, w: s.width, ink: b && b.ink, contrast: b && b.contrast }; }));
  await kb.press('Escape'); await kb.press('Escape');
  const res = { pageDot, rows }; console.log(JSON.stringify(res, null, 1)); fs.writeFileSync(path.join(DATA, 'dot16.json'), JSON.stringify(res, null, 1));
  await L.tidy(); process.exit(0);
})();
