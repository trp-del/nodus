// Read only: the Derived links and Mentioned in heads, their arrows, and the Show more buttons on Busy place.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page;
  await L.go('Review: Dana Okafor'); await sleep(1500);
  console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#main-content-container .lk-list-head')].map(h => ({ kind: h.closest('.lk-list')?.dataset.kind, text: h.textContent.trim().slice(0, 30), cls: h.className, box: (r => [r.left, r.top, r.width].map(Math.round))(h.getBoundingClientRect()), fold: (f => f && [f.className, ...(r => [r.left, r.top, r.width].map(Math.round))(f.getBoundingClientRect())])(h.querySelector('.lk-fold') || h.parentElement.querySelector(':scope > .lk-fold')) }))), null, 0));
  await L.go('Review: Busy place'); await sleep(1500);
  console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#main-content-container .lk-relwrap button, #main-content-container .lk-relwrap [class*=more]')].filter(e => /more|fewer/i.test(e.textContent)).slice(0, 4).map(e => [e.tagName, e.className, e.textContent.trim().slice(0, 20)]))));
  await L.tidy(); process.exit(0);
})();
