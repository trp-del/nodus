// Read only: Logseq's buttons over Todo's view buttons in the sidebar: where, how visible, and what a press on "All open" does.
const { sleep, start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800);
  const st = () => page.evaluate(() => {
    const todo = document.querySelector('#right-sidebar .lk-todo'); const t = todo && todo.getBoundingClientRect();
    const bs = [...document.querySelectorAll('#right-sidebar button.minimize, #right-sidebar button.maximize, #right-sidebar .sidebar-item button')].filter(b => b.getClientRects().length).slice(0, 6).map(b => { const r = b.getBoundingClientRect(); let op = 1; for (let e = b; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; return { c: String(b.className).slice(0, 40), r: [r.left, r.top, r.width, r.height].map(Math.round), op: Math.round(op * 100) / 100, vis: getComputedStyle(b).visibility }; });
    const ch = [...document.querySelectorAll('#right-sidebar .lk-todo .lk-change')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim(), ...[r.left, r.top, r.width, r.height].map(Math.round)]; });
    const rows = todo ? [...todo.querySelectorAll('.lk-row')].filter(e => e.getClientRects().length).length : -1;
    const sidebarItems = [...document.querySelectorAll('#right-sidebar .sidebar-item')].map(s => ({ cls: String(s.className).slice(0, 60), h: Math.round(s.getBoundingClientRect().height), top: Math.round(s.getBoundingClientRect().top) }));
    return { todo: t && [t.left, t.top, t.width, t.height].map(Math.round), rows, bs, ch, sidebarItems };
  });
  const a = await st(); console.log('rest', JSON.stringify(a));
  await page.mouse.move(a.ch[0][1] + a.ch[0][3] / 2, a.ch[0][2] + a.ch[0][4] / 2); await sleep(500);
  console.log('hover', JSON.stringify((await st()).bs));
  await page.mouse.click(a.ch[0][1] + a.ch[0][3] / 2, a.ch[0][2] + a.ch[0][4] / 2); await sleep(1000);
  const b = await st(); console.log('after press on All open', JSON.stringify(b));
  // put back: if the item was collapsed, press the same place again
  if (b.rows !== a.rows) { await page.mouse.click(a.ch[0][1] + a.ch[0][3] / 2, a.ch[0][2] + a.ch[0][4] / 2); await sleep(1000); console.log('back', JSON.stringify((await st()).rows)); }
  await page.mouse.move(600, 600); await L.tidy(); process.exit(0);
})();
