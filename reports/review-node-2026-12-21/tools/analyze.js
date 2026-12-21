// Tables from data/rest-<label>.json: node analyze.js <label>  ->  data/tables-<label>.md
// 1. Looks: for each kind of part, every distinct look (face, size, weight, ink, contrast) and the places that use it.
// 2. Lines and gaps: for each place, measures relative to the node's own words (so scrolling and indents cancel out).
const fs = require('fs'), path = require('path');
const label = process.argv[2] || 'light-1280';
const D = path.join(__dirname, '..', 'data'), data = JSON.parse(fs.readFileSync(path.join(D, `rest-${label}.json`), 'utf8'));
const lines = [`# Tables, ${label}`, '', 'All numbers in page points (CSS px), read from the page. Base line = text box top + font ascent.', ''];
const places = Object.keys(data).filter(k => Array.isArray(data[k]) && data[k][0]?.parts);
const r1 = v => v == null || Number.isNaN(v) ? '' : Math.round(v * 10) / 10;
// 1. looks
const looks = {};
for (const pl of places) for (const n of data[pl]) for (const p of n.parts) {
  const part = p.part === 'propName' || p.part === 'propValue' ? `${p.part} (${p.way})` : p.part;
  const look = p.font ? `${p.font} ${p.size}px ${p.weight}${p.style === 'italic' ? ' italic' : ''} | ink ${p.ink || p.color} | contrast ${p.contrast}${p.deco ? ' | ' + p.deco.split(' ')[0] : ''}` : `ink ${p.ink} | contrast ${p.contrast} | ${p.w}x${p.h}`;
  ((looks[part] ||= {})[look] ||= new Set()).add(pl.replace(/^page-top: .*/, 'page-top'));
}
lines.push('## 1. How each kind of part looks, and where', '');
for (const [part, byLook] of Object.entries(looks).sort()) {
  lines.push(`### ${part}`, '', '| look | places |', '|---|---|');
  for (const [look, set] of Object.entries(byLook)) lines.push(`| ${look} | ${[...set].join('; ')} |`);
  lines.push('');
}
// 2. lines and gaps, per node
lines.push('## 2. Lines and gaps, per node (relative to the node\'s own words)', '',
  'dot→words: words\' first letter minus the dot\'s centre. dot−x: dot\'s middle minus the middle of the words\' small letters (0 = level). tag−words base: tag\'s base line minus the words\'. count−tag x-mid: the count\'s small-letter middle minus the tag\'s. count gap: count\'s left minus the last tag\'s right. prop name−words: first property name\'s left minus the words\' left. words→props: first property line\'s top minus the words\' box bottom. name→value: first value\'s left minus its name\'s right. name−value base: value base minus name base. status gap: words\' left minus the status circle\'s right. note: note\'s left minus words\' left / note top minus words bottom. h: the node\'s height.', '',
  '| place | node | dot→words | dot−x | tag−words base | count−tag x-mid | count gap | prop name−words | words→props | name→value | name−value base | status gap | note | h |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const rows = [];
for (const pl of places) for (const n of data[pl]) {
  const g = name => n.parts.filter(p => p.part === name);
  const [dot] = g('dot'), [w] = g('words'), tags = g('tag'), [cnt] = g('count'), names = g('propName'), vals = g('propValue'), [st] = g('status'), [note] = g('note');
  if (!w) continue;
  const lastTag = tags.sort((a, b) => a.left - b.left)[tags.length - 1];
  const firstName = names.sort((a, b) => a.top - b.top || a.left - b.left)[0], firstVal = firstName && vals.find(v => v.prop === firstName.prop);
  const row = {
    pl, key: n.key + (n.inOpen ? ' (opened)' : ''),
    dw: dot && r1(w.inkLeft - dot.cx), dx: dot && w.xMid && r1(dot.mid - w.xMid),
    tb: tags.length ? tags.map(t => r1(t.base - w.base)).join(',') : '', cx: cnt && tags.length && r1(cnt.xMid - lastTag.xMid),
    cg: cnt && lastTag && r1(cnt.left - lastTag.right), pn: firstName && r1(firstName.inkLeft - w.inkLeft), wp: firstName && r1(firstName.top - w.bottom),
    nv: firstName && firstVal && r1((firstVal.inkLeft ?? firstVal.left) - firstName.right), nvb: firstName && firstVal && firstVal.base && r1(firstVal.base - firstName.base),
    sg: st && r1(w.inkLeft - st.right), note: note ? `${r1(note.inkLeft - w.inkLeft)} / ${r1(note.top - w.bottom)}` : '', h: n.boxH,
  };
  rows.push(row);
  lines.push(`| ${pl} | ${row.key} | ${row.dw ?? ''} | ${row.dx ?? ''} | ${row.tb} | ${row.cx ?? ''} | ${row.cg ?? ''} | ${row.pn ?? ''} | ${row.wp ?? ''} | ${row.nv ?? ''} | ${row.nvb ?? ''} | ${row.sg ?? ''} | ${row.note} | ${row.h ?? ''} |`);
}
// 3. node to node: the step from one node's dot to the next, in each place (top-level nodes, in screen order)
lines.push('', '## 3. Step from one node to the next (dot top to dot top), and the gap (next box top minus this box bottom)', '', '| place | steps | gaps |', '|---|---|---|');
for (const pl of places) {
  const ns = data[pl].map(n => ({ n, dot: n.parts.find(p => p.part === 'dot'), w: n.parts.find(p => p.part === 'words') })).filter(x => x.dot && x.w && !x.n.inOpen);
  const sorted = ns.sort((a, b) => a.dot.top - b.dot.top);
  const steps = [], gaps = [];
  for (let i = 1; i < sorted.length; i++) if (Math.abs(sorted[i].dot.left - sorted[i - 1].dot.left) < 2) { steps.push(r1(sorted[i].dot.top - sorted[i - 1].dot.top)); }
  lines.push(`| ${pl} | ${steps.join(' ')} | |`);
}
fs.writeFileSync(path.join(D, `tables-${label}.md`), lines.join('\n'));
fs.writeFileSync(path.join(D, `rel-${label}.json`), JSON.stringify(rows, null, 1));
console.log('wrote', `tables-${label}.md`, rows.length, 'rows');
