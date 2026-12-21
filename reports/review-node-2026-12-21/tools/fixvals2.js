// Remove the two spoiled value bullets left behind after fixvals.js gave the property fresh values.
const { start } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 });
  const r = await L.page.evaluate(async () => {
    const api = window.logseq.api;
    const rows = await api.datascript_query('[:find ?u ?t :where [?b :block/title ?t] [(clojure.string/starts-with? ?t "B-1042ctricity")] [?b :block/uuid ?u]]');
    const rows2 = await api.datascript_query('[:find ?u ?t :where [?b :block/title ?t] [(clojure.string/starts-with? ?t "G-77bill")] [?b :block/uuid ?u]]');
    const all = [...rows, ...rows2]; for (const [u] of all) await api.remove_block(String(u));
    return all.map(([u, t]) => String(u) + ' ' + t.slice(0, 30));
  });
  console.log(JSON.stringify(r)); await L.tidy(); process.exit(0);
})();
