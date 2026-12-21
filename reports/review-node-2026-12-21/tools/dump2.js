// node dump2.js <page> <setup js run in page> <root css> [depth]: like dump.js but runs a setup step first (e.g. a click)
const { start, sleep, action } = require('./common.js');
(async () => {
  const [name, setup, css, depth = '30', W = '1280'] = process.argv.slice(2);
  const L = await start({ width: +W }); action('explore: ' + name + ' ' + setup.slice(0, 60));
  if (name !== '-') await L.go(name);
  if (setup && setup !== '-') { await L.page.evaluate(setup); await sleep(1500); }
  const out = await L.page.evaluate(([css, depth]) => {
    const lines = [];
    const walk = (el, d) => {
      if (d > depth || !el.getClientRects().length) return;
      const r = el.getBoundingClientRect(), own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 40);
      const cls = String(el.className?.baseVal ?? el.className).trim().split(/\s+/).filter(c => !/^(flex|w-full|items-center|flex-row|flex-col|relative|gap-\d|inline|h-6|cursor-pointer|select-none|jtrigger|swipe-item|flex-1)$/.test(c)).join('.').slice(0, 80);
      if (!(el.tagName === 'DIV' && !cls && !own)) lines.push(`${'  '.repeat(d)}${el.tagName.toLowerCase()}.${cls} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}]${own ? ' "' + own + '"' : ''}`);
      for (const c of el.children) walk(c, d + 1);
    };
    for (const el of [...document.querySelectorAll(css)].slice(0, 2)) { walk(el, 0); lines.push('----'); }
    return lines.join('\n');
  }, [css, +depth]);
  console.log(out); await L.tidy(); process.exit(0);
})();
