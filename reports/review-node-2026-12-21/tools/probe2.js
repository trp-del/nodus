// Two checks found in the writing matrix:
// (a) where the words' base line is at rest and while written in (textarea: its top + border + padding + half-leading + ascent)
// (b) after " #Waitin" + Return, is the date menu that shows for under 200 ms drawn on screen, how many frames, where.
// node probe2.js [page|row|sidebar]  -> data/probe2-<place>.json
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const where = process.argv[2] || 'page';
(async () => {
  const L = await start({ width: 1280, height: 900 }); const page = L.page, kb = page.keyboard;
  const out = { where, base: [], menu: [] };
  const go = async () => {
    if (where === 'page') await L.go('Review: Node kinds');
    if (where === 'row') { await L.go('Review: Middle'); await sleep(800); await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim().startsWith('Linked gas bill')); if (r && !r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); }); }
    await sleep(1800);
  };
  const css = where === 'row' ? `#main-content-container .lk-open .ls-block[blockid="${uid('L-filled')}"]` : `#main-content-container .ls-page-blocks .ls-block[blockid="${uid('tag1')}"]`;
  const baseNow = () => page.evaluate(css => {
    const el = document.querySelector(css), main = el.querySelector(':scope > .block-main-container');
    const ta = main.querySelector('textarea');
    const fontOf = s => `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const c = document.createElement('canvas').getContext('2d');
    if (ta) {
      const s = getComputedStyle(ta), r = ta.getBoundingClientRect(); c.font = fontOf(s); const m = c.measureText('Hxg');
      const lh = parseFloat(s.lineHeight), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const base = r.top + parseFloat(s.borderTopWidth) + parseFloat(s.paddingTop) + (lh - asc - desc) / 2 + asc;
      return { editing: true, base: Math.round(base * 10) / 10, left: Math.round((r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft)) * 10) / 10, font: fontOf(s), lh, top: r.top, pad: s.paddingTop, h: Math.round(el.getBoundingClientRect().height) };
    }
    const w = main.querySelector('.block-title-wrap'); const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let t; while ((t = walker.nextNode()) && !t.textContent.trim());
    const rg = document.createRange(); rg.setStart(t, 0); rg.setEnd(t, 1); const b = rg.getClientRects()[0];
    const s = getComputedStyle(t.parentElement); c.font = fontOf(s); const m = c.measureText('Hxg');
    const lh = parseFloat(s.lineHeight), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    return { editing: false, base: Math.round((b.top + asc + (b.height - asc - desc) / 2) * 10) / 10, left: Math.round(b.left * 10) / 10, font: fontOf(s), lh, h: Math.round(el.getBoundingClientRect().height) };
  }, css);
  for (const n of [1, 2]) {
    action(`probe2 ${where} base ${n}`);
    await kb.press('Escape'); await go();
    const rest = await baseNow();
    const p = await page.evaluate(css => { const t = document.querySelector(css).querySelector('.block-title-wrap').getBoundingClientRect(); return { x: t.left + 30, y: t.top + t.height / 2 }; }, css);
    await page.mouse.click(p.x, p.y); await sleep(700);
    const inn = await baseNow();
    await kb.press('Escape'); await sleep(600);
    const back = await baseNow();
    out.base.push({ n, rest, inn, back, dBase: Math.round((inn.base - rest.base) * 10) / 10, dLeft: Math.round((inn.left - rest.left) * 10) / 10 });
    console.log('base', n, rest.base, inn.base, back.base, 'left', rest.left, inn.left, 'h', rest.h, inn.h, back.h);
  }
  const title = await page.evaluate(async u => { const b = await window.logseq.api.get_block(u); return b.title || b.content; }, uid(where === 'row' ? 'L-filled' : 'tag1'));
  console.log('title', title);
  for (const n of [1, 2]) {
    action(`probe2 ${where} tag-return ${n}`);
    await kb.press('Escape'); await go();
    const p = await page.evaluate(css => { const t = document.querySelector(css).querySelector('.block-title-wrap').getBoundingClientRect(); return { x: t.right - 2, y: t.top + t.height / 2 }; }, css);
    await page.mouse.click(p.x, p.y); await sleep(700); await kb.press('End');
    await kb.type(' #Waitin', { delay: 80 }); await sleep(900);
    await page.evaluate(() => {
      const R = window.__p2 = { frames: [], t0: performance.now() };
      const tick = () => { const ms = [...document.querySelectorAll('.lk-menu')].filter(m => m.getClientRects().length).map(m => { const r = m.getBoundingClientRect(), s = getComputedStyle(m); return { text: m.textContent.slice(0, 40), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), op: s.opacity, vis: s.visibility }; }); R.frames.push({ t: Math.round(performance.now() - R.t0), ms }); if (performance.now() - R.t0 < 1500) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await kb.press('Enter'); await sleep(1700);
    const fr = await page.evaluate(() => window.__p2.frames);
    const dated = fr.filter(f => f.ms.some(m => /Today/.test(m.text)));
    out.menu.push({ n, frames: fr.length, withDateMenu: dated.length, first: dated[0], last: dated[dated.length - 1], all: fr.filter(f => f.ms.length).map(f => f.t + ':' + f.ms.map(m => m.text.slice(0, 18) + '@' + m.x + ',' + m.y + ' ' + m.w + 'x' + m.h + ' op' + m.op).join('/')) });
    console.log('menu', n, 'frames with date menu', dated.length, dated[0] && JSON.stringify(dated[0].ms), dated.length && dated[dated.length - 1].t);
    await kb.press('Escape'); await sleep(300);
    const u = uid(where === 'row' ? 'L-filled' : 'tag1');
    await page.evaluate(async ({ u, title }) => { const api = window.logseq.api; const tags = await api.datascript_query(`[:find ?tu ?t :where [?b :block/uuid #uuid "${u}"] [?b :block/tags ?x] [?x :block/title ?t] [?x :block/uuid ?tu]]`); for (const [tu, t] of tags) if (/^(Waiting|Rvnewtag)$/.test(t)) await api.remove_block_tag(u, tu); const b = await api.get_block(u); if ((b.title || b.content) !== title) await api.update_block(u, title); }, { u, title });
    await sleep(500);
  }
  fs.writeFileSync(path.join(DATA, `probe2-${where}.json`), JSON.stringify(out, null, 1));
  await L.tidy(); process.exit(0);
})();
