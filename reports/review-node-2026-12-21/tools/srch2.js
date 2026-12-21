// The quick Search (Cmd-K) and Search in the sidebar for "Linked" and for "bill": what each row says, and where the
// "$$$views" rows come from (what Logseq holds under that title). Read only.
const { fs, path, sleep, start, action, DATA } = require('./common.js');
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard, out = {};
  out.db = await page.evaluate(async () => { const r = await window.logseq.api.datascript_query('[:find ?t (count ?b) :where [?b :block/title ?t] [(clojure.string/includes? ?t "$$$")]]'); return r; });
  for (const q of ['Linked', 'bill']) {
    action(`search: quick ${q}`);
    await L.go('Review: Dana Okafor'); await sleep(800);
    await L.run('lk-search'); await sleep(900); await kb.type(q, { delay: 60 }); await sleep(1500);
    out['quick ' + q] = await page.evaluate(() => [...document.querySelectorAll('.lk-search-pop .lk-row')].filter(e => e.getClientRects().length).map(r => r.textContent.trim().replace(/\s+/g, ' ').slice(0, 90)));
    await kb.press('Escape'); await kb.press('Escape'); await sleep(500);
  }
  fs.writeFileSync(path.join(DATA, 'search-rows.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1).slice(0, 4000));
  await L.tidy(); process.exit(0);
})();
