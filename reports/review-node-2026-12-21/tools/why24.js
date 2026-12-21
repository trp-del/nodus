// What makes a node opened in a row 24 taller while it is written in: every visible element inside it, before and while.
const { start, sleep, uid, action } = require('./common.js');
(async () => {
  const [where = 'row', key = 'L-filled'] = process.argv.slice(2);
  const L = await start({ width: 1280, height: 900 }); action(`diagnose: growth on entering, ${where} ${key}`);
  const u = uid(key);
  let css;
  if (where === 'row') { await L.go('Review: Middle'); await L.page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.querySelector(':scope > .lk-line')?.textContent || '')); if (!r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); await sleep(2000); css = `#main-content-container .lk-open .ls-block[blockid="${u}"]`; }
  else { await L.go(where); css = `#main-content-container .ls-block[blockid="${u}"]`; }
  const snap = () => L.page.evaluate(css => { const el = document.querySelector(css); const m = new Map(); let i = 0; for (const e of el.querySelectorAll('*')) { if (!e.getClientRects().length) continue; const r = e.getBoundingClientRect(); const k = e.tagName + '.' + String(e.className?.baseVal ?? e.className).split(' ').slice(0, 4).join('.') + '#' + (e.textContent || '').trim().slice(0, 20); m.set(k + '@' + (i++), [Math.round(r.top), Math.round(r.height), Math.round(r.left), Math.round(r.width)]); } return [...m]; }, css);
  const a = await snap();
  const at = await L.page.evaluate(css => { const t = document.querySelector(css).querySelector('.block-title-wrap').getBoundingClientRect(); return { x: t.left + t.width / 2, y: t.top + t.height / 2 }; }, css);
  await L.page.mouse.click(at.x, at.y); await sleep(1200);
  const b = await snap();
  const key0 = s => s.split('@')[0];
  const A = new Map(a.map(([k, v]) => [key0(k), v])), B = new Map(b.map(([k, v]) => [key0(k), v]));
  console.log('only while writing (new or newly visible):'); for (const [k, v] of B) if (!A.has(k) && v[1] > 4) console.log('  +', k.slice(0, 120), v.join(' '));
  console.log('gone while writing:'); for (const [k, v] of A) if (!B.has(k) && v[1] > 4) console.log('  -', k.slice(0, 120), v.join(' '));
  console.log('height changed:'); for (const [k, v] of B) { const o = A.get(k); if (o && Math.abs(o[1] - v[1]) >= 2) console.log('  ~', k.slice(0, 110), 'h', o[1], '->', v[1], 'top', o[0], '->', v[0]); }
  console.log('moved:'); for (const [k, v] of B) { const o = A.get(k); if (o && (Math.abs(o[0] - v[0]) >= 2 || Math.abs(o[2] - v[2]) >= 2) && v[0] < 420) console.log('  >', k.slice(0, 110), 'top', o[0], '->', v[0], 'left', o[2], '->', v[2]); }
  await L.page.keyboard.press('Escape'); await sleep(500); await L.tidy(); process.exit(0);
})();
