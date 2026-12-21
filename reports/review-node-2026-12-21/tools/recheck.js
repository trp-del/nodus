// Every finding measured again on the newest plugin (0.130.0 on 21 December 2026 afternoon): what stands still.
// node recheck.js [only regex] -> data/recheck-<version>.json and a line per finding on the console.
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const MAIN = '#main-content-container';
(async () => {
  const L = await start({ width: 1280, height: 820 }); const page = L.page, kb = page.keyboard;
  const version = await page.evaluate(() => ([...document.querySelectorAll('iframe')].map(f => f.src).find(s => /nodus/.test(s)) || '').replace(/.*__v__=/, ''));
  const out = { version, at: new Date().toISOString() };
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const job = async (name, fn) => { if (only && !only.test(name)) return; action(`recheck ${version}: ${name}`); try { await kb.press('Escape'); out[name] = await fn(); } catch (e) { out[name] = { failed: e.message }; } console.log(name, JSON.stringify(out[name])); await kb.press('Escape'); };
  const openRow = async (pageName, re) => { await L.go(pageName); await sleep(1800); await ev(re => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => new RegExp(re).test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || '')); r.scrollIntoView({ block: 'start' }); if (!r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }, re); await sleep(2200); };
  const B = (css, name) => ev(({ css, name }) => { const e = document.querySelector(css); return e ? window.__rv.box(e, name) : null; }, { css, name });
  const pick = b => b && { left: b.left, inkLeft: b.inkLeft, top: b.top, bottom: b.bottom, base: b.base, size: b.size, weight: b.weight, ink: b.ink, contrast: b.contrast, text: b.text };

  // 8. the two headings: Direct and Derived (were Direct Page Links 14 and Derived links 16)
  await job('8-heading-sizes', async () => {
    await L.go('Review: Hub'); await sleep(1800); await L.lib();
    return { direct: pick(await B(`${MAIN} .lk-list[data-kind="direct"] > .lk-list-head .lk-plain`)), derived: pick(await B(`${MAIN} .lk-list[data-kind="assoc"] > .lk-list-head .lk-plain`)), relations: pick(await B(`${MAIN} .lk-relsec > .lk-relhead`)) };
  });

  // 18. a press on each heading's words: does its list fold?
  await job('18-heading-press', async () => {
    const res = {};
    for (const kind of ['direct', 'assoc']) {
      await L.go('Review: Hub'); await sleep(1800);
      const p = await ev(kind => { const h = document.querySelector(`#main-content-container .lk-list[data-kind="${kind}"] > .lk-list-head .lk-plain`); h.scrollIntoView({ block: 'center' }); const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, kind); await sleep(300);
      const rows = () => ev(kind => [...document.querySelectorAll(`#main-content-container .lk-list[data-kind="${kind}"] .lk-row`)].filter(r => r.getClientRects().length).length, kind);
      const before = await rows(); const cursor = await ev(({ x, y }) => getComputedStyle(document.elementFromPoint(x, y)).cursor, p);
      await page.mouse.click(p.x, p.y); await sleep(900); const after = await rows();
      if (after !== before) { await page.mouse.click(p.x, p.y); await sleep(900); }
      res[kind] = { before, after, cursor, folds: after < before };
    }
    return res;
  });

  // 7. Mentioned in: still there? its head to first row
  await job('7-mentioned-in', async () => {
    await L.go('Review: Dana Okafor'); await sleep(2000);
    return ev(() => { const kinds = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-list')].map(l => l.dataset.kind); const l = document.querySelector('#main-content-container .lk-list[data-kind="mentions"]'); if (!l) return { kinds, mentions: null };
      const h = l.querySelector(':scope > .lk-list-head'), r = l.querySelector('.lk-row'), name = h.querySelector('.lk-list-via, .lk-list-name'); return { kinds, head: name?.textContent.trim(), headTop: h.getBoundingClientRect().top, firstRowTop: r?.getBoundingClientRect().top, lines: [...new Set([...h.querySelectorAll('*')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().top)))].length }; });
  });

  // 6. inside an opened row: its own Direct and Derived headings, and their first types
  await job('6-inner-columns', async () => {
    await openRow('Review: Middle', '^Linked gas bill'); await L.lib();
    return ev(() => { const o = document.querySelector('#main-content-container .lk-relwrap .lk-open'); if (!o) return 'no open row'; const at = (css) => [...o.querySelectorAll(css)].filter(e => e.getClientRects().length).map(e => ({ t: e.textContent.trim().slice(0, 24), left: Math.round(window.__rv.box(e).inkLeft * 10) / 10 }));
      return { relhead: at('.lk-relhead'), heads: at('.lk-list-head .lk-plain'), types: at('.lk-group-head .lk-tag').slice(0, 3), outer: [...document.querySelectorAll('#main-content-container .lk-relwrap > .lk-rel > .lk-list > .lk-list-head .lk-plain')].map(e => ({ t: e.textContent.trim(), left: window.__rv.box(e).inkLeft })), outerType: window.__rv.box(document.querySelector('#main-content-container .lk-relwrap > .lk-rel > .lk-list .lk-group-head .lk-tag')).inkLeft }; });
  });

  // 11, 12, 13 in an opened row (Linked gas bill paid) and on the bullet's page (Paid the electricity bill), and a page's top
  await job('11-13-opened', async () => {
    await openRow('Review: Middle', '^Linked gas bill'); await L.lib();
    return ev(() => { const o = document.querySelector('#main-content-container .lk-relwrap .lk-open'); const B = e => e && window.__rv.box(e);
      const words = o.querySelector('.block-title-wrap, .ls-page-title') ; const pairs = [...o.querySelectorAll('.property-pair, .bottom-property-pill')].filter(p => p.getClientRects().length).slice(0, 6).map(p => { const k = p.querySelector('.property-k, .property-key-inner'), v = p.querySelector('.property-value, .property-value-inner'); const kb = B(k), vb = B(v); return { name: kb?.text, nameSize: kb?.size, nameBase: kb?.base, value: vb?.text, valueBase: vb?.base, valueMinusName: vb && kb ? Math.round((vb.base - kb.base) * 10) / 10 : null, top: p.getBoundingClientRect().top }; });
      const wb = words && words.getBoundingClientRect(); return { wordsBottom: wb && wb.bottom, firstPropTop: pairs[0]?.top, gap: wb && pairs[0] ? Math.round((pairs[0].top - wb.bottom) * 10) / 10 : null, pairs }; });
  });
  await job('11-13-page', async () => {
    await L.go('Review: Node kinds'); await sleep(1800); await L.lib();
    const css = `${MAIN} .ls-block[blockid="${uid('filled')}"]`;
    return ev(css => { const el = document.querySelector(css); el.scrollIntoView({ block: 'center' }); const B = e => e && window.__rv.box(e); const words = el.querySelector('.block-title-wrap'); const pairs = [...el.querySelectorAll('.property-pair, .bottom-property-pill')].filter(p => p.getClientRects().length).slice(0, 6).map(p => { const k = p.querySelector('.property-k, .property-key-inner'), v = p.querySelector('.property-value, .property-value-inner'); const kb = B(k), vb = B(v); return { name: kb?.text, nameSize: kb?.size, nameBase: kb?.base, value: vb?.text, valueBase: vb?.base, valueMinusName: vb && kb ? Math.round((vb.base - kb.base) * 10) / 10 : null, top: p.getBoundingClientRect().top, ink: vb?.ink, contrast: vb?.contrast }; });
      const wb = words.getBoundingClientRect(); const tops = pairs.map(p => p.top); return { wordsBottom: wb.bottom, firstPropTop: Math.min(...tops), gap: Math.round((Math.min(...tops) - wb.bottom) * 10) / 10, pairs }; }, css);
  });
  await job('11-page-top', async () => {
    await L.go('Review: Dana Okafor'); await sleep(1800); await L.lib();
    return ev(() => [...document.querySelectorAll('#main-content-container .ls-page-properties .property-k, #main-content-container .ls-page-title ~ * .property-k')].filter(e => e.getClientRects().length).slice(0, 3).map(e => { const b = window.__rv.box(e); return { name: b.text, size: b.size }; }));
  });

  // 10. the number among a bullet's properties
  await job('10-number-ink', async () => {
    await L.go('Review: Node kinds'); await sleep(1800); await L.lib();
    return ev(css => { const el = document.querySelector(css); const leaf = re => [...el.querySelectorAll('*')].find(e => e.children.length === 0 && re.test(e.textContent.trim()) && e.getClientRects().length); const a = leaf(/^120$/), b = leaf(/^second$/); return { number: a && window.__rv.box(a).ink, numberContrast: a && window.__rv.box(a).contrast, text: b && window.__rv.box(b).ink, textContrast: b && window.__rv.box(b).contrast }; }, `${MAIN} .ls-block[blockid="${uid('filled')}"]`);
  });

  // 9. a derived row's band: its two values
  await job('9-band-values', async () => {
    await L.go('Review: Hub'); await sleep(1800); await L.lib();
    const v = await ev(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.querySelector(':scope > .lk-line')?.textContent || '')); r.scrollIntoView({ block: 'center' }); const w = r.querySelector('.lk-viaw').getBoundingClientRect(); return { x: w.left + 20, y: w.top + w.height / 2 }; }); await sleep(300);
    await page.mouse.click(v.x, v.y); await sleep(1200);
    const r = await ev(() => { const box = document.querySelector('#main-content-container .lk-row[data-links] .lk-vlinks'); if (!box) return 'no band'; return [...box.querySelectorAll('.lk-step, .lk-vval, .lk-vname, b, strong, a')].filter(e => e.getClientRects().length && e.textContent.trim()).slice(0, 8).map(e => { const b = window.__rv.box(e); return { cls: e.className, t: b.text, size: b.size, weight: b.weight }; }); });
    await page.mouse.click(v.x, v.y); await sleep(700); return r;
  });

  // 14 and 15: a task's words after the dot, page and list; rows apart in Direct and Derived
  await job('14-task-words', async () => {
    await L.go('Review: Linked kinds'); await sleep(1800); await L.lib();
    const pg = await ev(u => { const el = document.querySelector(`#main-content-container .ls-block[blockid="${u}"]`); const dot = el.querySelector('.bullet-container'), w = el.querySelector('.block-title-wrap'); const d = dot.getBoundingClientRect(); return Math.round((window.__rv.box(w).inkLeft - (d.left + d.width / 2)) * 10) / 10; }, uid('L-task'));
    await L.go('Review: Middle'); await sleep(1800); await L.lib();
    const ls = await ev(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /fix the gate/.test(r.textContent)); r.scrollIntoView({ block: 'center' }); const d = r.querySelector('.lk-bul').getBoundingClientRect(); return Math.round((window.__rv.box(r.querySelector('.lk-words')).inkLeft - (d.left + d.width / 2)) * 10) / 10; });
    return { page: pg, list: ls };
  });
  await job('15-row-pitch', async () => {
    await L.go('Review: Hub'); await sleep(1800);
    return ev(() => { const pitch = kind => { const t = [...document.querySelectorAll(`#main-content-container .lk-list[data-kind="${kind}"] .lk-row`)].filter(r => r.getClientRects().length && !r.querySelector('.lk-open')).map(r => r.getBoundingClientRect()); const d = []; for (let i = 1; i < t.length; i++) if (Math.abs(t[i].left - t[i - 1].left) < 1 && t[i - 1].height < 40) d.push(Math.round((t[i].top - t[i - 1].top) * 10) / 10); return [...new Set(d)]; }; return { direct: pitch('direct'), derived: pitch('assoc'), via: (() => { const v = document.querySelector('#main-content-container .lk-viaw'); return v && v.getBoundingClientRect().height; })() }; });
  });
  await job('15-row-pitch-middle', async () => {
    await L.go('Review: Middle'); await sleep(1800);
    return ev(() => { const t = [...document.querySelectorAll('#main-content-container .lk-list[data-kind="direct"] .lk-row')].filter(r => r.getClientRects().length).map(r => r.getBoundingClientRect()); const d = []; for (let i = 1; i < t.length; i++) if (t[i - 1].height < 40) d.push(Math.round((t[i].top - t[i - 1].top) * 10) / 10); return [...new Set(d)]; });
  });

  // 17. status circles' ink: open and done in a list
  await job('17-status', async () => {
    await L.go('Review: Middle'); await sleep(1800); await L.lib();
    return ev(() => { const s = re => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => re.test(r.textContent)); const st = r && r.querySelector('.lk-status'); return st && (({ ink, contrast }) => ({ ink, contrast }))(window.__rv.box(st.querySelector('svg') ? st : st)); }; return { open: s(/fix the gate/), done: s(/sent the plans/) }; });
  });

  // 16 and 5: Search — the dot's grey, and Logseq's hidden records
  await job('16-5-search', async () => {
    await L.go('Review: Dana Okafor'); await sleep(800); await L.lib();
    const res = {};
    for (const word of ['bill', 'Linked']) {
      await L.run('lk-search'); await sleep(900); await kb.type(word, { delay: 50 }); await sleep(1600);
      res[word] = await ev(() => { const rows = [...document.querySelectorAll('.lk-search-pop .lk-row')].filter(r => r.getClientRects().length); const dot = rows.map(r => r.querySelector('.lk-bul')).find(Boolean); const b = dot && window.__rv.box(dot); return { rows: rows.length, views: rows.filter(r => /\$\$\$views/.test(r.textContent)).length, dotInk: b?.ink, dotContrast: b?.contrast }; });
      await kb.press('Escape'); await kb.press('Escape'); await sleep(400);
    }
    const pageDot = await ev(u => { const el = [...document.querySelectorAll('#main-content-container .ls-block .bullet-container')].find(e => e.getClientRects().length); const b = el && window.__rv.box(el); return b && { ink: b.ink, contrast: b.contrast }; });
    res.pageDot = pageDot; return res;
  });

  // B. the number of empty properties' contrast
  await job('B-empty-count', async () => {
    await L.go('Review: Node kinds'); await sleep(1800); await L.lib();
    return ev(css => { const e = document.querySelector(css + ' .lk-empty-count'); return e && (({ ink, contrast, opacity }) => ({ ink, contrast, opacity }))(window.__rv.box(e)); }, `${MAIN} .ls-block[blockid="${uid('empty')}"]`);
  });

  fs.writeFileSync(path.resolve(DATA, process.env.RV_OUT || `recheck-${version}.json`), JSON.stringify(out, null, 1));
  await L.tidy(); process.exit(0);
})();
