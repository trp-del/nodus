const { start, uid, action, sleep } = require('./common.js');
(async () => {
  const L = await start(); action('seed: make inline mentions real refs');
  const r = await L.page.evaluate(async ids => {
    const api = window.logseq.api, out = [];
    for (const u of ids) { const b = await api.get_block(u); const c = b.content || b.title; await api.update_block(u, c + ' '); await api.update_block(u, c); const b2 = await api.datascript_query(`[:find (count ?r) :where [?b :block/uuid #uuid "${u}"] [?b :block/refs ?r]]`); out.push(c.slice(0, 30) + ' refs ' + JSON.stringify(b2)); }
    return out;
  }, ['mention1', 'mention2', 'link', 'L-link'].map(uid));
  console.log(r.join('\n')); await L.tidy(); process.exit(0);
})();
