// Movement recorder for the review (built on the skill's record.js, with more kept): every animation frame, where each line
// sits (scroll added back) and how tall it is; a MutationObserver for what was put in and taken out (and what was gone again
// within 200 ms: a flash); transitionstart/animationstart with their lengths; where the keys are and where the caret is.
// rec(L, name, act, { ms, dir, watch }) -> summary; frames go to dir for strip.py.
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PICK = ['#main-content-container .ls-block[blockid]', '#right-sidebar .ls-block[blockid]', '.lk-row', '.lk-list-head', '.lk-group-head', '.lk-relhead', '.lk-vlinks', '.lk-open', '.lk-add', '.lk-more', '.ls-page-title', '.lk-note-line', '.lk-empty-count', '.block-tags', '.positioned-properties.block-below', '.ls-block-properties', '.lk-section .lk-list', '.lk-relwrap .lk-list', '.lk-relsec', '.lk-relwrap'];;
exports.rec = async (L, name, act, { ms = 1500, dir, frames = true } = {}) => {
  const { page, cdp } = L;
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(PICK => {
    const W = window, doc = document;
    const keyOf = el => {
      const id = el.getAttribute('blockid') || el.dataset.uuid || el.dataset.key || '';
      const cls = String(el.className).split(' ').find(c => /^(lk-|ls-|block-tags|positioned)/.test(c)) || el.tagName;
      const words = (el.querySelector(':scope > .block-main-container .block-title-wrap, :scope > .lk-line .lk-words, .lk-list-name, .lk-list-via, .block-title-wrap') || el).textContent.trim().slice(0, 26);
      return `${cls}|${id.slice(0, 8)}|${words}`;
    };
    // only what stands on screen (a line off screen cannot be seen to move); the keys are worked out once per element
    const keys = new WeakMap(), H = innerHeight;
    const pick = () => { const seen = new Map(); for (const css of PICK) for (const el of doc.querySelectorAll(css)) { if (seen.has(el)) continue; const r = el.getBoundingClientRect(); if (!r.height || r.bottom < -40 || r.top > H + 40) continue; let k = keys.get(el); if (!k) { k = keyOf(el); keys.set(el, k); } seen.set(el, [k, r]); } return [...seen].slice(0, 400); };
    const FADES = /lk-note-line|lk-empty-count|block-tags|positioned-properties|ls-block-properties|lk-vlinks|lk-open/;
    const scCache = new WeakMap(); const scOf0 = el => { for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight) return e; } return null; };
    const scOf = el => { if (!scCache.has(el)) scCache.set(el, scOf0(el)); return scCache.get(el); };
    W.__mv = { t0: performance.now(), samples: [], focus: [], adds: [], rems: [], anims: [], last: performance.now(), on: true };
    const R = W.__mv;
    const label = n => n.nodeType === 1 ? (n.tagName.toLowerCase() + '.' + String(n.className?.baseVal ?? n.className).split(' ').slice(0, 3).join('.')).slice(0, 70) + (n.textContent ? ' "' + n.textContent.trim().slice(0, 30) + '"' : '') : '#text "' + n.textContent.trim().slice(0, 30) + '"';
    R.mo = new MutationObserver(list => {
      const t = performance.now() - R.t0; R.last = performance.now();
      for (const m of list) {
        for (const n of m.addedNodes) if ((n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) && !n.closest?.('.lk-rv-skip')) R.adds.push({ t, n, what: label(n) });
        for (const n of m.removedNodes) if (n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) R.rems.push({ t, n, what: label(n) });
      }
    });
    R.mo.observe(doc.body, { childList: true, subtree: true });
    R.an = e => { const s = getComputedStyle(e.target); R.anims.push({ t: Math.round(performance.now() - R.t0), type: e.type, prop: e.propertyName || e.animationName, dur: e.type.startsWith('transition') ? s.transitionDuration : s.animationDuration, delay: e.type.startsWith('transition') ? s.transitionDelay : s.animationDelay, ease: s.transitionTimingFunction, el: label(e.target).slice(0, 60) }); };
    for (const ty of ['transitionstart', 'transitionrun', 'animationstart']) doc.addEventListener(ty, R.an, true);
    R.down = e => { (R.downs = R.downs || []).push({ t: performance.now() - R.t0, type: e.type }); }; for (const ty of ['pointerdown', 'keydown']) doc.addEventListener(ty, R.down, true);
    const tick = () => {
      if (!R.on) return;
      const now = performance.now() - R.t0, row = {};
      for (const [el, [k, r]] of pick()) { const sc = scOf(el); row[k] = [Math.round(r.left * 2) / 2, Math.round((r.top + (sc ? sc.scrollTop : 0)) * 2) / 2, Math.round(r.height * 2) / 2, FADES.test(k) ? Math.round(Number(getComputedStyle(el).opacity) * 100) / 100 : 1]; }
      R.samples.push({ t: now, row });
      const a = doc.activeElement, sel = doc.getSelection();
      let caret = null; if (a && a.tagName === 'TEXTAREA') caret = [a.selectionStart, a.value.length];
      R.focus.push({ t: now, el: a ? a.tagName.toLowerCase() + '.' + String(a.className).split(' ')[0] + (a.closest?.('.ls-block[blockid]') ? '@' + a.closest('.ls-block[blockid]').getAttribute('blockid').slice(0, 8) : '') + (a.closest?.('#right-sidebar') ? ' (sidebar)' : '') + (a.closest?.('.lk-open') ? ' (in a row)' : '') : 'none', caret });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, PICK);
  const shots = [];
  const onFrame = f => { shots.push({ t: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); };
  if (frames) { cdp.on('Page.screencastFrame', onFrame); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 }); }
  const t0 = Date.now() / 1000; await sleep(120);
  const actAt = await page.evaluate(() => performance.now() - window.__mv.t0);
  let note = '';
  try { note = (await act()) || ''; } catch (e) { note = 'ACTION FAILED: ' + String(e.message).slice(0, 200); }
  await sleep(ms);
  if (frames) { await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', onFrame); }
  const got = await page.evaluate(() => {
    const R = window.__mv; R.on = false; R.mo.disconnect(); for (const ty of ['transitionstart', 'transitionrun', 'animationstart']) document.removeEventListener(ty, R.an, true);
    const flashes = R.adds.filter(a => !a.n.isConnected && R.rems.some(r => r.n === a.n && r.t - a.t < 200)).map(a => ({ t: Math.round(a.t), what: a.what }));
    const mut = { added: R.adds.length, removed: R.rems.length, firstAdds: R.adds.slice(0, 12).map(a => `${Math.round(a.t)} + ${a.what}`), firstRems: R.rems.slice(0, 12).map(a => `${Math.round(a.t)} - ${a.what}`) };
    for (const ty of ['pointerdown', 'keydown']) document.removeEventListener(ty, R.down, true);
    return { wall0: performance.timeOrigin + R.t0, samples: R.samples, focus: R.focus, still: Math.round(R.last - R.t0), flashes, mut, anims: R.anims, downs: (R.downs || []).map(d => ({ t: Math.round(d.t), type: d.type })) };
  });
  // movement per line: every frame-to-frame change of place or height
  const tracks = new Map(), S = got.samples;
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1].row, b = S[i].row;
    for (const k of Object.keys(b)) {
      if (!a[k]) { if (i > 1 && S[0].row[k] === undefined) { const m = tracks.get(k) || { k, came: Math.round(S[i].t) }; m.came ??= Math.round(S[i].t); tracks.set(k, m); } continue; }
      const dx = b[k][0] - a[k][0], dy = b[k][1] - a[k][1], dh = b[k][2] - a[k][2], dop = b[k][3] - a[k][3];
      if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1 || Math.abs(dh) >= 1 || Math.abs(dop) >= .05) {
        const m = tracks.get(k) || { k, steps: 0, dx: 0, dy: 0, dh: 0, maxStep: 0, first: Math.round(S[i].t), lastT: 0, op: [] };
        m.steps = (m.steps || 0) + 1; m.dx = (m.dx || 0) + dx; m.dy = (m.dy || 0) + dy; m.dh = (m.dh || 0) + dh; m.maxStep = Math.max(m.maxStep || 0, Math.abs(dy), Math.abs(dx)); m.first ??= Math.round(S[i].t); m.lastT = Math.round(S[i].t);
        if (Math.abs(dop) >= .05) (m.op ||= []).push(`${Math.round(S[i].t)}:${b[k][3]}`);
        tracks.set(k, m);
      }
    }
    for (const k of Object.keys(a)) if (!b[k]) { const m = tracks.get(k) || { k }; m.went ??= Math.round(S[i].t); tracks.set(k, m); }
  }
  const moved = [...tracks.values()].map(m => ({ ...m, kind: m.steps ? (m.steps <= 2 && m.maxStep >= 3 ? 'jump' : m.steps > 2 ? 'eased/several frames' : 'small') : (m.came != null ? 'appeared' : 'went') }));
  const focusSeq = got.focus.map(f => f.el + (f.caret ? ` caret ${f.caret[0]}/${f.caret[1]}` : '')).filter((f, i, all) => i === 0 || f !== all[i - 1]);
  const pressAt0 = (got.downs || []).find(d => d.t >= actAt - 1); const pressWall = got.wall0 + (pressAt0 ? pressAt0.t : actAt);
  const frameTimes = shots.map(f => Math.round(f.t * 1000 - pressWall));
  if (frames) shots.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${String(i).padStart(3, '0')}.jpg`), Buffer.from(f.data, 'base64')));
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ times: frameTimes, note }));
  const pressAt = (got.downs || []).find(d => d.t >= actAt - 1); const summary = { name, note, actAt: Math.round(actAt), pressAt: pressAt ? pressAt.t : null, downs: got.downs, frames: shots.length, still: got.still, sampleMs: S.length > 1 ? Math.round((S[S.length - 1].t - S[0].t) / (S.length - 1) * 10) / 10 : null, moved, flashes: got.flashes, mut: got.mut, anims: got.anims, focus: focusSeq };
  return summary;
};
// a short line for the record
exports.say = s => {
  const mv = s.moved.filter(m => m.steps).map(m => `${m.k.split('|').slice(0, 1)}:"${m.k.split('|')[2]}" ${m.dy ? 'dy ' + m.dy : ''}${m.dx ? ' dx ' + m.dx : ''}${m.dh ? ' dh ' + m.dh : ''}${m.op && m.op.length ? ' op ' + m.op.join(',') : ''} ${m.kind} (${m.steps} fr, ${m.first}-${m.lastT} ms, max ${m.maxStep}/fr)`);
  const cg = s.moved.filter(m => !m.steps).map(m => `${m.came != null ? 'came' : 'went'} ${m.k.split('|')[0]}:"${m.k.split('|')[2]}" at ${m.came ?? m.went}`);
  return [`## ${s.name}${s.note ? ' — ' + s.note : ''}`, `acted at ${s.actAt} ms; still at ${s.still} ms (last change to the page); ${s.frames} frames; rAF every ${s.sampleMs} ms`,
    `moved: ${mv.length ? '\n  - ' + mv.join('\n  - ') : 'nothing'}`, `came/went: ${cg.length ? '\n  - ' + cg.slice(0, 20).join('\n  - ') : 'nothing'}`,
    `flashes (in and out within 200 ms): ${s.flashes.length ? s.flashes.map(f => f.t + ' ' + f.what).join('; ') : 'none'}`,
    `put in / taken out: ${s.mut.added} / ${s.mut.removed}`, `transitions/animations: ${s.anims.length ? s.anims.slice(0, 12).map(a => `${a.t} ${a.type} ${a.prop} ${a.dur}${a.delay !== '0s' ? ' after ' + a.delay : ''} on ${a.el}`).join('; ') : 'none'}`,
    `keys: ${s.focus.join(' → ')}`].join('\n');
};
