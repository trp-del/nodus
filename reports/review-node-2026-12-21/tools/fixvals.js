// Put back the two made-up ID values that the Return-then-Backspace tests spoiled (Logseq's own join, see join.js).
const { sleep, start, uid } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 });
  const r = await L.page.evaluate(async ({ a, b }) => {
    const api = window.logseq.api;
    const id = (await api.datascript_query('[:find ?i :where [?p :block/title "ID"] [?p :db/ident ?i] [?p :block/tags ?t] [?t :db/ident :logseq.class/Property]]'))?.[0]?.[0];
    await api.upsert_block_property(a, id, 'B-1042'); await api.upsert_block_property(b, id, 'G-77');
    const q = u => api.datascript_query(`[:find ?v :where [?b :block/uuid #uuid "${u}"] [?b ${id} ?x] [?x :block/title ?v]]`);
    return { id, a: await q(a), b: await q(b), plugin: !window.LSPluginCore.registeredPlugins.get('nodus')?.disabled };
  }, { a: uid('filled'), b: uid('L-filled') });
  const fr = L.page.frames().find(f => f.url().includes('nodus'));
  r.started = fr ? await fr.evaluate(() => window.PluginDoor?.started?.length || 0) : 'no frame';
  console.log(JSON.stringify(r)); await L.tidy(); process.exit(0);
})();
