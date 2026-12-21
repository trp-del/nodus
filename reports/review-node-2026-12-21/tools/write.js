// Part 2: writing in a node and leaving it, in each place, each action twice, recorded frame by frame (move.js).
// node write.js <places comma list> [kinds comma list] [actions comma list]   -> data/write-<place>.json and .md
const { fs, path, sleep, start, uid, action, DATA } = require('./common.js');
const { rec, say } = require('./move.js');
const [placesArg = 'page', kindsArg = '', actsArg = '', framesArg = ''] = process.argv.slice(2);
const KINDS = kindsArg ? kindsArg.split(',') : ['plain', 'tag1', 'filled', 'empty', 'taskdl', 'long2'];
const ACTS = actsArg ? actsArg.split(',') : ['click-start', 'click-mid', 'click-end', 'click-tag', 'click-count', 'click-value', 'type', 'hash-tag', 'new-tag', 'leave-other', 'leave-empty', 'leave-down', 'split-join', 'tab'];
const FRAMES = framesArg === 'frames';
const MAIN = '#main-content-container';
// where each place shows the node, and how to get there. key: which made-up node (its linked twin in the lists)
const PLACES = {
  page: { go: L => L.go('Review: Node kinds'), scope: u => `${MAIN} .ls-page-blocks .ls-block[blockid="${u}"]` },
  journal: { go: L => L.go('Dec 21st, 2026'), scope: u => `${MAIN} .ls-block[blockid="${u}"]`, map: { plain: 'j-plain', tag1: 'j-tag', taskdl: 'j-task' } },
  zoomed: { go: (L, k) => L.go(uid(k)), scope: u => `${MAIN} .ls-block[blockid="${u}"]` },
  sidebar: { go: async L => { await L.go('Review: Dana Okafor'); await L.page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.()); await L.page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:Review: Node kinds')); await L.page.evaluate(() => window.logseq.api.set_right_sidebar_visible(true)); await sleep(2500); }, scope: u => `#right-sidebar .ls-block[blockid="${u}"]` },
  linkedpage: { go: L => L.go('Review: Linked kinds'), scope: u => `${MAIN} .ls-page-blocks .ls-block[blockid="${u}"]`, map: { plain: 'L-plain', tag1: 'L-tag1', filled: 'L-filled', empty: 'L-empty', taskdl: 'L-taskdl', long2: 'L-long2' } },
  row: { go: async (L, k, titles) => { await L.go('Review: Middle'); await openRow(L, titles[k]); }, scope: u => `${MAIN} .lk-relwrap .lk-open .ls-block[blockid="${u}"]`, map: { plain: 'L-plain', tag1: 'L-tag1', filled: 'L-filled', empty: 'L-empty', taskdl: 'L-taskdl', long2: 'L-long2' } },
};
async function openRow(L, title) {
  const ok = await L.page.evaluate(t => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim().startsWith(t.trim())); if (!r) return false; if (!r.querySelector(':scope > .lk-open')) r.querySelector(':scope > .lk-fold').click(); return true; }, title);
  await sleep(1800); return ok;
}
// where to press: the words' start, middle and end, the tag, the count, a property's value; and the node's look now
const spots = (L, css) => L.page.evaluate(css => {
  const el = document.querySelector(css); if (!el) return null;
  const main = el.querySelector(':scope > .block-main-container'), w = main.querySelector('.block-title-wrap');
  const out = {};
  if (w) {
    const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT), texts = []; let n; while ((n = walker.nextNode())) if (n.textContent.trim()) texts.push(n);
    const at = (t, i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const b = r.getClientRects()[0]; return b && { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b }; };
    if (texts.length) { const a = at(texts[0], 0); out.start = { x: a.r.left + 1, y: a.y }; const last = texts[texts.length - 1]; const e = at(last, last.textContent.length - 1); out.end = { x: e.r.right - 1, y: e.y }; const full = texts.map(t => t.textContent).join(''), mid = Math.floor(full.length / 2); let acc = 0; for (const t of texts) { if (acc + t.textContent.length > mid) { const m = at(t, mid - acc); out.mid = { x: m.r.left + 1, y: m.y, index: mid, letter: full[mid] }; break; } acc += t.textContent.length; } out.words = full; }
  }
  const c = (css2, name) => { const e = main.querySelector(css2); if (e && e.getClientRects().length) { const r = e.getBoundingClientRect(); out[name] = { x: r.left + Math.min(r.width / 2, 12), y: r.top + r.height / 2 }; } };
  c('.block-tags a.tag', 'tag'); c('.lk-empty-count', 'count');
  const v = el.querySelector('.positioned-properties.block-below .property-value-inner, :scope > .ls-block-content-indent .property-value-inner'); if (v && v.getClientRects().length) { const r = v.getBoundingClientRect(); out.value = { x: r.left + 4, y: r.top + r.height / 2 }; }
  const r = el.getBoundingClientRect(); out.box = { x: r.left, y: r.top, w: r.width, h: r.height };
  // empty page under the last node of the main view, and another node to press
  const other = [...document.querySelectorAll('.ls-block[blockid]')].find(b => b !== el && !el.contains(b) && !b.contains(el) && b.closest('#right-sidebar') === el.closest('#right-sidebar') && b.getClientRects().length && b.getBoundingClientRect().top > 60 && b.querySelector('.block-title-wrap'));
  if (other) { const t = other.querySelector('.block-title-wrap').getBoundingClientRect(); out.other = { x: t.left + t.width - 2, y: t.top + t.height / 2, id: other.getAttribute('blockid') }; }
  return out;
}, css);
const look = (L, css) => L.page.evaluate(css => {
  const el = document.querySelector(css); if (!el) return null;
  const main = el.querySelector(':scope > .block-main-container'); if (!main) return null; const ta = el.querySelector('textarea');
  const r = el.getBoundingClientRect(), w = main.querySelector('.block-title-wrap, textarea')?.getBoundingClientRect();
  return { h: Math.round(r.height), top: Math.round(r.top), editing: !!ta, raw: ta ? ta.value.slice(0, 90) : null, caret: ta ? ta.selectionStart : null, wordsLeft: w && Math.round(w.left * 10) / 10, wordsTop: w && Math.round(w.top * 10) / 10,
    tags: [...main.querySelectorAll('.block-tags a.tag')].filter(e => e.getClientRects().length).map(e => e.textContent.trim()).join(','), count: main.querySelector('.lk-empty-count')?.getClientRects().length ? main.querySelector('.lk-empty-count').textContent : '',
    props: [...el.querySelectorAll('a.property-k')].filter(e => e.getClientRects().length && e.closest('.ls-block') === el || e.closest('.ls-block')?.parentElement?.closest('.ls-block') === el).map(e => e.textContent.trim()).join(','), note: el.querySelector('.lk-note-line')?.getClientRects().length ? 'note' : '' };
}, css);
const restore = async (L, u, title) => { await L.page.evaluate(async ({ u, title }) => { const api = window.logseq.api; const b = await api.get_block(u); if (b && (b.title || b.content) !== title) await api.update_block(u, title); }, { u, title }); };
(async () => {
  const L = await start({ width: 1280, height: 900 });
  const page = L.page, kb = page.keyboard;
  const keysOf = k => k;
  const titles = await page.evaluate(async ids => { const o = {}; for (const [k, u] of Object.entries(ids)) { const b = await window.logseq.api.get_block(u); if (b) o[k] = b.title || b.content; } return o; }, Object.fromEntries(['plain', 'tag1', 'filled', 'empty', 'taskdl', 'long2', 'L-plain', 'L-tag1', 'L-filled', 'L-empty', 'L-taskdl', 'L-long2', 'j-plain', 'j-tag', 'j-task'].map(k => [k, uid(k)])));
  for (const placeName of placesArg.split(',')) {
    const P = PLACES[placeName], results = [], md = [`# Writing and leaving: ${placeName}`, ''];
    for (const kind0 of KINDS) {
      const k = (P.map && P.map[kind0]) || kind0; if (P.map && !P.map[kind0] && placeName !== 'zoomed' && placeName !== 'page' && placeName !== 'sidebar') continue;
      const u = uid(k), css = P.scope(u), title = titles[k];
      for (const act of ACTS) for (const n of [1, 2]) {
        const HAS = { plain: [], tag1: ['tag'], filled: ['tag', 'count', 'value'], empty: ['tag', 'count'], taskdl: ['value'], long2: [] };
        if (act.startsWith('click-') && ['tag', 'count', 'value'].includes(act.slice(6)) && !HAS[kind0].includes(act.slice(6))) continue;
        const name = `${placeName}-${kind0}-${act}-${n}`; action(`write: ${name}`);
        try { await kb.press('Escape'); await kb.press('Escape'); } catch {}
        await P.go(L, k, titles); await sleep(400);
        await page.evaluate(css => { const e = document.querySelector(css); if (e) { const r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 40) e.scrollIntoView({ block: 'center' }); } }, css); await sleep(400);
        let s = await spots(L, css); if (!s) { md.push(`## ${name}\nnode not on screen`); continue; }
        const before = await look(L, css);
        const click = async p => { if (!p) throw new Error('nothing there to press'); await page.mouse.click(p.x, p.y); };
        const enterEnd = async () => { await click(s.end); await sleep(700); await kb.press('End'); };
        let act1, leaveAfter = true;
        if (act === 'click-start') act1 = () => click(s.start);
        else if (act === 'click-mid') act1 = () => click(s.mid);
        else if (act === 'click-end') act1 = () => click(s.end);
        else if (act === 'click-tag') act1 = () => click(s.tag);
        else if (act === 'click-count') act1 = () => click(s.count);
        else if (act === 'click-value') act1 = () => click(s.value);
        else if (act === 'type') { await enterEnd(); await sleep(600); act1 = () => kb.type(' and a few more words', { delay: 60 }); }
        else if (act === 'hash-tag') { await enterEnd(); await sleep(600); act1 = async () => { await kb.type(' #Waitin', { delay: 80 }); await sleep(900); await kb.press('Enter'); }; }
        else if (act === 'new-tag') { await enterEnd(); await sleep(600); act1 = async () => { await kb.type(' #Rvnewtag', { delay: 80 }); await sleep(900); await kb.press('Enter'); }; }
        else if (act === 'leave-escape') { await click(s.mid); await sleep(900); act1 = () => kb.press('Escape'); leaveAfter = false; }
        else if (act === 'leave-other') { await click(s.mid); await sleep(900); act1 = () => click(s.other); }
        else if (act === 'leave-empty') { await click(s.mid); await sleep(900); act1 = () => page.mouse.click(Math.min(1250, s.box.x + s.box.w + 40), Math.max(80, s.box.y - 30)); leaveAfter = false; }
        else if (act === 'leave-down') { await click(s.end); await sleep(900); act1 = async () => { await kb.press('ArrowDown'); }; }
        else if (act === 'split-join') { await click(s.mid); await sleep(900); act1 = async () => { await kb.press('Enter'); await sleep(900); await kb.press('Backspace'); }; }
        else if (act === 'tab') { await click(s.end); await sleep(900); act1 = async () => { await kb.press('Tab'); await sleep(900); await kb.press('Shift+Tab'); }; }
        else continue;
        const entered = act.startsWith('click-');
        const a = await rec(L, name, act1, { ms: 1500, dir: path.join(DATA, 'frames', placeName), frames: FRAMES });
        const during = await look(L, css);
        // and the way out, recorded too, for a press into the node
        let b = null;
        if (entered) { b = await rec(L, name + '-escape', () => kb.press('Escape'), { ms: 1500, dir: path.join(DATA, 'frames', placeName), frames: FRAMES }); }
        else if (leaveAfter) { await kb.press('Escape'); await sleep(500); }
        const after = await look(L, css);
        if (['type', 'hash-tag', 'new-tag', 'split-join', 'tab'].includes(act)) {
          await kb.press('Escape'); await sleep(300);
          if (act === 'hash-tag' || act === 'new-tag') await page.evaluate(async ({ u }) => { const api = window.logseq.api; const tags = await api.datascript_query(`[:find ?tu ?t :where [?b :block/uuid #uuid "${u}"] [?b :block/tags ?x] [?x :block/title ?t] [?x :block/uuid ?tu]]`); for (const [tu, t] of tags) if (/^(Waiting|Rvnewtag)$/.test(t)) await api.remove_block_tag(u, tu); }, { u });
          await restore(L, u, title); await sleep(400);
        }
        results.push({ name, place: placeName, kind: kind0, act, n, press: { start: s.start, mid: s.mid, end: s.end }, before, during, after, enter: a, out: b });
        md.push(say(a), `look before: ${JSON.stringify(before)}`, `look while in: ${JSON.stringify(during)}`, b ? say(b) : '', `look after: ${JSON.stringify(after)}`, '');
        console.log(name, '| moved', a.moved.filter(m => m.steps).length, b ? '| out moved ' + b.moved.filter(m => m.steps).length : '', '| still', a.still, '|', a.note);
      }
    }
    const OUT = process.env.RV_SUFFIX ? `${placeName}-${process.env.RV_SUFFIX}` : placeName;
    fs.writeFileSync(path.join(DATA, `write-${OUT}.json`), JSON.stringify(results, null, 1));
    fs.writeFileSync(path.join(DATA, `write-${OUT}.md`), md.join('\n'));
  }
  await kb.press('Escape'); await page.evaluate(() => { window.logseq.api.clear_right_sidebar_blocks?.(); window.logseq.api.set_right_sidebar_visible(false); });
  await L.tidy(); process.exit(0);
})();
