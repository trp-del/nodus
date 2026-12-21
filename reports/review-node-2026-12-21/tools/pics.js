// The raw pictures for the report: for each finding a "now" and a "proposed" (a style laid on for the picture only, taken
// off after), or a recording's frames for a strip. Crops are read from the page and written beside the pictures.
// node pics.js [only regex]  -> data/shots/<name>-now.png, -proposed.png, <name>.crop ; frames in data/frames/pics
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec } = require('./move.js');
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const SH = path.join(DATA, 'shots'); fs.mkdirSync(SH, { recursive: true });
const FR = path.join(DATA, 'frames', 'pics');
const MAIN = '#main-content-container';
(async () => {
  const L = await start({ width: 1280, height: 820, scale: 2 }); const page = L.page, kb = page.keyboard;
  const style = css => page.evaluate(css => { const s = document.createElement('style'); s.dataset.lkLook = '1'; s.textContent = css; document.head.append(s); }, css);
  const unstyle = () => page.evaluate(() => document.querySelectorAll('style[data-lk-look]').forEach(s => s.remove()));
  const rect = (css, re) => page.evaluate(({ css, re }) => { const e = [...document.querySelectorAll(css)].find(e => e.getClientRects().length && (!re || new RegExp(re).test(e.textContent))); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, { css, re });
  const crop = (name, x, y, w, h) => fs.writeFileSync(path.join(SH, name + '.crop'), [x, y, w, h].map(v => Math.round(v)).join(','));
  const shot = async (name, which) => { await sleep(350); await L.shot(path.join(SH, `${name}-${which}.png`)); };
  const job = async (name, fn) => { if (only && !only.test(name)) return; action(`pictures: ${name}`); try { await kb.press('Escape'); await unstyle(); await fn(); console.log('ok', name); } catch (e) { console.log('FAILED', name, e.message); } await unstyle(); await kb.press('Escape'); };
  const pressAt = async (p, hover = 250) => { await page.mouse.move(p.x, p.y); await sleep(hover); await page.mouse.click(p.x, p.y); };
  const toTop = css => page.evaluate(css => { const e = document.querySelector(css); if (e) { e.scrollIntoView({ block: 'start' }); const sc = document.querySelector('#main-content-container'); if (sc) sc.scrollTop -= 90; } }, css);

  // 1. Return then Backspace: the words go into ID (Logseq's own)
  await job('join', async () => {
    const u = uid('join-test');
    await page.evaluate(async u => { const api = window.logseq.api; await api.update_block(u, 'Paid the gas bill twice'); const id = (await api.datascript_query('[:find ?i :where [?p :block/title "ID"] [?p :db/ident ?i] [?p :block/tags ?t] [?t :db/ident :logseq.class/Property]]'))[0][0]; await api.upsert_block_property(u, id, 'Z-1'); }, u);
    await L.go('Review: Join test'); await sleep(1500);
    const b = await rect(`${MAIN} .ls-block[blockid="${u}"]`); crop('join', b.x - 40, b.y - 30, 640, b.h + 90);
    await page.mouse.move(1200, 700); await shot('join', 'now');
    const p = await page.evaluate(u => { const w = document.querySelector(`#main-content-container .ls-block[blockid="${u}"] .block-title-wrap`); const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let t; while ((t = walker.nextNode()) && !t.textContent.includes('gas')); const i = t.textContent.indexOf('gas') + 2; const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const q = r.getClientRects()[0]; return { x: q.left + 1, y: q.top + q.height / 2 }; }, u);
    await page.mouse.click(p.x, p.y); await sleep(800); await kb.press('Enter'); await sleep(900); await kb.press('Backspace'); await sleep(1000); await kb.press('Escape'); await sleep(900);
    await page.mouse.move(1200, 700); await shot('join', 'proposed');
  });

  // 2. the opened row's jump on a press into its words: frames
  await job('rowjump', async () => {
    await L.go('Review: Middle'); await sleep(1200);
    await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /^Linked gas bill/.test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || '')); if (r && !r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); await sleep(1800);
    const css = `${MAIN} .lk-open .ls-block[blockid="${uid('L-filled')}"]`;
    await page.evaluate(css => { const e = document.querySelector(css); e.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 60; }, css); await sleep(600);
    const b = await rect(css); crop('rowjump', b.x - 60, b.y - 20, 980, 330);
    const p = await page.evaluate(css => { const r = document.querySelector(css + ' .block-title-wrap').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, css);
    await page.mouse.move(p.x, p.y); await sleep(300);
    await rec(L, 'rowjump', () => page.mouse.click(p.x, p.y), { ms: 700, dir: FR, frames: true });
    await kb.press('Escape'); await sleep(600);
  });

  // 3. Now in Todo (sidebar): the wait, then the jump
  await job('now', async () => {
    await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
    await L.go('Review: Dana Okafor'); await L.run('lk-todo-side'); await sleep(1800);
    await page.evaluate(() => { for (let e = document.querySelector('#right-sidebar .lk-todo'); e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0; }); await sleep(300);
    const t = await rect('#right-sidebar .lk-todo'); crop('now', t.x - 10, t.y, Math.min(470, 1280 - t.x + 10), 720);
    const p = await page.evaluate(() => { const r = [...document.querySelectorAll('#right-sidebar .lk-todo .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith('Order timber')); const s = r.querySelector('.lk-end').getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top + s.height / 2 }; });
    await page.mouse.move(p.x, p.y); await sleep(400);
    await rec(L, 'now', () => page.mouse.click(p.x, p.y), { ms: 1400, dir: FR, frames: true });
    await sleep(500);
    const q = await page.evaluate(() => { const r = [...document.querySelectorAll('#right-sidebar .lk-todo .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith('Order timber')); const s = r.querySelector('.lk-end').getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top + s.height / 2 }; });
    await pressAt(q); await sleep(1500);
    await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  });

  // 4. a derived row's band opening: frames
  await job('band', async () => {
    await L.go('Review: Hub'); await sleep(1500);
    const v = await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.textContent)); r.scrollIntoView({ block: 'center' }); const w = r.querySelector('.lk-viaw').getBoundingClientRect(), b = r.getBoundingClientRect(); return { x: w.left + 20, y: w.top + w.height / 2, bx: b.left, by: b.top }; });
    await sleep(400); crop('band', v.bx - 40, v.by - 70, 760, 230);
    await page.mouse.move(v.x, v.y); await sleep(300);
    await rec(L, 'band', () => page.mouse.click(v.x, v.y), { ms: 500, dir: FR, frames: true });
    await sleep(400); await pressAt(v); await sleep(800);
    // and a type unfolding, for comparison: Call on Dana
    await L.go('Review: Dana Okafor'); await sleep(1500);
    const g = await page.evaluate(() => { const h = [...document.querySelectorAll('#main-content-container .lk-group-head')].find(h => /^Call/.test(h.textContent.trim())); h.scrollIntoView({ block: 'center' }); const r = h.getBoundingClientRect(); return { x: r.left + 4, y: r.top + 12, bx: r.left, by: r.top }; });
    await sleep(300); await pressAt(g); await sleep(900); crop('typeunfold', g.bx - 60, g.by - 40, 760, 230);
    await page.mouse.move(g.x, g.y); await sleep(300);
    await rec(L, 'typeunfold', () => page.mouse.click(g.x, g.y), { ms: 500, dir: FR, frames: true });
  });

  // 5. the arrow by Derived links does nothing
  await job('dlarrow', async () => {
    await L.go('Review: Dana Okafor'); await sleep(1500);
    await page.evaluate(() => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === 'assoc'); l.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 80; }); await sleep(500);
    const f = await page.evaluate(() => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === 'assoc'); const r = l.querySelector(':scope > .lk-list-head .lk-fold').getBoundingClientRect(), b = l.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, bx: b.left, by: b.top }; });
    crop('dlarrow', f.bx - 50, f.by - 30, 760, 300);
    await page.mouse.move(f.x, f.y); await sleep(500); await shot('dlarrow', 'now');
    await page.mouse.click(f.x, f.y); await sleep(900); await shot('dlarrow', 'proposed');
  });

  // 6. Search lists Logseq's own "$$$views" records
  await job('search', async () => {
    await L.go('Review: Dana Okafor'); await sleep(800); await L.run('lk-search'); await sleep(900); await kb.type('Linked', { delay: 60 }); await sleep(1500);
    const p = await rect('.lk-search-pop'); crop('search', p.x - 10, p.y - 10, p.w + 20, Math.min(p.h + 20, 640));
    await shot('search', 'now');
    await page.evaluate(() => document.querySelectorAll('.lk-search-pop .lk-row').forEach(r => { if (/\$\$\$views/.test(r.textContent)) r.style.display = 'none'; })); await shot('search', 'proposed');
    await kb.press('Escape'); await kb.press('Escape');
  });

  // 7. the closing line of the links section stands 17.5 to the left
  await job('hairline', async () => {
    await L.go('Review: Middle'); await sleep(1500);
    await page.evaluate(() => { const w = document.querySelector('#main-content-container .lk-relwrap'); const r = w.getBoundingClientRect(); document.querySelector('#main-content-container').scrollTop += r.bottom - 560; }); await sleep(500);
    const w = await rect(`${MAIN} .lk-relwrap`); crop('hairline', 120, w.y + w.h - 200, 1040, 260);
    await page.mouse.move(1250, 100); await shot('hairline', 'now');
    await style('#main-content-container .lk-relwrap::after{transform:translateX(17.5px)!important}'); await shot('hairline', 'proposed');
  });

  // 8. inside an opened row, Derived links stands 20 further in than Direct Page Links
  await job('inner', async () => {
    await L.go('Review: Middle'); await sleep(1200);
    await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /^Linked gas bill/.test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || '')); if (r && !r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); await sleep(1800);
    const h = await page.evaluate(() => { const o = document.querySelector('#main-content-container .lk-relwrap .lk-open'); const s = o.querySelector('.lk-relhead'); s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); return { x: r.left, y: r.top }; }); await sleep(400);
    const h2 = await page.evaluate(() => { const s = document.querySelector('#main-content-container .lk-relwrap .lk-open .lk-relhead').getBoundingClientRect(); return { x: s.left, y: s.top }; });
    crop('inner', h2.x - 80, h2.y - 60, 760, 170);
    await page.mouse.move(1250, 100); await shot('inner', 'now');
    await style('#main-content-container .lk-open .lk-list[data-kind="assoc"]{margin-left:-20px!important}'); await shot('inner', 'proposed');
  });

  // 9. Mentioned in: its ⋯ on a line of its own
  await job('mentioned', async () => {
    await L.go('Review: Dana Okafor'); await sleep(1500);
    const info = await page.evaluate(() => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === 'mentions'); l.scrollIntoView({ block: 'center' }); const h = l.querySelector(':scope > .lk-list-head'); const d = l.querySelector('.lk-dots'); const line = d && d.parentElement; const r = l.getBoundingClientRect(); return { x: r.left, y: r.top, dotsParent: line && line.className, inHead: h.contains(d) }; });
    await sleep(400); const l = await page.evaluate(() => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === 'mentions'); const r = l.getBoundingClientRect(); return { x: r.left, y: r.top }; });
    crop('mentioned', l.x - 50, l.y - 40, 980, 260); console.log('  mentioned', JSON.stringify(info));
    await page.mouse.move(1250, 100); await shot('mentioned', 'now');
    // proposed: the ⋯ line taken out of the flow and set at the heading's line, after its words
    await page.evaluate(() => { const l = [...document.querySelectorAll('#main-content-container .lk-list')].find(l => l.dataset.kind === 'mentions'); const h = l.querySelector(':scope > .lk-list-head'); const line = h.querySelector(':scope > .lk-list-name'); const hr = h.getBoundingClientRect(), lr = l.getBoundingClientRect(); const words = [...h.querySelectorAll('*')].find(e => e.children.length === 0 && /Mentioned in/.test(e.textContent)).getBoundingClientRect(); l.style.position = 'relative'; line.dataset.rvMoved = '1'; line.style.position = 'absolute'; line.style.width = 'auto'; line.style.top = (hr.top - lr.top) + 'px'; line.style.left = (words.right - lr.left + 8) + 'px'; line.style.margin = '0'; });
    await shot('mentioned', 'proposed');
    await L.go('Review: Middle'); await sleep(600);
  });

  // 10. Derived links' heading is 16, Direct Page Links' 14
  await job('headsize', async () => {
    await L.go('Review: Hub'); await sleep(1500);
    const s = await rect(`${MAIN} .lk-relsec > .lk-relhead`); crop('headsize', s.x - 40, s.y - 30, 760, 230);
    await page.mouse.move(1250, 100); await shot('headsize', 'now');
    await style('#main-content-container .lk-list[data-kind="assoc"] > .lk-list-head .lk-plain{font-size:14px!important}'); await shot('headsize', 'proposed');
  });

  // 11. the band's two values in two sizes (13 and 16), an opened node's at 14
  await job('bandsize', async () => {
    await L.go('Review: Hub'); await sleep(1500);
    const v = await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /Linked gas bill/.test(r.textContent)); r.scrollIntoView({ block: 'center' }); const w = r.querySelector('.lk-viaw').getBoundingClientRect(); return { x: w.left + 20, y: w.top + w.height / 2 }; });
    await sleep(300); await pressAt(v); await sleep(900);
    const b = await rect(`${MAIN} .lk-vlinks`); crop('bandsize', b.x - 70, b.y - 50, 640, b.h + 80);
    await page.mouse.move(1250, 100); await shot('bandsize', 'now');
    await style('#main-content-container .lk-vlinks .lk-step{font-size:14px!important}'); await shot('bandsize', 'proposed');
    await unstyle(); await pressAt(v); await sleep(700);
  });

  // 12. a number value darker than the other values of the same bullet
  await job('number', async () => {
    await L.go('Review: Node kinds'); await sleep(1500);
    const css = `${MAIN} .ls-block[blockid="${uid('filled')}"]`;
    await page.evaluate(css => { document.querySelector(css).scrollIntoView({ block: 'center' }); }, css); await sleep(400);
    const b = await rect(css); crop('number', b.x - 20, b.y - 16, 720, b.h + 32);
    await page.mouse.move(1250, 100); await shot('number', 'now');
    const got = await page.evaluate(css => { const el = document.querySelector(css); const all = [...el.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\s*120\s*$/.test(e.textContent)); const other = [...el.querySelectorAll('.property-value-inner, .property-value')].find(e => /second/.test(e.textContent)); const c = other && getComputedStyle([...other.querySelectorAll('*')].find(e => e.children.length === 0 && /second/.test(e.textContent)) || other).color; all.forEach(e => { e.dataset.rvColor = e.style.color; e.style.color = c; }); return { n: all.length, c }; }, css);
    console.log('  number', JSON.stringify(got)); await shot('number', 'proposed');
    await L.go('Review: Middle'); await sleep(500);
  });

  // taste A: the words of link rows in their quieter ink, or the ink they have on their page
  await job('ink', async () => {
    await L.go('Review: Dana Okafor'); await sleep(1500);
    const l = await page.evaluate(() => { const h = document.querySelector('#main-content-container .lk-relsec'); h.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 40; return true; }); await sleep(400);
    const s = await rect(`${MAIN} .lk-relsec`); crop('ink', s.x - 30, s.y - 10, 820, 300);
    await page.mouse.move(1250, 100); await shot('ink', 'now');
    await style('#main-content-container .lk-relwrap .lk-row > .lk-line .lk-words{color:rgb(23,23,23)!important}'); await shot('ink', 'proposed');
  });

  // taste B: the number of empty properties, faint (1.9) or one step darker
  await job('count', async () => {
    await L.go('Review: Node kinds'); await sleep(1500);
    const css = `${MAIN} .ls-block[blockid="${uid('empty')}"]`;
    await page.evaluate(css => document.querySelector(css).scrollIntoView({ block: 'center' }), css); await sleep(400);
    const b = await rect(`${MAIN} .ls-block[blockid="${uid('filled')}"]`); const e = await rect(css);
    crop('count', 150, Math.min(b.y, e.y) - 16, 1000, Math.max(b.y + b.h, e.y + e.h) - Math.min(b.y, e.y) + 32);
    await page.mouse.move(1250, 100); await shot('count', 'now');
    await style('.lk-empty-count{opacity:1!important}'); await sleep(200);
    await L.lib(); const c = await page.evaluate(css => { const el = document.querySelector(css + ' .lk-empty-count'); const r = window.__rv.box(el, 'count'); return { ink: r.ink, contrast: r.contrast }; }, css); console.log('  count proposed', JSON.stringify(c));
    fs.writeFileSync(path.join(SH, 'count-proposed.json'), JSON.stringify(c));
    await shot('count', 'proposed');
  });

  await unstyle(); await L.tidy(); process.exit(0);
})();
