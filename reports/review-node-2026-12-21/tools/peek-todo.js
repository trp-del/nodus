// Read only (presses undone): Todo in the sidebar - its view buttons and what they open, a row's parts, the day's menu.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800);
  const R = '#right-sidebar .lk-todo';
  console.log(JSON.stringify(await page.evaluate(R => ({ view: [...document.querySelectorAll(R + ' .lk-todo-view *')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => e.tagName + '.' + e.className + '|' + e.textContent.trim()), row: (r => r && [...r.querySelectorAll('*')].map(e => e.tagName + '.' + String(e.className).slice(0, 30) + (e.children.length ? '' : '|' + e.textContent.trim().slice(0, 20))).slice(0, 30))(document.querySelector(R + ' .lk-row')) }), R)));
  const clickText = async (css, re) => { const p = await page.evaluate(({ css, re }) => { const e = [...document.querySelectorAll(css)].find(e => e.getClientRects().length && new RegExp(re).test(e.textContent.trim())); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, { css, re }); if (p) await page.mouse.click(p.x, p.y); return p; };
  const popup = () => page.evaluate(() => { const got = (window.__adds || []).filter(n => n.isConnected && n.getClientRects && n.getClientRects().length); window.__adds = []; return got.slice(0, 4).map(m => ({ tag: m.tagName, cls: String(m.className).slice(0, 60), inFrame: false, items: [...m.querySelectorAll('button, [role=menuitem], .lk-item, li')].slice(0, 16).map(i => i.tagName + '.' + String(i.className).slice(0, 30) + '|' + i.textContent.trim().slice(0, 24)) })); });
  await page.evaluate(() => { window.__adds = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) window.__adds.push(n); }).observe(document.body, { childList: true, subtree: true }); });
  for (const re of ['^All open', '^By day']) { console.log(re, JSON.stringify(await clickText(R + ' .lk-todo-view *', re))); await sleep(800); console.log(JSON.stringify(await popup())); await kb.press('Escape'); await sleep(500); }
  console.log('day', JSON.stringify(await clickText(R + ' .lk-row .lk-day', 'Dec 28'))); await sleep(800); console.log(JSON.stringify(await popup())); await kb.press('Escape'); await sleep(500);
  await L.tidy(); process.exit(0);
})();
