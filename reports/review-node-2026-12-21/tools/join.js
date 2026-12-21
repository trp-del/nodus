// Return in the middle of a bullet's words, then Backspace: where do the words end up?
// A fresh made-up bullet "Paid the gas bill twice" tagged Bill payment with ID "Z-1" on page "Review: Join test".
// node join.js on|off [page|sidebar]  (off: the plugin is switched off for the run, then switched on again)
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const [mode = 'on', where = 'page'] = process.argv.slice(2);
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  const u = uid('join-test'), pageUid = uid('page:Review: Join test'), WORDS = 'Paid the gas bill twice';
  const out = { mode, where, runs: [] };
  if (mode === 'off') { await page.evaluate(async () => { await window.LSPluginCore.disable('nodus'); }); await sleep(2500); }
  out.pluginOn = await page.evaluate(() => !!document.querySelector('iframe[id*="nodus"], iframe[src*="nodus"]') && !window.LSPluginCore.registeredPlugins.get('nodus')?.disabled);
  const state = () => page.evaluate(async u => {
    const api = window.logseq.api, b = await api.get_block(u, { includeChildren: true });
    const ta = document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? document.activeElement : null;
    const ed = ta && ta.closest('[blockid]');
    const props = await api.datascript_query(`[:find ?n ?v :where [?b :block/uuid #uuid "${u}"] [?b ?a ?x] [?p :db/ident ?a] [?p :block/title ?n] [?x :block/title ?v]]`);
    const page = await api.get_page_blocks_tree('Review: Join test');
    return { title: b && (b.title || b.content), props: props.map(([n, v]) => n + '=' + v).sort(), editing: ta ? { value: ta.value, caret: ta.selectionStart, blockid: ed && ed.getAttribute('blockid'), isProp: !!ta.closest('.property-value, .ls-block-properties, .property-pair, .positioned-properties') } : null, pageBullets: (page || []).map(x => x.title || x.content) };
  }, u);
  for (const n of [1, 2]) {
    action(`join ${mode} ${where} ${n}`);
    // fresh bullet each time
    await page.evaluate(async ({ u, pageUid, WORDS }) => {
      const api = window.logseq.api;
      let p = await api.get_page('Review: Join test'); if (!p) p = await api.create_page('Review: Join test', {}, { redirect: false });
      for (const b of (await api.get_page_blocks_tree('Review: Join test')) || []) await api.remove_block(b.uuid);
      const b = await api.append_block_in_page('Review: Join test', WORDS, { customUUID: u });
      await api.add_block_tag(b.uuid, (await api.get_page('Bill payment')).uuid);
      const id = (await api.datascript_query('[:find ?i :where [?p :block/title "ID"] [?p :db/ident ?i] [?p :block/type "property"]]'))?.[0]?.[0] || (await api.datascript_query('[:find ?i :where [?p :block/title "ID"] [?p :db/ident ?i]]'))?.[0]?.[0];
      await api.upsert_block_property(b.uuid, id, 'Z-1');
      await api.append_block_in_page('Review: Join test', 'A bullet after it');
    }, { u, pageUid, WORDS });
    await sleep(800);
    if (where === 'sidebar') { await L.go('Review: Dana Okafor'); await page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.()); await page.evaluate(id => window.logseq.api.open_in_right_sidebar(id), (await page.evaluate(async () => (await window.logseq.api.get_page('Review: Join test')).uuid))); await page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); }
    else await L.go('Review: Join test');
    await sleep(2000);
    const scope = where === 'sidebar' ? '#right-sidebar' : '#main-content-container';
    const before = await state();
    const p = await page.evaluate(({ u, scope, WORDS }) => { const w = document.querySelector(`${scope} .ls-block[blockid="${u}"] .block-title-wrap`); const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let t; while ((t = walker.nextNode()) && !t.textContent.includes('gas')); const i = t.textContent.indexOf('gas') + 2; const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const b = r.getClientRects()[0]; return { x: b.left + 1, y: b.top + b.height / 2 }; }, { u, scope, WORDS });
    await page.mouse.click(p.x, p.y); await sleep(800);
    const inn = await state();
    await kb.press('Enter'); await sleep(900);
    const split = await state();
    await kb.press('Backspace'); await sleep(1200);
    const joined = await state();
    await kb.press('Escape'); await sleep(800);
    const after = await state();
    out.runs.push({ n, before, inn, split, joined, after });
    console.log(`run ${n}\n before ${JSON.stringify(before)}\n in ${JSON.stringify(inn.editing)}\n split ${JSON.stringify(split)}\n joined ${JSON.stringify(joined)}\n after ${JSON.stringify(after)}`);
  }
  if (mode === 'off') { await page.evaluate(async () => { await window.LSPluginCore.enable('nodus'); }); await sleep(4000); }
  await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  fs.writeFileSync(path.join(DATA, `join-${mode}-${where}.json`), JSON.stringify(out, null, 1));
  await L.tidy(); process.exit(0);
})();
