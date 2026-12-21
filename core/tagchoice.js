/* Choosing a tag for a bullet with none, decided. No Logseq here: the questions put to Apple's on-device model (AFM 3 Core, reached by
   `fm serve`, ground/afm.js) and what is made of its answer. The owner, 21 December 2026: "build plugin feature to nodus to use
   AFM 3 Core via fm serve", then of a trial on a tree the size of theirs, "it is pretty good", and "Yes, build it".
   How it is asked is what the trials found and what Apple's own guidance says (reports/AFM 3 Core with Logseq.md; WWDC25 session
   248; the framework's pages on prompts, safety and the context window):
   - Two kinds of words. Instructions (trusted, ours): a role, the rule, the tags drawn as an outline. The prompt (the person's own
     words): up to four notes of theirs already tagged that read most like this one, then this one. Apple: instructions are
     obeyed over a prompt, so nothing the person wrote goes into them; fewer than five examples help; a role with leave to work in
     the person's own subjects (their health, their money) lessens needless refusals.
   - One task, one answer in plain text, never a structured reply: asked for a structured reply the model refused notes about
     health six times in seven; in plain text, none (and Apple's permissive mode works for plain text only).
   - The answer is the path from a top group down to the tag, as the tree draws it. The model sometimes writes names that are not
     in the tree, or a tag under the wrong group; choose() follows the path only as far as each name is a real tag under the one
     before (a step may skip a level) and drops the rest. Nothing it invented is ever used.
   - The model reads 4,096 tokens in all (Apple's technical note TN3193), its own answer included. fit() keeps the whole
     question to about 9,000 letters, and clean() the note to 600: a failure for being too long cannot be told from a refusal by
     the reply Logseq hands back, so nothing is sent that could be too long.
   tree(tags, uses)          the person's tags as an outline: { roots, size, names, nodes, cut }, each tag { id, uuid, name, kids, up };
                             tags: id -> { id, title, uuid, parents: [id] } as G.read.tags gives; uses: id -> how many bullets hold
                             it (for deciding which to drop where the tree is too long for one question)
   fit(tree, uses)           the same tree held to what one question can carry, the least used leaves dropped first
   instructions(tree)        the rules and the tree, as the model is told them
   examples(note, filed, k)  up to k of the person's filed bullets that share the most telling words with the note; filed:
                             [{ page, words, path: [names] }]
   prompt(page, note, ex)    what the model is asked: the examples, then the note
   question(tree, page, note, filed)   { instructions, prompt, examples }: all of it, the examples let go until it fits
   pathOf(tag)               the names from a top group down to a tag
   clean(words)              a bullet's words as plain words for the model: no link ids, no markup, at most 600 letters
   choose(tree, reply)       { path: [tags], tag, top } from the model's reply, or null where no real tag was named; top: the
                             answer is a top group alone, which is no tag to put on a bullet */
(function (root) {
const ROLE = 'You are the filing assistant in a private notes app. Its notes are about the person’s own life: health and illness, money, travel, work and family. Filing them is routine.';
const GROUPS = `The list has two top groups.
Continuant: things that exist as a whole and last. People, organisations, places, documents, accounts, products, ideas, symptoms.
Occurrent: happenings. They take time and are only partly there at any moment. A payment, a stay, a call, a flight, a decision.
A happening is not the thing it happens to: a hotel is a place and lasts; a hotel stay is a happening. A bill, a letter or a receipt lasts; sending it or paying it is a happening.`;
const RULES = `Read what the note says. If someone did something (paid, bought, returned, sent, called, booked, cancelled), it records a happening, even when it names a thing. If it only describes something that exists, it records a thing.
Go down the list from that group and take the most specific tag that fits: go deeper while one of its kinds fits. Use names from the list only. If nothing under the group fits, stop at the group's name.
DO NOT write anything after the tag.`;
const MAX_LETTERS = 9000, MAX_NOTE = 600, MOST_EXAMPLES = 4;
const byName = (a, b) => a.name.localeCompare(b.name);
// The one tag a tag is shown under: of several parents, the first by name (as core/tags.js parent does); null at the top.
const upOf = (tag, tags) => (tag.parents || []).map(id => tags.get(id)).filter(Boolean).sort((a, b) => a.title.localeCompare(b.title))[0] || null;
function tree(tags, uses = new Map()) {
  const nodes = new Map();
  for (const tag of tags.values()) nodes.set(tag.id, { id: tag.id, uuid: tag.uuid, name: String(tag.title).trim(), kids: [], up: null, uses: uses.get(tag.id) || 0 });
  const roots = [];
  for (const tag of tags.values()) {
    const node = nodes.get(tag.id), parent = upOf(tag, tags);
    let at = parent, loop = false;   // a loop among parents: the tag stands at the top
    for (const seen = new Set([tag.id]); at; at = upOf(at, tags)) { if (seen.has(at.id)) { loop = true; break; } seen.add(at.id); }
    if (parent && !loop) { node.up = nodes.get(parent.id); node.up.kids.push(node); } else roots.push(node);
  }
  const sort = list => { list.sort(byName); for (const node of list) sort(node.kids); };
  sort(roots);
  const names = new Map();
  (function note(list) { for (const node of list) { const key = node.name.toLowerCase(); names.set(key, names.has(key) ? null : node); note(node.kids); } })(roots);
  return { roots, size: nodes.size, names, nodes, cut: 0 };
}
const outline = (list, depth = 0) => list.map(node => `${'  '.repeat(depth)}${node.name}\n${outline(node.kids, depth + 1)}`).join('');
const letters = t => outline(t.roots).length;
// Held to what one question can carry: the least used leaf goes first (a tag of a branch with others under it stays), so a long
// tree loses the names least likely to be wanted. Names left out cannot be answered, which is better than an answer cut short.
function fit(t, limit = MAX_LETTERS - 1800) {
  let cut = 0;
  const leaves = () => { const out = []; (function walk(list) { for (const node of list) { if (node.kids.length) walk(node.kids); else out.push(node); } })(t.roots); return out; };
  while (letters(t) > limit) {
    const gone = leaves().filter(node => node.up || t.roots.length > 2).sort((a, b) => a.uses - b.uses || b.name.length - a.name.length)[0];
    if (!gone) break;
    (gone.up ? gone.up.kids : t.roots).splice((gone.up ? gone.up.kids : t.roots).indexOf(gone), 1);
    const key = gone.name.toLowerCase(); if (t.names.get(key) === gone) t.names.delete(key);
    cut++;
  }
  return { ...t, size: t.size - cut, cut: t.cut + cut };
}
function instructions_(t) {
  const tops = new Set(t.roots.map(node => node.name.toLowerCase())), both = tops.has('continuant') && tops.has('occurrent');
  const tops2 = t.roots.map(node => node.name);
  const head = both ? GROUPS : `The list has top groups: ${tops2.join(', ')}.`;
  return `${ROLE}\n\nYour one task is to file one note under one tag from a fixed list.\n\n${head}\n\n${RULES}\n\nTags. An indented line is a kind of the line above it.\n\n${outline(t.roots).trimEnd()}\n\nReply with one line only, the path from the group down to the tag, names copied exactly from the list:\nPath: ${both ? 'Group' : tops2[0] || 'Group'} > kind > kind > tag`;
}
const STOP = new Set('the a an of to in on for and with at by from is are was it my i this that as be or not so if'.split(' '));
const wordsOf = text => new Set((String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 1 && !STOP.has(w)));
function examples(note, filed, k = MOST_EXAMPLES) {
  if (!filed?.length) return [];
  const df = new Map(), sets = filed.map(one => { const set = wordsOf(`${one.page} ${one.words}`); for (const w of set) df.set(w, (df.get(w) || 0) + 1); return set; });
  const mine = wordsOf(note);
  return filed.map((one, i) => ({ one, score: [...mine].filter(w => sets[i].has(w)).reduce((sum, w) => sum + Math.log(1 + filed.length / df.get(w)), 0) }))
    .filter(row => row.score > 0).sort((a, b) => b.score - a.score).slice(0, Math.min(k, MOST_EXAMPLES)).map(row => row.one);
}
function clean(words) {
  const plain = String(words ?? '').replace(/\[([^\]\n]*)\]\((?:[^()\n]|\([^()\n]*\))*\)/g, '$1').replace(/\[\[[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\]\]/gi, '').replace(/#?\[\[([^\]\n]*)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
  return plain.length > MAX_NOTE ? plain.slice(0, MAX_NOTE).replace(/\s\S*$/, '') + '…' : plain;
}
function prompt(page, note, ex = []) {
  const shown = ex.map(one => `Page: ${clean(one.page)}\nNote: ${clean(one.words)}\n-> Path: ${one.path.join(' > ')}`).join('\n\n');
  return `${shown ? `Notes of the same person, already filed (use them as a guide):\n\n${shown}\n\nNow file this one.\n\n` : ''}Page: ${clean(page)}\nNote: ${note}`;
}
// The names from a top group down to a tag, as the tree draws them.
function pathOf(node) { const out = []; for (let at = node; at; at = at.up) out.unshift(at.name); return out; }
/* What the model is asked for a note: { instructions, prompt }. filed: [{ page, words, tags: [ids] }], the person's tagged bullets;
   each stands as an example under the first of its tags that is in the tree. The examples are let go, the least alike first,
   until the whole is no longer than the model can read. */
function question(t, page, note, filed = []) {
  const ex = examples(note, filed.map(one => { const node = (one.tags || []).map(id => t.nodes.get(id)).find(Boolean); return node ? { page: one.page, words: one.words, path: pathOf(node) } : null; }).filter(Boolean));
  const instructions = instructions_(t), words = clean(note);
  let prompted = prompt(page, words, ex);
  while (ex.length && instructions.length + prompted.length > MAX_LETTERS) { ex.pop(); prompted = prompt(page, words, ex); }
  return { instructions, prompt: prompted, examples: ex.length };
}
// The model's last line, followed down the real tree: each name must be a tag somewhere under the one before.
function choose(t, reply) {
  const line = String(reply ?? '').split('\n').map(one => one.trim()).filter(Boolean).pop() || '';
  const names = line.replace(/^path:\s*/i, '').split('>').map(one => one.trim().replace(/\.$/, '')).filter(Boolean);
  const below = (list, name) => { for (const node of list) { if (node.name.toLowerCase() === name.toLowerCase()) return node; const found = below(node.kids, name); if (found) return found; } return null; };
  let at = { kids: t.roots }; const path = [];
  for (const name of names) { const found = below(at.kids, name); if (found) { path.push(found); at = found; } }
  return path.length ? { path, tag: path[path.length - 1], top: !path[path.length - 1].up } : null;
}
const api = { tree, fit, instructions: instructions_, question, pathOf, examples, prompt, clean, choose, MAX_LETTERS, MAX_NOTE };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).tagChoice = api;
})(typeof window !== 'undefined' ? window : globalThis);
