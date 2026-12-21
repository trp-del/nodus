// Re-measure the closing line under the links section: a block ::after sits at the wrap's left + border + padding + its
// own margin (links.js left the padding out). Main and sidebar, Review: Hub.  -> prints JSON
const { sleep, start, uid, action } = require('./common.js');
(async () => {
  const L = await start(); const page = L.page; action('re-measure closing line');
  await L.go('Review: Hub'); await sleep(1500);
  await page.evaluate(u => { const api = window.logseq.api; api.clear_right_sidebar_blocks?.(); api.open_in_right_sidebar(u); api.set_right_sidebar_visible(true); }, uid('page:Review: Middle')); await sleep(2500);
  const out = await page.evaluate(() => [...document.querySelectorAll('.lk-relwrap')].map(w => { const r = w.getBoundingClientRect(), es = getComputedStyle(w), a = getComputedStyle(w, '::after');
    const left = r.left + parseFloat(es.borderLeftWidth) + parseFloat(es.paddingLeft) + parseFloat(a.marginLeft), right = left + parseFloat(a.width);
    const head = w.querySelector('.lk-relhead'); const hr = head.getBoundingClientRect(), hs = getComputedStyle(head);
    const tw = document.createTreeWalker(head, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode()) && !t.textContent.trim()); const rg = document.createRange(); rg.selectNodeContents(t); const wl = rg.getClientRects()[0].left;
    const rows = [...w.querySelectorAll('.lk-row > .lk-line')].slice(0, 3).map(l => Math.round(l.getBoundingClientRect().left * 10) / 10);
    return { where: w.closest('#right-sidebar') ? 'sidebar' : 'main', padL: es.paddingLeft, afterMarginL: a.marginLeft, afterWidth: a.width, lineLeft: Math.round(left * 10) / 10, lineRight: Math.round(right * 10) / 10, headingWordsLeft: Math.round(wl * 10) / 10, headingRight: Math.round((hr.right - parseFloat(hs.paddingRight)) * 10) / 10, rowLinesLeft: rows }; }));
  console.log(JSON.stringify(out, null, 1));
  await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  await L.tidy(); process.exit(0);
})();
