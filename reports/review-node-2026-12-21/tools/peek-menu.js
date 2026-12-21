// Read only: what the ⋯ of a property's list opens, item by item.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page;
  await L.go('Review: Dana Okafor'); await sleep(1500);
  const p = await page.evaluate(() => { const d = document.querySelector('#main-content-container .lk-list-head .lk-dots'); const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(p.x, p.y); await sleep(900);
  console.log(JSON.stringify(await page.evaluate(() => { const m = [...document.querySelectorAll('body *')].filter(e => /Organize by/.test(e.textContent) && e.children.length > 2 && e.getClientRects().length).pop(); if (!m) return 'none'; return { cls: m.className, kids: [...m.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()).slice(0, 40).map(e => `${e.tagName}.${String(e.className).slice(0, 40)}|${e.parentElement.tagName}.${String(e.parentElement.className).slice(0, 40)}|${e.textContent.trim().slice(0, 24)}`) }; })));
  await page.keyboard.press('Escape'); await L.tidy(); process.exit(0);
})();
