/* What a bullet's words say of a number, a day or a name: the readers Auto-fill uses to find the amounts and days written in a
   bullet, among which Nemotron chooses (write/formalise.js nemoValues), and tools/replay.js. The old way that chose among these
   and what stands around a bullet by itself (learn, offers) was taken out in 0.112.0 (the owner, 19 December 2026: "the old
   system of auto suggesstion should be totally removed"). No Logseq here.

   A note (ground/read.js around): { words, day (its journal day, or 0), made (the day it was made), ... }. A key is "#id" for a
   page, "d20261204" for a day, "number:45.1" for a number.
     reads(note, kind, names)  what the words alone say: days, amounts, or names (one letter off at most), the likeliest first
     clean(text), tokens(text)  the words as compared: lower case, quotes and edges taken off, "$1,200.50" as "1200.5" */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const X = node ? require('./extract.js') : root.PluginDoor.extract;

const number = w => /^\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(w) ? String(Number(w.replace(/[$,]/g, ''))) : w;
const tokens = text => String(text ?? '').toLowerCase().replace(/[“”"'’`]/g, '').split(/\s+/).map(w => number(w.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, ''))).filter(Boolean);
const clean = text => tokens(text).join(' ');
const uniq = list => [...new Set(list)];
// Whether the words (as tokens) hold the name: as it is, or (five letters or more) one slip away, split or run together.
function says(t, name) {
  const n = tokens(name), whole = n.join('');
  if (!whole) return false;
  if (` ${t.join(' ')} `.includes(` ${n.join(' ')} `)) return true;
  if (whole.length < 5 || /^[\d.]+$/.test(whole)) return false;
  for (let i = 0; i < t.length; i++) for (let k = Math.max(1, n.length - 1); k <= n.length + 1 && i + k <= t.length; k++) if (X.slips(t.slice(i, i + k).join(''), whole) < 2) return true;
  return false;
}
// Amounts: one with its $ before a bare number, and none that is part of a day or a time. Names: the longest first.
function reads(n, kind, names) {
  if (kind === 'date') return uniq(X.dates(n.words, n.day || n.made).map(d => `d${d.value}`));
  if (kind === 'number') {
    let rest = String(n.words); const out = X.money(rest).map(m => `number:${clean(m.value)}`);
    for (const d of X.dates(rest, n.day || n.made).sort((a, b) => b.at - a.at)) rest = rest.slice(0, d.at) + ' ' + rest.slice(d.end);
    for (const w of rest.split(/\s+/)) { const bare = w.replace(/^[($]+|[.,;:!?)]+$/g, ''); if (/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(bare)) out.push(`number:${clean(bare)}`); }
    return uniq(out);
  }
  const t = tokens(n.words);
  return t.length ? uniq(names.filter(one => says(t, one.name)).sort((a, b) => b.name.length - a.name.length).map(one => one.key)) : [];
}
const api = { reads, clean, tokens };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).around = api;
})(typeof window !== 'undefined' ? window : globalThis);
