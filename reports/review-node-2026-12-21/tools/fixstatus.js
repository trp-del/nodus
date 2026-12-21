// Give "Return the library books" its Todo status back (the run above left it with none).
const { start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 });
  console.log(await L.page.evaluate(async () => {
    const api = window.logseq.api, t = 'Return the library books';
    const u = String((await api.datascript_query(`[:find ?u :where [?b :block/title "${t}"] [?b :block/uuid ?u]]`))[0][0]);
    const now = async () => (await api.datascript_query(`[:find ?s :where [?b :block/uuid #uuid "${u}"] [?b :logseq.property/status ?x] [?x :block/title ?s]]`)).map(x => x[0]).join(',');
    const tries = [];
    for (const f of [() => api.upsert_block_property(u, 'logseq.property/status', 'Todo'), () => api.upsert_block_property(u, ':logseq.property/status', ':logseq.property/status.todo'), () => api.upsert_block_property(u, 'status', 'Todo')]) {
      try { await f(); } catch (e) { tries.push('err ' + String(e.message).slice(0, 80)); }
      const s = await now(); tries.push(s); if (s === 'Todo') break;
    }
    return u + ' ' + JSON.stringify(tries);
  }));
  await L.tidy(); process.exit(0);
})();
