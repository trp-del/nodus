// 19 again: is it the pointer arriving on the tag, or the press, that moves the number of empty properties? (sidebar)
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec } = require('./move.js');
(async () => {
  const L = await start({ width: 1280, height: 820, scale: 2 }); const page = L.page;
  const css = `#right-sidebar .ls-block[blockid="${uid('filled')}"]`, res = {};
  const setup = async () => { await page.mouse.move(1250, 60); await L.go('Review: Dana Okafor'); await page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.()); await page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:Review: Node kinds')); await page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); await sleep(2500); await page.evaluate(css => document.querySelector(css).scrollIntoView({ block: 'center' }), css); await sleep(600); };
  const at = sel => page.evaluate(({ css, sel }) => { const t = document.querySelector(css + ' ' + sel); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, { css, sel });
  const moved = a => a.moved.filter(m => m.steps).map(m => `${m.k.split('|')[0]} "${m.k.split('|')[2]}" dx ${m.dx} dy ${m.dy} at ${m.first} ${m.kind}`);
  for (const n of [1, 2]) {
    action('19: pointer onto the tag ' + n); await setup(); const t = await at('a.tag');
    res['hover-' + n] = moved(await rec(L, 'hover19-' + n, () => page.mouse.move(t.x, t.y, { steps: 4 }), { ms: 700, dir: path.join(DATA, 'frames', 'pics2'), frames: n === 1 }));
    action('19: pointer onto the words ' + n); await page.mouse.move(1250, 60); await sleep(600); const w = await at('.block-title-wrap');
    res['words-' + n] = moved(await rec(L, 'words19-' + n, () => page.mouse.move(w.x, w.y, { steps: 4 }), { ms: 700, dir: path.join(DATA, 'frames', 'pics2'), frames: false }));
  }
  console.log(JSON.stringify(res, null, 1)); fs.writeFileSync(path.join(DATA, 'hover19.json'), JSON.stringify(res, null, 1));
  await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); }); await L.tidy(); process.exit(0);
})();
