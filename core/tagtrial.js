/* What Auto-fill asks Nemotron 3.5 Bolt E4B (ground/nemotron.js), and how its answer is held to what may be said. Nemotron is the
   only way Auto-fill suggests since 0.112.0 (the owner, 19 December 2026: "the old system of auto suggesstion should be totally
   removed"). Each question is cut in two where the bullet's words begin, so that the first part can be read once and kept. Asked
   as in the trial of 19 December 2026 (references/decided.md). No Logseq here.

   A bullet's tag:
   prepare(lessons, { least, big, most })   lessons: [{ text, tags: [tag id] }], newest first (ground/read.js tagLessons)
       -> { notes: [{ text, tag, truth: Set, small }], tags: [tag id] }: tags with `least` (2) bullets or more, each bullet under
       the one of its tags most bullets have (`small` where that tag has fewer than `big` (5)), the newest `most` bullets at most
   examples(learn, tags, per) -> Map tag -> up to `per` texts, the newest of the bullets, each short
   head(names, shown) -> the part of the question that stays the same for every bullet; tail(text) -> the bullet's own part.
       names: [tag name], shown: [[texts]] in that order
   choices(names) -> what the model may answer, one for each tag, then NONE; reply(said, names) -> the tag's index, or -1 for none
   A tagged bullet's properties (the owner, 19 December 2026: "I want it for properties too"):
   valueLessons(notes) -> Map 'tag|prop' -> { tag, prop, kind, lines: [{ words, name }], values: [{ key, name }] }: from the tagged
       bullets as ground/read.js around gives them, for each tag and property of a page, a choice or text, what it was set to: the
       values held most often (VALUES at most; a text only where held twice or more), and for the examples the newest bullet of each
       of them, then the newest others (LINES in all). For a number or a date no values (it is chosen among those written in the
       bullet), the newest bullets as examples, a day shown as 2026-12-04 (iso). Only where two bullets or more hold a value.
   valueHead(tag, prop, lines) -> the kept part of the question; valueTail(text) -> the bullet's own part;
   valueChoices(names) -> one for each value, then NONE; reply(said, names, valueChoices) -> the value's index, or -1 */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;

const LEAST = 2, BIG = 5, MOST = 200, PER = 3, LONGEST = 140, NONE = 'None';
function prepare(lessons, { least = LEAST, big = BIG, most = MOST } = {}) {
  const count = new Map();
  for (const n of lessons) for (const t of new Set(n.tags || [])) count.set(t, (count.get(t) || 0) + 1);
  const kept = t => (count.get(t) || 0) >= least, notes = [];
  for (const n of lessons) {
    const own = [...new Set(n.tags || [])].filter(kept).sort((x, y) => count.get(y) - count.get(x));
    if (own.length && String(n.text || '').trim()) notes.push({ text: String(n.text).trim(), tag: own[0], truth: new Set(own), small: count.get(own[0]) < big });
  }
  const newest = notes.slice(0, most), tags = [...new Set(newest.map(n => n.tag))];
  return { notes: newest, tags: tags.length >= 2 ? tags : [] };
}
// One line each, cut at a word near LONGEST letters, so a long bullet does not crowd the question.
const short = text => { const t = String(text).replace(/\s+/g, ' ').trim(); if (t.length <= LONGEST) return t; const cut = t.slice(0, LONGEST); return cut.slice(0, Math.max(cut.lastIndexOf(' '), 80)) + '…'; };
function examples(learn, tags, per = PER) {
  const out = new Map(tags.map(t => [t, []]));
  for (const n of learn) { const list = out.get(n.tag); if (list && list.length < per && !list.includes(short(n.text))) list.push(short(n.text)); }
  return out;
}
// Asked as in the trial of 19 December 2026 (references/decided.md), where its answer was held to the tags as here; cut in two
// where the bullet's words begin, so that the first part can be read once and kept.
function head(names, shown) {
  const lines = names.map((name, i) => `- ${name}: ${shown[i].join('; ')}`).join('\n');
  return `Here are tags from someone's notes, each with a few of their notes:\n${lines}\n\nWhich one tag fits this new note? If none fits, answer ${NONE}.\nNote:`;
}
const tail = text => ` ${short(text)}\nAnswer with the tag only. Reply as JSON {"tag": ...}.`;
const choices = names => [...names, NONE].map(name => `{"tag": ${JSON.stringify(String(name))}}`);
function reply(said, names, ways = choices) {
  const at = ways(names).indexOf(String(said || '').trim());
  return at < 0 || at === names.length ? -1 : at;
}
const VALUES = 30, LINES = 10, ASKED = new Set(['node', 'choice', 'text', 'number', 'date']), READ = new Set(['number', 'date']);
// a day as Nemotron is shown it: 20261204 -> 2026-12-04
const iso = key => String(key).replace(/^d(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
function valueLessons(notes) {
  const out = new Map();
  for (const n of notes) for (const prop of n.given || []) {
    const kind = n.kinds?.[prop], held = n.held?.[prop] || [], tag = n.under?.[prop];
    if (!ASKED.has(kind) || !held.length || tag == null || !String(n.words || '').trim()) continue;
    const at = `${tag}|${prop}`, one = out.get(at) || out.set(at, { tag, prop, kind, notes: [], count: new Map(), name: new Map() }).get(at);
    one.notes.push({ words: short(n.words), held, at: n.at || 0 });
    for (const v of held) { one.count.set(v.key, (one.count.get(v.key) || 0) + 1); if (!one.name.has(v.key)) one.name.set(v.key, kind === 'date' ? iso(v.key) : String(v.name)); }
  }
  for (const [at, one] of [...out]) {
    one.notes.sort((a, b) => b.at - a.at);
    // a number or a day is chosen among those written in the bullet: no list of values, the newest bullets as examples
    if (READ.has(one.kind)) {
      if (one.notes.length < 2) out.delete(at);
      else out.set(at, { tag: one.tag, prop: one.prop, kind: one.kind, lines: one.notes.slice(0, LINES).map(n => ({ words: n.words, name: one.name.get(n.held[0].key) })), values: [] });
      continue;
    }
    const keys = [...one.count.keys()].filter(k => one.kind !== 'text' || one.count.get(k) >= 2).sort((a, b) => one.count.get(b) - one.count.get(a) || one.notes.findIndex(n => n.held.some(v => v.key === a)) - one.notes.findIndex(n => n.held.some(v => v.key === b))).slice(0, VALUES);
    const names = new Set(), values = [];
    for (const k of keys) { const name = one.name.get(k).trim(); if (name && !names.has(name.toLowerCase())) { names.add(name.toLowerCase()); values.push({ key: k, name }); } }
    const lines = [], used = new Set();
    for (const v of values) { const n = one.notes.find(n => n.held.some(h => h.key === v.key)); if (n && lines.length < LINES) { lines.push({ words: n.words, name: v.name }); used.add(n); } }
    for (const n of one.notes) { if (lines.length >= LINES) break; const h = n.held.find(h => values.some(v => v.key === h.key)); if (!used.has(n) && h) { lines.push({ words: n.words, name: values.find(v => v.key === h.key).name }); used.add(n); } }
    if (one.notes.length < 2 || !values.length) out.delete(at);
    else out.set(at, { tag: one.tag, prop: one.prop, kind: one.kind, lines, values });
  }
  return out;
}
const valueHead = (tag, prop, lines) => `Here are notes tagged ${tag}, each with its ${prop}:\n${lines.map(l => `- ${l.words} -> ${l.name}`).join('\n')}\n\nWhich ${prop} does this new note say or clearly mean? If it does not say, answer ${NONE}.\nNote:`;
const valueTail = text => ` ${short(text)}\nAnswer with the value only. Reply as JSON {"value": ...}.`;
const valueChoices = names => [...names, NONE].map(name => `{"value": ${JSON.stringify(String(name))}}`);
const api = { prepare, examples, head, tail, choices, reply, short, iso, valueLessons, valueHead, valueTail, valueChoices, LEAST, BIG, MOST, PER, NONE };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).tagTrial = api;
})(typeof window !== 'undefined' ? window : globalThis);
