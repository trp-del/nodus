// Summary of data/write-<place>.json: node write-an.js page row sidebar ...  -> data/write-summary.md
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', 'data');
const places = process.argv.slice(2);
const out = ['# Writing in a node and leaving it: summary', '', 'Per action (each done twice; "1/2" give both). moved = lines that changed place or height (scroll added back), with the largest change in points and whether in one or two frames (jump) or over more (eased). own: the node\'s own height before → while in → after. caret: where the caret landed (letter index) against the letter pressed. still: last change to the page after the action, in ms. fl: flashes (drawn and gone within 200 ms).', ''];
const fmtMoves = s => {
  if (!s) return '';
  const mv = s.moved.filter(m => m.steps && Math.max(Math.abs(m.dy || 0), Math.abs(m.dx || 0), Math.abs(m.dh || 0)) >= 1);
  if (!mv.length) return 'nothing';
  const big = mv.reduce((a, m) => Math.max(a, Math.abs(m.dy || 0), Math.abs(m.dx || 0)), 0);
  const jumps = mv.filter(m => m.kind === 'jump').length, eased = mv.filter(m => m.kind === 'eased/several frames').length;
  const grow = mv.filter(m => m.dh).map(m => `${m.k.split('|')[0]} h${m.dh > 0 ? '+' : ''}${m.dh}`).slice(0, 3).join(', ');
  const sideways = mv.filter(m => m.dx).map(m => `${m.k.split('|')[0]}:"${m.k.split('|')[2].slice(0, 14)}" x${m.dx > 0 ? '+' : ''}${m.dx}`).slice(0, 2).join(', ');
  const t = Math.min(...mv.map(m => m.first)) - s.actAt;
  return `${mv.length} lines, up to ${big} (${jumps} in one frame, ${eased} eased) from +${t} ms${grow ? '; grew: ' + grow : ''}${sideways ? '; sideways: ' + sideways : ''}`;
};
for (const p of places) {
  const f = path.join(D, `write-${p}.json`); if (!fs.existsSync(f)) continue;
  const rs = JSON.parse(fs.readFileSync(f, 'utf8'));
  out.push(`## ${p}`, '', '| kind | action | n | moved on the action | moved on leaving (Escape) | own height | caret | still | fl | look while in |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rs) {
    const caret = r.during && r.during.caret != null && r.act === 'click-mid' ? `${r.during.caret} (pressed ${r.press.mid?.index})` : r.during && r.during.caret != null && /click-(start|end)/.test(r.act) ? `${r.during.caret} of ${(r.during.raw || '').length}` : '';
    const lookIn = r.during ? [r.during.raw != null && /#|::/.test(r.during.raw) ? 'raw: ' + r.during.raw.slice(0, 40) : '', r.before && r.during && r.before.tags !== r.during.tags ? `tags ${r.before.tags || '-'}→${r.during.tags || '-'}` : '', r.before && r.during && r.before.count !== r.during.count ? `count ${r.before.count || '-'}→${r.during.count || '-'}` : '', r.before && r.during && r.before.props !== r.during.props ? `props ${r.before.props || '-'}→${r.during.props || '-'}` : '', r.before && r.during && r.before.note !== r.during.note ? `note ${r.before.note || '-'}→${r.during.note || '-'}` : '', r.before && r.during && r.during.wordsLeft != null && Math.abs(r.before.wordsLeft - r.during.wordsLeft) >= 1 ? `words x ${r.before.wordsLeft}→${r.during.wordsLeft}` : '', r.before && r.during && r.during.wordsTop != null && Math.abs(r.before.wordsTop - r.during.wordsTop) >= 1 ? `words y ${r.before.wordsTop}→${r.during.wordsTop}` : ''].filter(Boolean).join('; ') : '';
    out.push(`| ${r.kind} | ${r.act} | ${r.n} | ${fmtMoves(r.enter)} | ${fmtMoves(r.out)} | ${r.before?.h}→${r.during?.h}→${r.after?.h} | ${caret} | ${r.enter.still} | ${r.enter.flashes.length}${r.out ? '/' + r.out.flashes.length : ''} | ${lookIn} |`);
  }
  out.push('');
}
fs.writeFileSync(path.join(D, 'write-summary.md'), out.join('\n')); console.log('ok', places.join(' '));
