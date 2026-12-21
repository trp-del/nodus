const { start, sleep, action } = require('./common.js');
(async () => {
  const [cmd, words, css, depth = '12'] = process.argv.slice(2);
  const L = await start(); action('explore: search ' + cmd);
  await L.page.evaluate(() => window.logseq.api.set_right_sidebar_visible?.(false)).catch(() => {});
  await L.go('Review: Node kinds'); await L.run(cmd); await sleep(800);
  await L.page.keyboard.type(words, { delay: 30 }); await sleep(1500);
  const out = await L.page.evaluate(([css, depth]) => { const lines = []; const walk = (el, d) => { if (d > depth || !el.getClientRects().length) return; const r = el.getBoundingClientRect(), own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 40); const cls = String(el.className?.baseVal ?? el.className).trim().split(/\s+/).join('.').slice(0, 60); if (!/^(path|svg|i)$/i.test(el.tagName)) lines.push(`${'  '.repeat(d)}${el.tagName.toLowerCase()}.${cls} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}]${own ? ' "' + own + '"' : ''}`); for (const c of el.children) walk(c, d + 1); }; const el = document.querySelector(css); if (el) walk(el, 0); return lines.slice(0, 80).join('\n'); }, [css, +depth]);
  console.log(out); await L.page.keyboard.press('Escape'); await L.page.keyboard.press('Escape'); await sleep(300); await L.tidy(); process.exit(0);
})();
