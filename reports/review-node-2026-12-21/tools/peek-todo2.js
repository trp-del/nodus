// Read only: what is under the pointer at Todo's view buttons and at a day, and what the document holds after a press there.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800);
  const info = await page.evaluate(() => { const b = [...document.querySelectorAll('#right-sidebar .lk-todo .lk-change')]; return b.map(e => { const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { t: e.textContent.trim(), r: [r.left, r.top, r.width, r.height].map(Math.round), at: at && (at.tagName + '.' + String(at.className).slice(0, 50)), same: at === e || e.contains(at) }; }); });
  console.log(JSON.stringify(info));
  const before = await page.evaluate(() => document.querySelectorAll('body *').length);
  const b = info[0]; await page.mouse.click(b.r[0] + b.r[2] / 2, b.r[1] + b.r[3] / 2); await sleep(900);
  console.log('nodes', before, await page.evaluate(() => document.querySelectorAll('body *').length));
  console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[class*=lk-menu], [class*=lk-pop], .lk-item')].filter(e => e.getClientRects().length).slice(0, 12).map(e => e.tagName + '.' + String(e.className).slice(0, 40) + '|' + e.textContent.trim().slice(0, 30)))));
  await kb.press('Escape'); await L.tidy(); process.exit(0);
})();
