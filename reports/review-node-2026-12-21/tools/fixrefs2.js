const { start, uid, action, sleep } = require('./common.js');
(async () => {
  const L = await start(); action('seed: inline mentions by uuid');
  const dana = uid('page:Review: Dana Okafor');
  const r = await L.page.evaluate(async ({ ids, dana }) => {
    const api = window.logseq.api, out = [];
    const texts = ['Lunch with [[X]] next week', 'Ask [[X]] about the fence', 'Met [[X]] about the lease'];
    for (let i = 0; i < ids.length; i++) { await api.update_block(ids[i], texts[i].replace('X', dana)); const n = await api.datascript_query(`[:find ?t :where [?b :block/uuid #uuid "${ids[i]}"] [?b :block/refs ?r] [?r :block/title ?t]]`); out.push(texts[i] + ' -> ' + JSON.stringify(n)); }
    return out;
  }, { ids: ['mention1', 'mention2', 'link'].map(uid), dana });
  console.log(r.join('\n')); await L.tidy(); process.exit(0);
})();
