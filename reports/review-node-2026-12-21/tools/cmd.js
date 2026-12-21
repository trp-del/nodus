// node cmd.js <page or -> <command> <root css> [depth] [width]: run a plugin command, then dump what it drew
const { start, sleep, action } = require('./common.js');
(async () => {
  const [name, command, css, depth = '14', W = '1280'] = process.argv.slice(2);
  const L = await start({ width: +W }); action('explore: ' + command);
  if (name !== '-') await L.go(name);
  await L.run(command); await sleep(1000);
  const out = await L.page.evaluate(([css, depth]) => {
    const lines = [];
    const walk = (el, d) => {
      if (d > depth || !el.getClientRects().length) return;
      const r = el.getBoundingClientRect(), own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 40);
      const cls = String(el.className?.baseVal ?? el.className).trim().split(/\s+/).join('.').slice(0, 70);
      if (!(el.tagName === 'DIV' && !cls && !own) && !/^(path|svg|i)$/i.test(el.tagName)) lines.push(`${'  '.repeat(d)}${el.tagName.toLowerCase()}.${cls} [${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}]${own ? ' "' + own + '"' : ''}`);
      for (const c of el.children) walk(c, d + 1);
    };
    for (const el of [...document.querySelectorAll(css)].slice(0, 1)) { walk(el, 0); }
    return lines.join('\n');
  }, [css, +depth]);
  console.log(out); await L.tidy(); process.exit(0);
})();
