// Part 1: every kind of node at rest, in every place, measured from the page. node rest.js <label> <light|dark> <width> [places]
// Writes data/rest-<label>.json: { place: [ { key, kind, parts: [...] } ] }.
const { fs, path, sleep, start, uid, action, DATA, theme } = require('./common.js');
const [label = 'light-1280', mode = 'light', width = '1280', only = ''] = process.argv.slice(2);
const KEYS = ['plain', 'long2', 'long3', 'link', 'tag1', 'tag2', 'taglong', 'filled', 'rows', 'empty', 'task', 'taskdl', 'tasksc', 'taskof', 'taskdone', 'folded', 'f1', 'f2', 'f3', 'tree', 't1', 't2', 't3', 't1b', 'after',
  'L-plain', 'L-long2', 'L-link', 'L-tag1', 'L-tag2', 'L-taglong', 'L-filled', 'L-rows', 'L-empty', 'L-task', 'L-taskdl', 'L-taskdone', 'L-folded', 'L-tree', 'L-t1', 'L-t2', 'L-t3',
  'j-task', 'j-task2', 'j-tag', 'j-plain', 'j-done', 'meet0', 'meet1', 'meet2', 'meet3', 'mention1', 'mention2', 'corr1'];
const BY_UUID = Object.fromEntries(KEYS.map(k => [uid(k), k]));
const out = {};
(async () => {
  const L = await start({ width: +width, height: 900 });
  await theme(L, mode);
  const page = L.page;
  const sidebar = on => page.evaluate(v => window.logseq.api.set_right_sidebar_visible(v), on);
  const clearSide = () => page.evaluate(() => window.logseq.api.clear_right_sidebar_blocks?.());
  await sidebar(false);
  // titles of the made-up nodes, to name the plugin's rows by their words
  const titles = await page.evaluate(async ids => { const o = {}; for (const [u, k] of Object.entries(ids)) { const b = await window.logseq.api.get_block(u); if (b) o[k] = (b.title || b.content || '').replace(/\[\[[^\]]+\]\]/g, '').slice(0, 18); } return o; }, BY_UUID);
  const measure = async (place, css, root = '') => {
    action(`rest ${label}: ${place}`); await L.lib(); await sleep(300);
    const got = await page.evaluate(({ css, BY_UUID, titles }) => {
      const nodes = [...document.querySelectorAll(css)].filter(e => e.getClientRects().length).slice(0, 80);
      return nodes.map(el => {
        const n = window.__rv.node(el);
        const id = el.getAttribute('blockid'), words = (el.querySelector('.lk-words, .block-title-wrap')?.textContent || '').trim();
        n.key = BY_UUID[id] || Object.entries(titles).find(([k, t]) => t && words.startsWith(t.trim()))?.[0] || ('?' + words.slice(0, 24));
        n.inSide = !!el.closest('#right-sidebar'); n.inOpen = !!el.closest('.lk-open'); n.inBand = !!el.closest('.lk-band, .lk-via-open, .lk-links');
        return n;
      });
    }, { css, BY_UUID, titles });
    (out[place] ||= []).push(...got);
    console.log(place.padEnd(34), got.length, 'nodes');
  };
  const want = p => !only || only.split(',').some(w => p.startsWith(w));
  const MAIN = '#main-content-container';
  try {
    if (want('page')) {
      await L.go('Review: Node kinds'); await measure('page: Node kinds', `${MAIN} .ls-page-blocks .ls-block[blockid]`);
      await L.go('Review: Linked kinds'); await measure('page: Linked kinds', `${MAIN} .ls-page-blocks .ls-block[blockid]`);
      for (const p of ['Review: Dana Okafor', 'Review: Middle', 'Electricity', 'Review: Garden shed']) { await L.go(p); await measure('page-top: ' + p, `${MAIN} .ls-page-title > div > .ls-block`); }
    }
    if (want('journal')) {
      await L.go('Dec 21st, 2026'); await measure('journal day page', `${MAIN} .ls-page-blocks .ls-block[blockid]`);
      await page.evaluate(() => window.logseq.api.push_state('home')); await sleep(2500); await measure('journals feed', `${MAIN} .journal-item .ls-block[blockid], ${MAIN} .journals .ls-block[blockid]`);
    }
    if (want('zoom')) for (const k of ['tag1', 'filled', 'rows', 'taskdl', 'tree', 'folded', 'empty']) { await L.go(uid(k)); await sleep(500); await measure('zoomed', `${MAIN} .ls-block[blockid="${uid(k)}"], ${MAIN} .ls-page-blocks .ls-block[blockid]`); }
    if (want('sidebar')) {
      await L.go('Review: Dana Okafor');
      await clearSide(); await page.evaluate(u => window.logseq.api.open_in_right_sidebar(u), uid('page:Review: Node kinds')); await sidebar(true); await sleep(2500);
      await measure('sidebar default', '#right-sidebar .ls-block[blockid]');
      const w0 = await page.evaluate(() => Math.round(document.querySelector('#right-sidebar').getBoundingClientRect().width));
      const rz = await page.evaluate(() => { const r = document.querySelector('#right-sidebar .resizer').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 200 }; });
      await page.mouse.move(rz.x, rz.y); await page.mouse.down(); await page.mouse.move(rz.x + 120, rz.y, { steps: 6 }); await page.mouse.move(+width - 350, rz.y, { steps: 10 }); await page.mouse.up(); await sleep(1200);
      const w1 = await page.evaluate(() => Math.round(document.querySelector('#right-sidebar').getBoundingClientRect().width));
      console.log('sidebar width', w0, '->', w1); out.sidebarWidths = [w0, w1];
      await measure('sidebar narrow', '#right-sidebar .ls-block[blockid]');
      await page.mouse.move(+width - 350, rz.y); await page.mouse.down(); await page.mouse.move(rz.x, rz.y, { steps: 10 }); await page.mouse.up(); await sleep(800);
      await clearSide(); await sidebar(false);
    }
    if (want('dpl')) {
      await L.go('Review: Middle'); await measure('DPL rows (closed)', `${MAIN} .lk-relwrap .lk-row`);
      for (const k of ['L-plain', 'L-tag1', 'L-tag2', 'L-filled', 'L-rows', 'L-empty', 'L-taskdl', 'L-taskdone', 'L-folded', 'L-tree', 'L-long2']) {
        const t = titles[k];
        const ok = await page.evaluate(t => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim().startsWith(t.trim())); if (!r) return false; r.querySelector(':scope > .lk-fold').click(); return true; }, t);
        if (!ok) { console.log('no row', k); continue; }
        await sleep(1800); await measure('DPL row opened', `${MAIN} .lk-relwrap .lk-open > .lk-editor .ls-page-blocks .blocks-list-wrap > .ls-block[blockid]`);
        if (k === 'L-filled') {
          // the value Electricity opened by its arrow inside the opened row
          const at = await page.evaluate(() => { const v = [...document.querySelectorAll('#main-content-container .lk-open .property-k')].find(e => e.textContent.trim() === 'Bill Occurence of')?.closest('.bottom-property-pill, .property-pair')?.querySelector('a.page-ref'); if (!v) return null; const r = v.getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height / 2 }; });
          if (at) { await page.mouse.click(at.x, at.y); await sleep(1800); await measure('DPL opened inside opened', `${MAIN} .lk-relwrap .lk-open .lk-open .ls-block[blockid], ${MAIN} .lk-relwrap .lk-open .lk-dugopen .ls-block[blockid]`); await page.mouse.click(at.x, at.y); await sleep(1200); }
        }
        await page.evaluate(t => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector(':scope > .lk-line .lk-words')?.textContent.trim().startsWith(t.trim())); r?.querySelector(':scope > .lk-fold').click(); }, t); await sleep(1200);
      }
      await L.go('Review: Dana Okafor'); await measure('DPL rows (closed)', `${MAIN} .lk-relwrap .lk-row`);
    }
    if (want('derived')) {
      await L.go('Review: Hub'); await measure('Derived rows (closed)', `${MAIN} .lk-relwrap .lk-row`);
      for (const k of ['L-filled', 'L-tag1', 'L-taskdl', 'L-plain']) {
        const t = titles[k];
        const ok = await page.evaluate(t => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith(t.trim())); const v = r?.querySelector('.lk-viaw'); if (!v) return false; v.click(); return true; }, t);
        if (!ok) { console.log('no derived row', k); continue; }
        await sleep(1800);
        await measure('Derived band', `${MAIN} .lk-relwrap .lk-row`);
        const band = await page.evaluate(() => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector('.lk-viaw[aria-expanded="true"], .lk-viaw.lk-on') || r.nextElementSibling?.matches?.('.lk-band, .lk-links')); return r ? r.outerHTML.length : 0; });
        await page.evaluate(t => { const r = [...document.querySelectorAll('#main-content-container .lk-relwrap .lk-row')].find(r => r.querySelector('.lk-words')?.textContent.trim().startsWith(t.trim())); r?.querySelector('.lk-viaw')?.click(); }, t); await sleep(1000);
      }
    }
    if (want('mentions')) { await L.go('Review: Dana Okafor'); await measure('Mentioned in', `${MAIN} .lk-list[data-kind="mentions"] .lk-row`); }
    if (want('todo')) {
      await L.go('Review: Dana Okafor'); await clearSide(); await L.run('lk-todo-side'); await sleep(1500); await measure('Todo sidebar', '#right-sidebar .lk-todo .lk-row');
      await clearSide(); await sidebar(false);
      await L.run('lk-todo'); await sleep(1500); await measure('Todo page', `${MAIN} .lk-todo .lk-row`);
    }
    if (want('search')) {
      await L.go('Review: Node kinds'); await L.run('lk-search'); await sleep(800); await page.keyboard.type('Linked', { delay: 25 }); await sleep(1500);
      await measure('Search (Cmd-K)', '.lk-search-pop .lk-row'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await sleep(500);
      await L.run('lk-search-side'); await sleep(1200); await page.keyboard.type('Linked', { delay: 25 }); await sleep(1500);
      await measure('Search sidebar', '#right-sidebar .lk-row'); await clearSide(); await sidebar(false);
    }
    if (want('tagpage')) { await L.go('Bill payment'); await sleep(1000); await measure('tag page rows', `${MAIN} .ls-table-row, ${MAIN} [role="row"], ${MAIN} .ls-table-rows > div`); }
  } catch (e) { console.error('FAILED', e.message); }
  fs.writeFileSync(path.join(DATA, `rest-${label}.json`), JSON.stringify(out, null, 1));
  await theme(L, 'light'); await L.tidy(); process.exit(0);
})();
