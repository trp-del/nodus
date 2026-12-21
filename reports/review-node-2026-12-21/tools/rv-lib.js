// In-page measuring code for the node review (put into Logseq's page by page.evaluate). Nothing here changes the page.
// window.__rv.node(el)   every part of one node (a Logseq bullet, a page's top, or a row of the plugin's), measured
// window.__rv.box(el)    one element: box (page points, the scroll of its scroller added back), base line, type, colour, contrast
// Base line: a Range around the element's first letters gives the text box; its top plus the font's ascent (canvas
// measureText fontBoundingBoxAscent for the computed font) is the base line. The Range's height is checked against
// ascent + descent (asc+desc in the result) so a wrong font shows up.
(() => {
  const W = window, doc = document;
  const ctx = doc.createElement('canvas').getContext('2d');
  const parseColor = s => {
    if (!s) return null; s = String(s).trim();
    let m = s.match(/^rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; }
    m = s.match(/^color\(srgb ([^)]+)\)/);
    if (m) { const parts = m[1].split('/'); const p = parts[0].trim().split(/\s+/).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: parts[1] ? Number(parts[1]) : 1 }; }
    m = s.match(/^oklch|^lab|^oklab|^hsl/);
    if (m) { ctx.fillStyle = '#000'; ctx.fillStyle = s; return parseColor(ctx.fillStyle.startsWith('#') ? hex(ctx.fillStyle) : ctx.fillStyle); }
    return null;
  };
  const hex = h => `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`;
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // the ground behind an element: every background from the page up to it, laid one over the other
  const ground = el => {
    const chain = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) chain.push(e);
    let c = { r: 255, g: 255, b: 255, a: 1 };
    const rootBg = parseColor(getComputedStyle(doc.documentElement).backgroundColor); if (rootBg && rootBg.a) c = over(rootBg, c);
    for (const e of chain.reverse()) { const bg = parseColor(getComputedStyle(e).backgroundColor); if (bg && bg.a > 0) c = over(bg, c); }
    return c;
  };
  const opacity = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const scroller = el => { for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight) return e; } return doc.scrollingElement; };
  const firstText = el => { const w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() && n.parentElement.getClientRects().length ? 1 : 3 }); return w.nextNode(); };
  const r1 = v => Math.round(v * 10) / 10;
  const box = (el, name) => {
    if (!el || !el.getClientRects().length) return null;
    const r = el.getBoundingClientRect(), sc = scroller(el), dy = sc ? sc.scrollTop : 0;
    const t = firstText(el), out = { part: name, text: (el.textContent || '').trim().slice(0, 40), left: r1(r.left), top: r1(r.top + dy), right: r1(r.right), bottom: r1(r.bottom + dy), w: r1(r.width), h: r1(r.height), mid: r1(r.top + dy + r.height / 2) };
    const holder = t ? t.parentElement : el, s = getComputedStyle(holder);
    Object.assign(out, { font: s.fontFamily.split(',')[0].replace(/"/g, ''), size: parseFloat(s.fontSize), weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, style: s.fontStyle, color: s.color, deco: s.textDecorationLine === 'none' ? '' : s.textDecorationLine + ' ' + s.textDecorationColor });
    const es = getComputedStyle(el);
    Object.assign(out, { pad: es.padding, margin: es.margin, radius: es.borderRadius, border: es.borderTopWidth !== '0px' || es.borderBottomWidth !== '0px' || es.borderLeftWidth !== '0px' ? `${es.borderTopWidth} ${es.borderTopStyle} ${es.borderTopColor}` : '', bg: es.backgroundColor });
    if (t) {
      const rg = doc.createRange(); rg.setStart(t, t.textContent.search(/\S/)); rg.setEnd(t, Math.min(t.textContent.length, t.textContent.search(/\S/) + 1));
      const tr = rg.getClientRects()[0];
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = ctx.measureText('Hxg');
      if (tr) { out.inkLeft = r1(tr.left); out.textTop = r1(tr.top + dy); out.base = r1(tr.top + dy + m.fontBoundingBoxAscent); out.xMid = r1(tr.top + dy + m.fontBoundingBoxAscent - measureX(ctx) / 2); out.rangeH = r1(tr.height); out.ascDesc = r1(m.fontBoundingBoxAscent + m.fontBoundingBoxDescent); }
      const fg = parseColor(s.color), op = opacity(holder), gr = ground(holder);
      if (fg) { const shown = over({ ...fg, a: fg.a * op }, gr); out.opacity = r1(op * 100) / 100; out.alpha = r1(fg.a * 100) / 100; out.ink = `rgb(${Math.round(shown.r)},${Math.round(shown.g)},${Math.round(shown.b)})`; out.groundRgb = `rgb(${Math.round(gr.r)},${Math.round(gr.g)},${Math.round(gr.b)})`; out.contrast = r1(ratio(shown, gr)); }
    } else {
      // a drawing (dot, arrow, circle): its colour is what it is filled or stroked with
      const svg = el.matches('svg') ? el : el.querySelector('svg'), paintEl = svg ? (svg.querySelector('path,circle,rect') || svg) : el, ps = getComputedStyle(paintEl);
      const paint = [es.backgroundColor, ps.fill, ps.stroke, ps.color].map(parseColor).find(c => c && c.a > 0);
      const op = opacity(el), gr = ground(el.parentElement || el);
      // a mark drawn by ::before (the plugin's dot in its rows): its own size and paint, centred in the element (flex centre)
      const pb = getComputedStyle(el, '::before'), pbg = parseColor(pb.backgroundColor);
      let mark = paint, mop = op;
      if (!svg && pb.content !== 'none' && pbg && pbg.a > 0 && !(parseColor(es.backgroundColor)?.a > 0)) {
        const pw = parseFloat(pb.width), ph = parseFloat(pb.height), cx = r.left + r.width / 2, cy = r.top + dy + r.height / 2;
        Object.assign(out, { left: r1(cx - pw / 2), right: r1(cx + pw / 2), top: r1(cy - ph / 2), bottom: r1(cy + ph / 2), w: pw, h: ph, mid: r1(cy), drawnBy: '::before' });
        mark = pbg; mop = op * Number(pb.opacity);
      }
      out.cx = r1((out.left + out.right) / 2);
      if (mark) { const shown = over({ ...mark, a: mark.a * mop }, gr); out.opacity = r1(mop * 100) / 100; out.ink = `rgb(${Math.round(shown.r)},${Math.round(shown.g)},${Math.round(shown.b)})`; out.contrast = r1(ratio(shown, gr)); out.groundRgb = `rgb(${Math.round(gr.r)},${Math.round(gr.g)},${Math.round(gr.b)})`; }
    }
    return out;
  };
  const measureX = c => c.measureText('x').actualBoundingBoxAscent;
  const q = (root, css) => { try { return [...root.querySelectorAll(css)].filter(e => e.getClientRects().length && !e.closest('.lk-rv-skip')); } catch { return []; } };
  // the parts of a node, whichever kind it is. own: parts that belong to this node only, not to its children
  const node = (el, opts = {}) => {
    const out = { kind: '', parts: [] };
    const add = (name, e) => { const b = box(e, name); if (b) out.parts.push(b); };
    if (el.matches('.ls-block')) {
      out.kind = el.closest('.ls-page-title') && el.querySelector(':scope > .is-page-title-row') ? 'page-top' : 'bullet';
      const main = el.querySelector(':scope > .block-main-container');
      const mine = css => q(main, css).filter(e => !e.closest('.property-value-container, .ls-block-properties, .positioned-properties.block-below') || /block-below|ls-block-properties/.test(css));
      mine('.bullet-container .bullet, .bullet-container').slice(0, 1).forEach(e => add('dot', e.querySelector('.bullet') || e));
      mine('a.block-control svg, a.block-control').slice(0, 1).forEach(e => add('arrow', e));
      mine('.block-left .ls-icon-color-wrap svg').slice(0, 1).forEach(e => add('status', e));
      mine('.block-title-wrap').slice(0, 1).forEach(e => add('words', e));
      q(main, '.block-tags a.tag').forEach(e => add('tag', e));
      q(main, '.block-tags a.hash-symbol').forEach(e => add('hash', e));
      q(main, '.lk-empty-count').forEach(e => add('count', e));
      q(main, '.lk-place .lk-path a, .lk-place').slice(0, 4).forEach(e => add(e.matches('.lk-place') ? 'path' : 'pathTag', e));
      q(el, ':scope > .block-main-container .lk-note-line, :scope > .lk-note-line, .lk-note-line').filter(n => n.closest('.ls-block') === el).forEach(e => add('note', e));
      q(main, '.lk-held-note, .lk-end').forEach(e => add('summary', e));
      // properties along a line (Logseq's row under the words) and in the panel (the plugin lays it along a line or as rows)
      const props = [...q(main, '.positioned-properties.block-below .bottom-property-pill'), ...q(el, ':scope > .ls-block-content-indent .property-pair, :scope > .block-main-container .ls-block-properties .property-pair'), ...q(el, '.ls-page-properties .property-pair')].filter(p => p.closest('.ls-block') === el || p.closest('.ls-block')?.parentElement?.closest('.ls-block') === el || el.matches('.ls-page-title .ls-block'));
      const seen = new Set();
      props.forEach(p => {
        if (seen.has(p)) return; seen.add(p);
        const k = p.querySelector('a.property-k'), v = p.querySelector('.property-value-inner, .property-value-container');
        if (!k || !k.getClientRects().length) return;
        const kb = box(k, 'propName'), vb = box(v, 'propValue'); const colon = [...p.querySelectorAll('.select-none')].find(c => c.textContent.trim() === ':');
        const pseudo = getComputedStyle(k, '::after').content;
        kb.prop = k.textContent.trim(); kb.way = p.matches('.bottom-property-pill') ? 'line' : p.closest('.ls-page-properties') ? 'pageTop' : 'panel'; kb.colon = colon ? 'element' : (pseudo && pseudo !== 'none' && pseudo !== 'normal' ? 'after:' + pseudo : 'none');
        out.parts.push(kb); if (vb) { vb.prop = kb.prop; vb.way = kb.way; out.parts.push(vb); }
      });
      q(el, '.ls-new-property button').filter(b => b.closest('.ls-block') === el).forEach(e => add('addProperty', e));
      const kids = el.querySelector(':scope > .block-children-container'); if (kids) { add('children', kids); const first = kids.querySelector('.ls-block'); if (first) add('firstChild', first.querySelector('.block-title-wrap')); const line = kids.querySelector(':scope > .block-children-left-border'); if (line) add('childLine', line); }
      out.boxH = Math.round(el.getBoundingClientRect().height);
    } else if (el.matches('.lk-row, .lk-time-row')) {
      out.kind = 'row';
      const own = css => q(el, css).filter(e => e.closest('.lk-row, .lk-time-row') === el && !e.closest('.lk-open, .lk-editor'));
      own('.lk-bul').forEach(e => add('dot', e));
      own(':scope > .lk-fold, :scope > button.lk-fold').forEach(e => add('arrow', e.querySelector('svg') || e));
      own('.lk-status .lk-status-icon svg, .lk-status svg, .lk-tick').slice(0, 1).forEach(e => add('status', e));
      own('.lk-words').slice(0, 1).forEach(e => add('words', e));
      own('.lk-tag').forEach(e => add('tag', e));
      own('.lk-empty-count, .lk-n').forEach(e => add('count', e));
      own('.lk-tell').forEach(e => add('tell', e));
      own('.lk-viaw').forEach(e => add('via', e));
      own('.lk-day').forEach(e => add('day', e));
      own('.lk-held-note, .lk-end').forEach(e => add('summary', e));
      out.boxH = Math.round(el.getBoundingClientRect().height);
    } else { add('self', el); }
    return out;
  };
  W.__rv = { box, node, q, parseColor, ratio, ground, opacity };
})();
