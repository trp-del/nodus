// Leave the test Logseq as found: remove the pages, journal bullets and tags this review made. node cleanup.js [go]
// Without "go" it only lists what it would remove.
const { start, uid, action, sleep } = require('./common.js');
const GO = process.argv[2] === 'go';
(async () => {
  const L = await start(); const page = L.page; action('clean-up' + (GO ? '' : ' (dry run)'));
  const mine = ['j-task', 'j-task2', 'j-tag', 'j-plain', 'j-done'].map(uid);
  const r = await page.evaluate(async ({ mine, GO }) => {
    const api = window.logseq.api, q = s => api.datascript_query(s);
    const pages = (await q('[:find ?t :where [?p :block/name ?n] [(clojure.string/starts-with? ?n "review: ")] [?p :block/title ?t]]')).map(x => x[0]);
    const tags = (await q('[:find ?t :where [?p :block/name ?n] [(contains? #{"correspondence with the regional planning office" "rvnewtag" "waitin"} ?n)] [?p :block/title ?t]]')).map(x => x[0]);
    const jb = [];
    for (const u of mine) { const b = await api.get_block(u); if (b) jb.push([u, b.title]); }
    // blocks outside the review pages that point at a review page or hold one of its bullets as a value
    const outside = await q('[:find ?t ?pt :where [?r :block/name ?rn] [(clojure.string/starts-with? ?rn "review: ")] [?b :block/refs ?r] [?b :block/page ?pg] [?pg :block/name ?pn] [(clojure.string/starts-with? ?pn "review: ") ?in] [(not ?in)] [?b :block/title ?t] [?pg :block/title ?pt]]');
    if (GO) { for (const [u] of jb) await api.remove_block(u); for (const t of [...pages, ...tags]) await api.delete_page(t); }
    return { pages, tags, journalBullets: jb, outside };
  }, { mine, GO });
  console.log(JSON.stringify(r, null, 1));
  await L.tidy(); process.exit(0);
})();
