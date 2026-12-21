// Pictures for the smaller differences (11–19) and the two renamed in 0.130.0 (6, 7): for each a "now" and a "proposed" (a
// style laid on for the picture only, then taken off), measured both ways so the proposal is known to hit its number.
// node pics2.js [only regex] -> data/shots/<name>-now.png, -proposed.png, <name>.crop, <name>.json
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec } = require('./move.js');
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const SH = path.join(DATA, 'shots'); fs.mkdirSync(SH, { recursive: true });
const MAIN = '#main-content-container';
(async () => {
  const L = await start({ width: 1280, height: 820, scale: 2 }); const page = L.page, kb = page.keyboard;
  const style = css => page.evaluate(css => { const s = document.createElement('style'); s.dataset.lkLook = '1'; s.textContent = css; document.head.append(s); }, css);
  const unstyle = () => page.evaluate(() => { document.querySelectorAll('style[data-lk-look]').forEach(s => s.remove()); document.querySelectorAll('[data-rv-mark]').forEach(e => e.removeAttribute('data-rv-mark')); });
  const rect = (css, re) => page.evaluate(({ css, re }) => { const e = [...document.querySelectorAll(css)].find(e => e.getClientRects().length && (!re || new RegExp(re).test(e.textContent))); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, { css, re });
  const crop = (name, x, y, w, h) => fs.writeFileSync(path.join(SH, name + '.crop'), [x, y, w, h].map(v => Math.round(v)).join(','));
  const shot = async (name, which) => { await sleep(400); await L.shot(path.join(SH, `${name}-${which}.png`)); };
  const keep = (name, o) => { fs.writeFileSync(path.join(SH, name + '.json'), JSON.stringify(o, null, 1)); console.log('  ', name, JSON.stringify(o)); };
  const job = async (name, fn) => { if (only && !only.test(name)) return; action(`pictures 2: ${name}`); try { await kb.press('Escape'); await unstyle(); await fn(); console.log('ok', name); } catch (e) { console.log('FAILED', name, e.message); } await unstyle(); await kb.press('Escape'); };
  const openGas = async () => { await L.go('Review: Middle'); await sleep(1500); await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /^Linked gas bill/.test(r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim() || '')); if (!r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); await sleep(2200); await L.lib(); };
  const OPEN = `${MAIN} .lk-relwrap .lk-open`;

  // 6. inside an opened row, Derived 20 further in than Relations (on the page they share one edge)
  await job('inner', async () => {
    await openGas();
    await page.evaluate(OPEN => { const h = document.querySelector(OPEN + ' .lk-relhead'); h.scrollIntoView({ block: 'center' }); }, OPEN); await sleep(500);
    const h = await rect(`${OPEN} .lk-relhead`); crop('inner', h.x - 80, h.y - 70, 760, 230);
    const m = () => page.evaluate(OPEN => { const o = document.querySelector(OPEN); const x = css => { const e = [...o.querySelectorAll(css)].find(e => e.getClientRects().length); return e && window.__rv.box(e).inkLeft; }; return { relations: x('.lk-relhead'), derived: x('.lk-list[data-kind="assoc"] > .lk-list-head .lk-plain'), type: x('.lk-list[data-kind="assoc"] .lk-group-head .lk-tag') }; }, OPEN);
    const now = await m(); await page.mouse.move(1250, 100); await shot('inner', 'now');
    await style(`${OPEN} .lk-list[data-kind="assoc"]{margin-left:${-(now.derived - now.relations)}px!important}`); const prop = await m(); await shot('inner', 'proposed'); keep('inner', { now, prop });
  });

  // 7. Mentioned in: "All 3 ⋯" on a line of its own
  await job('mentioned', async () => {
    await L.go('Review: Dana Okafor'); await sleep(1800);
    await page.evaluate(() => { const l = document.querySelector('#main-content-container .lk-list[data-kind="mentions"]'); l.scrollIntoView({ block: 'center' }); }); await sleep(400);
    const l = await rect(`${MAIN} .lk-list[data-kind="mentions"]`); crop('mentioned', l.x - 50, l.y - 40, 980, 300);
    const m = () => page.evaluate(() => { const l = document.querySelector('#main-content-container .lk-list[data-kind="mentions"]'); const h = l.querySelector(':scope > .lk-list-head'), r = l.querySelector('.lk-row .lk-words'); const hw = [...h.querySelectorAll('*')].find(e => e.children.length === 0 && /Mentioned in/.test(e.textContent)); return { head: window.__rv.box(hw).base, firstRow: window.__rv.box(r).base, gap: window.__rv.box(r).base - window.__rv.box(hw).base }; });
    await L.lib(); const now = await m(); await page.mouse.move(1250, 100); await shot('mentioned', 'now');
    await page.evaluate(() => { const l = document.querySelector('#main-content-container .lk-list[data-kind="mentions"]'); const h = l.querySelector(':scope > .lk-list-head'); const line = h.querySelector(':scope > .lk-list-name'); const hr = h.getBoundingClientRect(), lr = l.getBoundingClientRect(); const words = [...h.querySelectorAll('*')].find(e => e.children.length === 0 && /Mentioned in/.test(e.textContent)).getBoundingClientRect(); l.style.position = 'relative'; line.dataset.rvMark = '1'; line.style.position = 'absolute'; line.style.width = 'auto'; line.style.top = (words.top - lr.top - 2) + 'px'; line.style.left = (words.right - lr.left + 12) + 'px'; line.style.margin = '0'; });
    await sleep(300); const prop = await m(); await shot('mentioned', 'proposed'); keep('mentioned', { now, prop });
    await L.go('Review: Middle'); await sleep(500);
  });

  // 11 and 13. an opened bullet's property names (13 against 12.18) and the gap from its words to its first property (2 against 6)
  await job('propsize', async () => {
    await openGas();
    const css = `${OPEN} .ls-block[blockid="${uid('L-filled')}"]`;
    await page.evaluate(css => { const e = document.querySelector(css); e.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 60; }, css); await sleep(500);
    const b = await rect(css); crop('propsize', b.x - 50, b.y - 14, 720, 200);
    const m = () => page.evaluate(css => { const el = document.querySelector(css); const ks = [...el.querySelectorAll('.property-k')].filter(e => e.getClientRects().length); const w = el.querySelector('.block-title-wrap').getBoundingClientRect(); const first = [...el.querySelectorAll('.property-pair, .bottom-property-pill')].filter(e => e.getClientRects().length)[0]; return { sizes: [...new Set(ks.map(k => window.__rv.box(k).size))], gap: Math.round((first.getBoundingClientRect().top - w.bottom) * 10) / 10 }; }, css);
    const now = await m(); await page.mouse.move(1250, 100); await shot('propsize', 'now');
    await style(`${OPEN} .property-k{font-size:12.18px!important}`); const prop = await m(); await shot('propsize', 'proposed'); keep('propsize', { now, prop });
  });
  await job('propgap', async () => {
    await openGas();
    const css = `${OPEN} .ls-block[blockid="${uid('L-filled')}"]`;
    await page.evaluate(css => { const e = document.querySelector(css); e.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 60; }, css); await sleep(500);
    const b = await rect(css); crop('propgap', b.x - 50, b.y - 14, 720, 130);
    const m = () => page.evaluate(css => { const el = document.querySelector(css); const w = el.querySelector('.block-title-wrap').getBoundingClientRect(); const first = [...el.querySelectorAll('.property-pair, .bottom-property-pill')].filter(e => e.getClientRects().length)[0]; return { gap: Math.round((first.getBoundingClientRect().top - w.bottom) * 10) / 10 }; }, css);
    const now = await m(); await page.mouse.move(1250, 100); await shot('propgap', 'now');
    // the box that holds the properties, pushed down by the difference to the page's gap (6)
    await page.evaluate(css => { const el = document.querySelector(css); const first = [...el.querySelectorAll('.property-pair, .bottom-property-pill')].filter(e => e.getClientRects().length)[0]; let box = first.parentElement; while (box.parentElement && !box.parentElement.classList.contains('block-content-or-editor-wrap') && box.parentElement !== el) { if (/properties/.test(box.className)) break; box = box.parentElement; } box.dataset.rvMark = '1'; }, css);
    await style(`[data-rv-mark]{margin-top:${6 - now.gap}px!important}`); const prop = await m(); await shot('propgap', 'proposed'); keep('propgap', { now, prop });
  });

  // 14. a task's words: 34 after the dot on a page, 36 in a list
  await job('taskgap', async () => {
    await L.go('Review: Middle'); await sleep(1800); await L.lib();
    await page.evaluate(() => [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /fix the gate/.test(r.textContent)).scrollIntoView({ block: 'center' })); await sleep(400);
    const r = await rect(`${MAIN} .lk-relwrap .lk-row`, 'fix the gate'); crop('taskgap', r.x - 40, r.y - 70, 620, 160);
    const m = () => page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].filter(r => /fix the gate|renew the permit|sent the plans/.test(r.querySelector(':scope > .lk-line')?.textContent || '')); return r.map(r => { const d = r.querySelector('.lk-bul').getBoundingClientRect(); return Math.round((window.__rv.box(r.querySelector('.lk-words')).inkLeft - (d.left + d.width / 2)) * 10) / 10; }); });
    const now = await m(); await page.mouse.move(1250, 100); await shot('taskgap', 'now');
    await style(`${MAIN} .lk-relwrap .lk-line > .lk-status + .lk-words, ${MAIN} .lk-relwrap .lk-line > .lk-status ~ .lk-words{margin-left:-2px!important}`); const prop = await m(); await shot('taskgap', 'proposed'); keep('taskgap', { now, prop });
  });

  // 15. rows 28 apart in Direct, 30 in Derived ("via" 25 tall)
  await job('pitch', async () => {
    await L.go('Review: Hub'); await sleep(1800);
    await page.evaluate(() => { const g = [...document.querySelectorAll('#main-content-container .lk-list[data-kind="assoc"] .lk-group-head')].find(h => /^Bill payment/.test(h.textContent.trim())); g.scrollIntoView({ block: 'start' }); document.querySelector('#main-content-container').scrollTop -= 120; }); await sleep(400);
    const g = await rect(`${MAIN} .lk-list[data-kind="assoc"] .lk-group-head`, '^Bill payment'); crop('pitch', g.x - 40, g.y - 20, 760, 190);
    const m = () => page.evaluate(() => { const t = [...document.querySelectorAll('#main-content-container .lk-list[data-kind="assoc"] .lk-row')].filter(r => r.getClientRects().length).slice(0, 3).map(r => r.getBoundingClientRect().top); return { pitch: [...new Set(t.slice(1).map((v, i) => Math.round((v - t[i]) * 10) / 10))], via: document.querySelector('#main-content-container .lk-viaw').getBoundingClientRect().height }; });
    const now = await m(); await page.mouse.move(1250, 100); await shot('pitch', 'now');
    await style(`${MAIN} .lk-viaw{line-height:20px!important;height:20px!important}`); const prop = await m(); await shot('pitch', 'proposed'); keep('pitch', { now, prop });
  });

  // 16. the dot in Search: 144 grey (2.9), 210 elsewhere (1.5)
  await job('searchdot', async () => {
    await L.go('Review: Dana Okafor'); await sleep(800); await L.run('lk-search'); await sleep(900); await kb.type('bill', { delay: 50 }); await sleep(1600); await L.lib();
    const p = await rect('.lk-search-pop'); crop('searchdot', p.x - 10, p.y - 10, Math.min(p.w + 20, 700), Math.min(p.h + 20, 330));
    const m = () => page.evaluate(() => { const d = [...document.querySelectorAll('.lk-search-pop .lk-row .lk-bul')].find(e => e.getClientRects().length); const s = getComputedStyle(d, '::before'); return { before: s.backgroundColor, opacity: s.opacity }; });
    const now = await m(); await shot('searchdot', 'now');
    await style('.lk-search .lk-bul::before{background:var(--lk-bullet)!important}'); const prop = await m(); await shot('searchdot', 'proposed'); keep('searchdot', { now, prop });
    await kb.press('Escape'); await kb.press('Escape');
  });

  // 17. the status circles: Done green 2.3 (and Doing yellow 1.7) against the open circle's 3.6
  await job('status', async () => {
    await L.go('Review: Middle'); await sleep(1800); await L.lib();
    await page.evaluate(() => [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /sent the plans/.test(r.textContent)).scrollIntoView({ block: 'center' })); await sleep(400);
    const r = await rect(`${MAIN} .lk-relwrap .lk-row`, 'fix the gate'); crop('status', r.x - 40, r.y - 20, 620, 110);
    const m = () => page.evaluate(() => { const one = re => { const s = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => re.test(r.querySelector(':scope > .lk-line')?.textContent || ''))?.querySelector('.lk-status'); const b = s && window.__rv.box(s); return b && { ink: b.ink, contrast: b.contrast }; }; return { open: one(/fix the gate/), done: one(/sent the plans/) }; });
    const now = await m(); await page.mouse.move(1250, 100); await shot('status', 'now');
    await page.evaluate(() => [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => /sent the plans/.test(r.querySelector(':scope > .lk-line')?.textContent || '')).querySelector('.lk-status').dataset.rvMark = '1'); await style(`[data-rv-mark] svg{filter:brightness(.72)}`); const prop = await m(); await shot('status', 'proposed'); keep('status', { now, prop });
  });

  // 19. in the sidebar, a press on a tag: the number of empty properties jumps 17 right (frames)
  await job('sidejump', async () => {
    await L.go('Review: Dana Okafor'); await page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.());
    await page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:Review: Node kinds')); await page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); await sleep(2500);
    const css = `#right-sidebar .ls-block[blockid="${uid('filled')}"]`;
    await page.evaluate(css => document.querySelector(css).scrollIntoView({ block: 'center' }), css); await sleep(600);
    const b = await rect(css); crop('sidejump', b.x - 20, b.y - 12, Math.min(b.w + 40, 520), 90);
    const t = await page.evaluate(css => { const t = document.querySelector(css + ' a.tag'); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, css);
    await page.mouse.move(t.x, t.y); await sleep(400);
    const a = await rec(L, 'sidejump', () => page.mouse.down().then(() => sleep(40)).then(() => page.mouse.up()), { ms: 400, dir: path.join(DATA, 'frames', 'pics2'), frames: true });
    keep('sidejump', { moved: a.moved.filter(m => m.steps).map(m => ({ k: m.k, dx: m.dx, dy: m.dy, first: m.first, kind: m.kind })) });
    await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  });

  await unstyle(); await L.tidy(); process.exit(0);
})();
