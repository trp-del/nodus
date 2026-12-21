// Part 3 at rest: the links sections' headings, their edges, base lines, type and greys, the hairlines, and the gaps between
// section, list, type and row. node links.js [light|dark]  -> data/links-<mode>.json and .md
// A hairline drawn as ::after with flex: 1 is placed from its resolved width: its right is the heading's content right, its
// left that minus the width; one drawn as a block ::after under the section from its resolved margins.
const { fs, path, sleep, start, uid, action, DATA, theme } = require('./common.js');
const mode = process.argv[2] || 'light';
const MAIN = '#main-content-container';
const PAGES = ['Review: Dana Okafor', 'Review: One link', 'Review: No links', 'Review: Busy place', 'Review: Hub', 'Review: Middle'];
(async () => {
  const L = await start({ width: 1280, height: 900 }); await theme(L, mode);
  const page = L.page, out = {};
  const measure = async (label, scopeCss) => {
    action(`links rest ${mode}: ${label}`); await L.lib(); await sleep(300);
    const got = await page.evaluate(scopeCss => {
      const rv = window.__rv, scope = document.querySelector(scopeCss); if (!scope) return { missing: true };
      const items = [];
      const hair = (el, which) => { const s = getComputedStyle(el, which); if (s.content === 'none') return null; const h = parseFloat(s.height), w = parseFloat(s.width); const bg = rv.parseColor(s.backgroundColor); if (!(h <= 2) || !bg || !bg.a) return null; const r = el.getBoundingClientRect(), es = getComputedStyle(el); const sc = document.querySelector('#main-content-container'); const dy = el.closest('#right-sidebar') ? 0 : sc.scrollTop;
        if (!/flex/.test(getComputedStyle(el).display)) { const ml = parseFloat(s.marginLeft), mt = parseFloat(s.marginTop); return { left: Math.round(r.left + ml), right: Math.round(r.left + ml + w), top: Math.round(r.bottom - h + dy), how: 'block ::after, margin-top ' + mt }; }
        const right = r.right - parseFloat(es.paddingRight); return { left: Math.round((right - w) * 10) / 10, right: Math.round(right * 10) / 10, top: Math.round((r.top + r.height / 2 + dy) * 10) / 10, how: 'flex ::after' }; };
      const add = (kind, el, extra = {}) => { if (!el || !el.getClientRects().length) return; const b = rv.box(el, kind); if (!b) return; Object.assign(b, extra); const hl = hair(el, '::after') || hair(el, '::before'); if (hl) b.hair = hl; items.push(b); };
      const depth = el => { let d = 0; for (let e = el.parentElement; e && e !== scope; e = e.parentElement) if (e.matches('.lk-open')) d++; return d; };
      for (const el of scope.querySelectorAll('.lk-relhead')) { add('section heading', el, { depth: depth(el) }); add('section arrow', el.querySelector('.lk-fold svg'), { depth: depth(el) }); }
      for (const head of scope.querySelectorAll('.lk-list-head')) {
        const d = depth(head), list = head.closest('.lk-list'), kind = list?.dataset.kind || '';
        const words = head.querySelector('.lk-list-via .lk-prop, .lk-list-via .lk-plain, .lk-list-name .lk-plain, .lk-list-name .lk-none, .lk-list-name');
        add(kind === 'assoc' ? 'Derived links heading' : kind === 'mentions' ? 'Mentioned in heading' : 'property heading', words, { depth: d, listKind: kind });
        const hh = head.querySelector('.lk-list-via'); if (hh) { const hl = hair(hh, '::after') || hair(head, '::after'); if (hl) items.push({ part: 'list hairline', depth: d, hair: hl, listKind: kind }); }
        add('list arrow', head.querySelector(':scope > .lk-fold svg'), { depth: d, listKind: kind });
        add('diamond', head.querySelector('.lk-pill-page'), { depth: d });
        add('plus', head.querySelector('.lk-plus'), { depth: d }); add('dots', head.querySelector('.lk-dots'), { depth: d });
        add('dates', head.querySelector('.lk-head-end, .lk-span'), { depth: d });
      }
      for (const g of scope.querySelectorAll('.lk-group-head')) { const d = depth(g); add('type heading', g.querySelector('.lk-tag, .lk-group-name, .lk-none, b, span:not(.lk-fold):not(.lk-n)'), { depth: d }); add('type arrow', g.querySelector('.lk-fold svg'), { depth: d }); add('type count', g.querySelector('.lk-n'), { depth: d }); }
      for (const r of scope.querySelectorAll('.lk-row')) { const d = depth(r); add('row words', r.querySelector(':scope > .lk-line .lk-words'), { depth: d }); add('row arrow', r.querySelector(':scope > .lk-fold svg'), { depth: d }); add('row dot', r.querySelector(':scope > .lk-line .lk-bul'), { depth: d }); }
      for (const m of scope.querySelectorAll('.lk-more, .lk-more-link')) add('show more', m, { depth: depth(m) });
      const wrap = scope.querySelector('.lk-relwrap'); if (wrap) { const hl = hair(wrap, '::after'); if (hl) items.push({ part: 'end hairline', hair: hl, depth: 0 }); }
      const title = scope.querySelector('.ls-page-title .block-title-wrap'); if (title) add('page title', title, { depth: 0 });
      const firstBullet = scope.querySelector('.ls-page-blocks .ls-block .block-title-wrap'); if (firstBullet) add('first bullet of page', firstBullet, { depth: 0 });
      return items.sort((a, b) => (a.top ?? a.hair?.top) - (b.top ?? b.hair?.top));
    }, scopeCss);
    out[label] = got;
    console.log(label.padEnd(40), Array.isArray(got) ? got.length : 'missing');
  };
  for (const p of PAGES) { await L.go(p); await measure('main: ' + p, `${MAIN} .page`); }
  // the same page in the right sidebar
  await L.go('Review: Node kinds');
  for (const p of ['Review: Dana Okafor', 'Review: Hub']) {
    await page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.()); await page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:' + p)); await page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); await sleep(2500);
    await measure('sidebar: ' + p, '#right-sidebar .sidebar-item');
  }
  await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  // inside an opened row: Middle's row of the gas bill holds its own Direct Page Links and Derived links
  await L.go('Review: Middle');
  await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.querySelector(':scope > .lk-line')?.textContent || '')); r.querySelector(':scope > .lk-fold').click(); }); await sleep(2000);
  await measure('opened row: Middle > gas bill', `${MAIN} .page`);
  await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.querySelector(':scope > .lk-line')?.textContent || '')); r.querySelector(':scope > .lk-fold').click(); }); await sleep(1200);
  // the derived band on Hub, measured part by part
  await L.go('Review: Hub');
  await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.textContent)); r.querySelector('.lk-viaw').click(); }); await sleep(1800);
  action(`links rest ${mode}: derived band parts`); await L.lib();
  out.band = await page.evaluate(() => { const rv = window.__rv; const row = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.textContent)); const v = row.querySelector('.lk-vlinks'); const items = [];
    const leafs = [...v.querySelectorAll('*')].filter(e => e.getClientRects().length && ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.matches('svg, .lk-pill-page, .lk-vfold')));
    items.push(rv.box(row.querySelector('.lk-words'), 'row words'), rv.box(row.querySelector('.lk-viaw'), 'via'), rv.box(v, 'band'));
    for (const e of leafs) items.push(rv.box(e, (e.className?.baseVal ?? e.className) || e.tagName));
    return items.filter(Boolean); });
  console.log('band parts', out.band.length);
  fs.writeFileSync(path.join(DATA, `links-${mode}.json`), JSON.stringify(out, null, 1));
  await theme(L, 'light'); await L.tidy(); process.exit(0);
})();
