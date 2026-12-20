/* Nemotron's review of the tag tree, pass 1 (the owner, 19 December 2026: "design nemotron to be more focused, so you have it
   look at ontology, then … properties of tags, then the name of properties and what they are connected to", then, after the
   ways of asking were tried, "I would prefer to test myself day to day"). Ontology's To tidy asks it on command
   (tend/ontology.js) and lists what it finds with the presses it already has: Move… and Merge…, and Not this. No Logseq here.
   Asked as the trial of 19 December 2026 found best, on two made-up trees of 17 tags with six mistakes planted in each (12 in
   all; references/decided.md): caught 11, 7 false alarms among 34 tags in the right place, where a yes or no for each tag caught
   9 with 15 false alarms. Worked examples, a definition first, or a sentence of reasons first did no better.
     broad(tags)            the tags a tag may be filed under: those at the top and those with tags under them
     place(tags, id, notes) -> { text, names, ids }: which broad tag the tag should be filed under, or None. The tag and a few
                            of its bullets first, as tried (asked the other way round, the list first, it said None to nearly
                            all). notes: Map tag id -> [a few short bullets]
     twin(tags, id)         -> { text, names, ids }: whether the tag is another name for one of the others, by their names only
                            (its notes made it worse), never its own tags above or below (asked with them, it called a tag the
                            same as the one it stands under)
     choices(names)         what it may answer: { "answer": name }, one for each, None last
     REPLY                  the last words of every question
     findings(tags, placed, twins)   placed: [[tag id, said id or null]], twins: [[tag id, said id or null]] ->
                            { moves: [{ tag, to }]: filed under a tag it does not stand under now (None says nothing: a tag is
                            not moved to the top here), twins: [[a, b]]: once each pair }
   Pass 2, the properties (the owner, the same day: "I also need it for properties too"), asked as the trial of that day found
   best on the same two made-up notes, with properties planted on the wrong tag, two names for one, and pages that should have
   another tag (references/decided.md):
     fit(tags, id, props, given, notes)   -> { text, names, ids } | null: which of the properties the tag gives does not belong on
                            its bullets, or None; null where it gives fewer than two
     propTwin(props, ident, tags) -> { text, names, ids }: whether the property is another name for one of the others, with what each
                            holds
     range(tags, props, ident, on, notes) -> { text, names, ids } | null: which tag the pages a property holds should have; null
                            for a property that holds anything, or no pages. on: the ids of the tags that give it
     propFindings(props, fits, twins, ranges, on)   fits: [[tag id, ident or null]], twins: [[ident, ident or null]], ranges:
                            [[ident, tag id or null]], on: Map ident -> [the tags that give it] -> { offs: [{ tag, ident }], twins:
                            [[a, b]] (of one kind, once each), ranges: [{ ident, to }] (a tag it does not hold now, nor one that
                            gives it: asked, it named the tag of the bullets the property is on for 4 of 9 that were right) }
     say(tags, notes, id), propSay(tags, prop), line: { ups, kids, aboveOf, belowOf }   a tag and a property as a question
                            names them, and a tag's line up and down the tree, for core/stagedreview.js
   props: Map ident -> { ident, title, type, range: [tag id], hidden }; given: Map tag id -> [ident] (ground/read.js schema).
   tags: Map id -> { id, title, parents: [id] } (ground/read.js tags). */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const NONE = 'None', REPLY = '\nReply as JSON {"answer": ...}.';
const ups = (tags, id) => (tags.get(id)?.parents || []).filter(p => tags.has(p) && p !== id);
const kids = (tags, id) => [...tags.values()].filter(t => ups(tags, t.id).includes(id)).map(t => t.id);
function lineOf(tags, id, step) { const out = new Set(), todo = step(tags, id); while (todo.length) { const at = todo.pop(); if (out.has(at) || at === id) continue; out.add(at); todo.push(...step(tags, at)); } return out; }
const aboveOf = (tags, id) => lineOf(tags, id, ups), belowOf = (tags, id) => lineOf(tags, id, kids);
const broad = tags => [...tags.values()].filter(t => !ups(tags, t.id).length || kids(tags, t.id).length).map(t => t.id);
// one of each name: two tags of one name would be one answer
function named(tags, list) { const seen = new Set(), ids = []; for (const id of list) { const title = String(tags.get(id)?.title || '').trim(), k = title.toLowerCase(); if (title && !seen.has(k)) { seen.add(k); ids.push(id); } } return ids; }
const say = (tags, notes, id) => { const said = (notes?.get(id) || []).filter(Boolean); return `"${tags.get(id).title}"${said.length ? ` (${said.join('; ')})` : ''}`; };
function place(tags, id, notes) {
  const below = belowOf(tags, id), up = ups(tags, id)[0], ids = named(tags, broad(tags).filter(o => o !== id && !below.has(o)));
  const text = `Someone files their note tags in a tree, a few broad tags at the top. The tag ${say(tags, notes, id)} is ${up != null ? `filed under "${tags.get(up).title}" now` : 'at the top now'}.\nThe broad tags:\n${ids.map(o => `- ${say(tags, notes, o)}`).join('\n')}\n\nWhich broad tag should "${tags.get(id).title}" be filed under? If it is itself a broad category, answer ${NONE}.`;
  return { text, names: [...ids.map(o => tags.get(o).title), NONE], ids: [...ids, null] };
}
function twin(tags, id) {
  const above = aboveOf(tags, id), below = belowOf(tags, id), ids = named(tags, [...tags.keys()].filter(o => o !== id && !above.has(o) && !below.has(o)));
  const title = tags.get(id).title;
  const text = `Someone's note tags:\n${ids.map(o => `- "${tags.get(o).title}"`).join('\n')}\n\nAnd this one: "${title}"\n\nIs "${title}" just another name for one of the tags above, the same kind of note? Answer with that tag, or ${NONE} if it is different from all of them.`;
  return { text, names: [...ids.map(o => tags.get(o).title), NONE], ids: [...ids, null] };
}
const choices = names => names.map(name => `{"answer": ${JSON.stringify(String(name))}}`);
function findings(tags, placed = [], twins = []) {
  const moves = [], pairs = [], seen = new Set();
  for (const [id, to] of placed) if (to != null && tags.has(id) && tags.has(to) && to !== id && !ups(tags, id).includes(to) && !belowOf(tags, id).has(to)) moves.push({ tag: id, to });
  for (const [a, b] of twins) {
    if (b == null || a === b || !tags.has(a) || !tags.has(b) || aboveOf(tags, a).has(b) || belowOf(tags, a).has(b)) continue;
    const k = a < b ? `${a} ${b}` : `${b} ${a}`; if (!seen.has(k)) { seen.add(k); pairs.push(a < b ? [a, b] : [b, a]); }
  }
  return { moves, twins: pairs };
}
// what a property holds, in words
const KIND = { node: 'a page', date: 'a date', datetime: 'a date', number: 'a number', checkbox: 'yes or no', url: 'a link' };
const holds = (tags, prop) => prop.type === 'node' && prop.range?.some(id => tags?.has(id)) ? `holds pages tagged ${prop.range.filter(id => tags.has(id)).map(id => `"${tags.get(id).title}"`).join(' or ')}` : KIND[prop.type] || 'words';
const propSay = (tags, prop) => `"${prop.title}" (${holds(tags, prop)})`;
const shown = props => [...props.values()].filter(prop => !prop.hidden && String(prop.title || '').trim());
function fit(tags, id, props, given, notes) {
  const mine = [...new Set(given?.get(id) || [])].map(ident => props.get(ident)).filter(prop => prop && !prop.hidden), ids = [], seen = new Set();
  for (const prop of mine) { const k = prop.title.trim().toLowerCase(); if (!seen.has(k)) { seen.add(k); ids.push(prop.ident); } }
  if (ids.length < 2) return null;
  const title = tags.get(id).title;
  const text = `Someone's notes tagged ${say(tags, notes, id)} have these properties:\n${ids.map(i => `- ${propSay(tags, props.get(i))}`).join('\n')}\n\nWhich one of these properties does not belong on "${title}" notes? If they all belong, answer ${NONE}.`;
  return { text, names: [...ids.map(i => props.get(i).title), NONE], ids: [...ids, null] };
}
function propTwin(props, ident, tags) {
  const prop = props.get(ident), seen = new Set([prop.title.trim().toLowerCase()]), ids = [];
  for (const other of shown(props)) { const k = other.title.trim().toLowerCase(); if (other.ident !== ident && !seen.has(k)) { seen.add(k); ids.push(other.ident); } }
  const text = `Someone's note properties:\n${ids.map(i => `- ${propSay(tags, props.get(i))}`).join('\n')}\n\nAnd this one: ${propSay(tags, prop)}\n\nIs "${prop.title}" just another name for one of the properties above, holding the same thing? Answer with that property, or ${NONE} if it is different from all of them.`;
  return { text, names: [...ids.map(i => props.get(i).title), NONE], ids: [...ids, null] };
}
function range(tags, props, ident, on, notes) {
  const prop = props.get(ident), now = (prop?.range || []).filter(id => tags.has(id)), where = (on || []).filter(id => tags.has(id));
  if (!prop || prop.type !== 'node' || !now.length || !where.length) return null;
  const ids = named(tags, [...tags.keys()]);
  const text = `In someone's notes, the property "${prop.title}" is on notes tagged ${where.map(id => say(tags, notes, id)).join(', ')}. It holds a page, and those pages are tagged ${now.map(id => `"${tags.get(id).title}"`).join(' or ')} now.\nThe tags:\n${ids.map(id => `- ${say(tags, notes, id)}`).join('\n')}\n\nWhich tag should the pages "${prop.title}" holds have?`;
  return { text, names: ids.map(id => tags.get(id).title), ids };
}
function propFindings(props, fits = [], twins = [], ranges = [], on = new Map()) {
  const offs = [], pairs = [], moved = [], seen = new Set();
  for (const [tag, ident] of fits) if (ident != null && props.has(ident)) offs.push({ tag, ident });
  for (const [a, b] of twins) {
    if (b == null || a === b || !props.has(a) || !props.has(b) || props.get(a).type !== props.get(b).type) continue;
    const k = [a, b].sort().join(' '); if (!seen.has(k)) { seen.add(k); pairs.push([a, b].sort()); }
  }
  for (const [ident, to] of ranges) if (to != null && props.has(ident) && !(props.get(ident).range || []).includes(to) && !(on.get(ident) || []).includes(to)) moved.push({ ident, to });
  return { offs, twins: pairs, ranges: moved };
}
const api = { broad, place, twin, choices, findings, fit, propTwin, range, propFindings, REPLY, NONE, say, propSay, line: { ups, kids, aboveOf, belowOf } };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).tagReview = api;
})(typeof window !== 'undefined' ? window : globalThis);
