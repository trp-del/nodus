// Does a press on Derived links' arrow, or its words, fold it? Counts its rows on screen before and after (read, two presses, undone).
const { sleep, start } = require('./common.js');
const KIND = process.argv[2] || 'assoc';
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page;
  await L.go('Review: Dana Okafor'); await sleep(1500);
  const st = () => page.evaluate(KIND => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === KIND); const h = l.querySelector(':scope > .lk-list-head'); h.scrollIntoView({ block: 'center' }); const f = h.querySelector('.lk-fold'); const w = [...h.querySelectorAll('*')].find(e => e.children.length === 0 && /(Derived links|Related to|Mentioned in)/.test(e.textContent)); const r = f.getBoundingClientRect(), q = w.getBoundingClientRect(); return { rows: l.querySelectorAll('.lk-row').length, visibleRows: [...l.querySelectorAll('.lk-row')].filter(e => e.getClientRects().length).length, h: Math.round(l.getBoundingClientRect().height), cls: l.className, fold: { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, pe: getComputedStyle(f).pointerEvents }, words: { x: q.left + 10, y: q.top + q.height / 2, tag: w.tagName + '.' + w.className }, at: (e => e && e.tagName + '.' + e.className)(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; }, KIND);
  let s = await st(); console.log('before', JSON.stringify(s));
  await page.mouse.move(s.fold.x, s.fold.y); await sleep(300); await page.mouse.click(s.fold.x, s.fold.y); await sleep(900);
  let t = await st(); console.log('after arrow', JSON.stringify(t));
  if (t.visibleRows !== s.visibleRows) { await page.mouse.click(t.fold.x, t.fold.y); await sleep(900); }
  s = await st(); await page.mouse.click(s.words.x, s.words.y); await sleep(900); t = await st(); console.log('after words', JSON.stringify(t));
  if (t.visibleRows !== s.visibleRows) { await page.mouse.click(t.words.x, t.words.y); await sleep(900); }
  console.log('end', JSON.stringify(await st()));
  await L.tidy(); process.exit(0);
})();
