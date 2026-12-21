// Read only: with the sidebar scrolled to its top, are Todo's view buttons free, and what opens on a press.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800);
  const top = () => page.evaluate(() => { for (let e = document.querySelector('#right-sidebar .lk-todo'); e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0; const b = document.querySelector('#right-sidebar .lk-todo .lk-change'); const r = b.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const hdr = document.querySelector('#head, .cp__header'); const h = hdr && hdr.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map(Math.round), free: at === b || b.contains(at), at: at && at.className, header: h && [h.left, h.top, h.width, h.height].map(Math.round), item: Math.round(document.querySelector('#right-sidebar .sidebar-item').getBoundingClientRect().top) }; });
  const a = await top(); console.log(JSON.stringify(a));
  await page.evaluate(() => { window.__adds = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) window.__adds.push(n); }).observe(document.body, { childList: true, subtree: true }); });
  if (a.free) { await page.mouse.click(a.r[0] + a.r[2] / 2, a.r[1] + a.r[3] / 2); await sleep(900); console.log(JSON.stringify(await page.evaluate(() => window.__adds.filter(n => n.isConnected).slice(0, 3).map(m => ({ c: String(m.className).slice(0, 50), items: [...m.querySelectorAll('button')].map(b => b.className + '|' + b.textContent.trim().slice(0, 20)).slice(0, 14) }))))); await kb.press('Escape'); }
  await L.tidy(); process.exit(0);
})();
