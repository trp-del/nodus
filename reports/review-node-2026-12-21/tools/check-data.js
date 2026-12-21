// Read only: are the made-up notes as they were? Lists the top bullets of the two kind pages and the filled bullet's children and properties.
const { sleep, start, uid } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 });
  const r = await L.page.evaluate(async ids => {
    const api = window.logseq.api, out = {};
    for (const p of ['Review: Node kinds', 'Review: Linked kinds', 'Dec 21st, 2026']) { const t = await api.get_page_blocks_tree(p); const show = (b, d) => [' '.repeat(d * 2) + (b.title || b.content).slice(0, 60) + ' ' + b.uuid.slice(0, 8)].concat(...(b.children || []).map(c => show(c, d + 1))); out[p] = [].concat(...(t || []).map(b => show(b, 0))); }
    for (const k of ['filled', 'L-filled']) { const b = await api.get_block(ids[k], { includeChildren: true }); out[k] = { title: b.title || b.content, children: (b.children || []).map(c => (c.title || c.content)), props: Object.keys(b).filter(x => x.includes('property')).length }; }
    return out;
  }, { filled: uid('filled'), 'L-filled': uid('L-filled') });
  console.log(JSON.stringify(r, null, 1)); await L.tidy(); process.exit(0);
})();
