const { start, uid, action, sleep } = require('./common.js');
(async () => {
  const L = await start(); action('probe: measure the kinds page');
  await L.go('Review: Node kinds'); await L.lib();
  const r = await L.page.evaluate(ids => ids.map(u => { const el = document.querySelector(`#main-content-container .ls-block[blockid="${u}"]`); return el ? window.__rv.node(el) : null; }), ['tag1', 'filled', 'taskdl'].map(uid));
  for (const n of r) { console.log('---', n && n.kind, n && n.boxH); for (const p of (n ? n.parts : [])) console.log(p.part.padEnd(10), (p.prop || p.text).slice(0, 18).padEnd(18), 'L', p.left, 'T', p.top, 'base', p.base, 'xMid', p.xMid, 'mid', p.mid, p.font, p.size, p.weight, p.color, 'ct', p.contrast, 'rH', p.rangeH, 'ad', p.ascDesc, p.colon || ''); }
  await L.tidy(); process.exit(0);
})();
