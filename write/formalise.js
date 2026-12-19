/* WRITING: Auto-fill. Nemotron, a language model on this Mac (ground/nemotron.js), suggests a tag for a bullet with none (guess)
   and, for a tagged bullet, what its empty properties hold (decide). It is the only way since 0.112.0 (the owner, 19 December
   2026: "the old system of auto suggesstion should be totally removed"): the learned weights for tags (now tools/tagweights.js)
   and the places around a bullet for values (core/around.js learn and offers) were taken out. The old filling, which also wrote
   by itself, was taken out in 0.89.0; its way of writing unasked (auto) stays below, and nothing uses it.
   As a bullet is left: what is sure (auto) is written into its empty properties, with an arrow after each for a quarter of a
   minute that takes it back; what is less sure waits after the bullet's words as a temporary suggestion, dashed, kept on this
   Mac and not in the graph, until a press fills it, its × leaves it, or 30 days pass.
   Each suggestion is a press the keys reach too (the owner, 3 December 2026: "don't change behavior of Tab"): Tab and Shift-Tab
   come to it in the window's own order where no bullet is selected (where one is, Tab stays Logseq's, which indents it);
   Enter or Space fills it, Delete or Backspace leaves it, Left and Right go along the bullet's suggestions, Escape goes back
   to the bullet, selected. After a fill or a leave the keys stay on the next suggestion of that bullet.
   While a bullet is written in, what leaving it would give stands on a line under its words (since 0.62.0; start(), "While a
   bullet is written in"): Option-Return accepts it all, and the keys stay in the words.
   Safe by these rules: only empty properties, read again right before each write; only a bullet whose words were changed, and
   never while it is being written in; once per bullet and property (a value taken away is not written again, kept in
   lk.formalise-written); nothing where the words changed since they were read. Each value is a step of Logseq's Undo.
   Values show on the screen and never go to the console. */
(function () {
const G = window.PluginDoor;
const DAYS30 = 30 * 86400000;
// Reading a bullet is two steps: gather (what the graph says of it) and decide (what its words say for its properties).
async function gather(uuid) {
  const facts = await G.read.formalising(uuid);
  if (!facts) return null;
  /* A name the words link is read as that name (since 0.34.0): with "Names become links" a name written plainly is a link by
     the time the bullet is read, and a node linked by hand says as much as one named. Only the nodes a property may take
     (facts.names) are read so; the words as the graph keeps them stay in facts.kept, for the check before a write. */
  facts.kept = facts.text;
  const linked = G.words.linked(facts.text);
  const ids = linked.length ? new Map((await Promise.all(linked.map(async one => [String(one).toLowerCase(), (await G.read.node(one))?.id]))).filter(([, id]) => id)) : new Map();
  return { facts, ids };
}
/* What a tagged bullet's empty properties hold, as Nemotron tells it (nemoValues, below). Only offered, never written unasked:
   none is marked auto. */
const A = G.around, N = G.nemotron, TT = G.tagTrial;
const keyValue = key => key[0] === '#' ? Number(key.slice(1)) : key[0] === 'd' ? Number(key.slice(1)) : Number(key.slice('number:'.length));
async function decide({ facts }) {
  if (!G.on('formaliseOffer') || !String(facts.text || '').trim()) return { facts, got: [] };
  study();   // learned again in the background once it is ten minutes old
  const { notes: [note] } = await G.read.around(1, facts.uuid);
  if (!note) return { facts, got: [] };
  return { facts, got: await nemoValues(note, facts) };
}
const valueKey = value => typeof value === 'object' ? JSON.stringify(value) : String(value);
/* What the person did with a value given (1: took it; 0: left it, or took back one written unasked, which weighs 2), kept on
   this Mac for the new ways to learn from (nothing learns from it since 0.89.0). */
const PRESSES = 'lk.autofill-presses';
function pressed(uuid, v, y, weight = 1) {
  if (!v || v.ident === '#tag') return;
  G.touch.keptParts(PRESSES, 2000).set(`${uuid}|${v.ident}|${valueKey(v.value)}`, { y, w: weight, at: Date.now() });
}
async function proposals(uuid) { const gathered = await gather(uuid); return gathered && decide(gathered); }
const prop = (facts, ident) => facts.props.find(p => p.ident === ident) || { ident, title: ident, type: 'default' };
const shown = v => v.how === 'money' ? (Number.isInteger(v.value) ? String(v.value) : v.value.toFixed(2)) : v.label;
/* What each tag's properties held on its bullets, read from the person's own tagged bullets for Nemotron's questions
   (core/tagtrial.js valueLessons): a little after Auto-fill starts, then again when asked once ten minutes have passed. */
const AGAIN = 600000, MOST_LESSONS = 3000;
const studied = { values: null, at: 0, busy: null, graph: 0 };   // graph: counts the graphs opened, so a lesson begun in one is not kept in another
const DISMISSED = 'lk.formalise-dismissed';
function study(now = false) {
  if (studied.busy) return studied.busy;
  if (!now && Date.now() - studied.at < AGAIN) return Promise.resolve(studied.values);
  const graph = studied.graph, busy = (async () => {
    try {
      const { notes } = await G.read.around(MOST_LESSONS);
      if (graph === studied.graph) studied.values = TT.valueLessons(notes);
    } catch (error) { console.error('Logseq Plugin: Auto-fill could not read your filled bullets', error?.message); }
    finally { if (graph === studied.graph) studied.at = Date.now(); if (studied.busy === busy) studied.busy = null; }
    return studied.values;
  })();
  studied.busy = busy;
  return busy;
}
/* A bullet with none of the person's tags has no properties to fill. The tag Nemotron tells for its words is offered after them
   as a suggestion, dashed; pressed, the bullet gets the tag. Only offered, never written unasked. The switch "Suggest a tag"
   (the owner, 16 December 2026: "yes give tags their own switch"). */
async function guess(uuid) {
  if (!G.on('formaliseTag')) return [];
  const at = await G.read.node(uuid), text = at ? await G.read.typed(uuid) : null;
  if (!at || text == null || String(text).trim().length < 6) return [];
  const [tagIndex, pairs] = await Promise.all([G.read.tags(), G.read.tagPairs()]);
  return pairs.some(([tag, node]) => node === at.id && tagIndex.has(tag)) ? [] : nemoGuess(text, tagIndex);
}
/* Nemotron (the owner, 19 December 2026: after the counts of the Nemotron test, fast but wrong about as often as right, "can you
   just let me use it for myself", then "I want it for properties too", then "the old system of auto suggesstion should be totally
   removed"). A bullet's tag: from every tag of two tagged bullets or more with three of its newest bullets as examples, read once
   and kept (core/tagtrial.js head), and again when which bullets hold which tags has changed, looked at every ten minutes. It may
   answer None, and then nothing is offered.
   The model is downloaded the first time either switch is on (about 5 GB) and kept; "Auto-fill: Delete the Nemotron model from
   this Mac" deletes it and switches both off. Where it cannot run (no graphics chip that does half-size numbers, or the download
   fails) it says so once and offers nothing until switched off and on again. Switched off, its memory is given back. */
const NEMO = 'nemotron-tags', DELETE = 'Auto-fill: Delete the Nemotron model from this Mac';
const nemo = { ready: false, failed: false, busy: null, sign: '', names: [], ids: [], at: 0, graph: 0, heads: new Map() };   // heads: key -> the part read and kept under it
const nemoSay = (words, status = 'info', stays = false) => G.say(`Auto-fill: ${words}`, status, stays, NEMO);
const nemoWanted = () => G.on('formaliseTag') || G.on('formaliseOffer');
// The model downloaded (the first time) and loaded; then, where tags are asked of it, the tags read and kept.
function nemoPrepare() {
  if (nemo.busy) return nemo.busy;
  const graph = nemo.graph;
  const busy = (async () => {
    let fresh = false;
    try {
      if (!nemo.ready) {
        if (!(await N.kept())) {
          fresh = true;
          nemoSay(`downloading Nemotron, ${(N.bytes() / 1e9).toFixed(1)} GB, once…`, 'info', true);
          await N.download((got, total) => nemoSay(`downloading Nemotron, ${(total / 1e9).toFixed(1)} GB, once: ${Math.floor(100 * got / total)}%.`, 'info', true));
        }
        await N.load();
        Object.assign(nemo, { ready: true, sign: '' }); nemo.heads.clear();
      }
      if (G.on('formaliseTag')) {
        const got = await G.read.tagLessons(MOST_LESSONS, nemo.sign);
        if (got.notes) {
          const tagIndex = await G.read.tags(), plain = await G.read.plainWords(got.notes.map(n => n.text));
          const { notes, tags } = TT.prepare(got.notes.map((n, i) => ({ ...n, text: plain[i] })), { most: MOST_LESSONS });
          const shown = TT.examples(notes, tags), ids = tags.filter(t => tagIndex.get(t)), names = ids.map(t => tagIndex.get(t).title);
          if (graph !== nemo.graph) return;
          if (ids.length >= 2) { const head = TT.head(names, ids.map(t => shown.get(t))); await N.fix(head, 'tags'); nemo.heads.set('tags', head); }
          Object.assign(nemo, { ids: ids.length >= 2 ? ids : [], names, sign: got.sign });
        }
      }
      nemo.at = Date.now();
      if (fresh) nemoSay(`Nemotron is ready${nemoWanted() ? ' and suggests from now on' : ''}. It stays on this Mac; “${DELETE}” deletes it.`, 'success', true);
    } catch (error) {
      console.error('Logseq Plugin: Nemotron could not be made ready', error?.message);
      Object.assign(nemo, { ready: false, failed: true });
      const off = nemoWanted() ? 'Switch off “Suggest a tag” and “Suggest values” in Auto-fill' : 'Nothing was changed';
      nemoSay(error?.cannot === 'gpu' ? `Nemotron cannot run here: Logseq gives it no graphics chip on this Mac. ${off}.`
        : error?.cannot === 'f16' ? `Nemotron cannot run here: this Mac’s graphics chip cannot do the half-size numbers it needs. ${off}.`
        : /checksum/.test(error?.message) ? 'a downloaded file of Nemotron did not match the one published, and was thrown away. Switch a suggestion off and on in Auto-fill to download it again.'
        : 'Nemotron could not be made ready. Check the connection, then switch a suggestion off and on in Auto-fill to try again; what came in already is kept.', 'warning', true);
    } finally { if (nemo.busy === busy) nemo.busy = null; }
  })();
  nemo.busy = busy;
  return busy;
}
// One question to the part kept under `key`, read (again) where it is not the one kept or the worker let it go.
async function nemoAsk(key, head, tail, choices) {
  if (nemo.heads.get(key) !== head) { await N.fix(head, key); nemo.heads.set(key, head); }
  try { return await N.ask(tail, choices, key); }
  catch (error) { if (!/not read/.test(error?.message)) throw error; await N.fix(head, key); nemo.heads.set(key, head); return N.ask(tail, choices, key); }
}
/* Values by Nemotron (the owner, 19 December 2026, once it suggested their tags: "I want it for properties too"; in 0.111.0).
   Every empty property of a tagged bullet is asked of it. A page, a choice or words: which of the values that property holds on
   that tag's bullets (the thirty held most often; words only where held twice or more), and for a page also those the bullet
   links that the property may take, the bullet says or clearly means. A number or a date: which of those written in the bullet
   (for a date, also its journal page's day), as core/around.js reads them; nothing is asked where none is written. Shown up to
   ten of that tag's bullets with theirs (core/tagtrial.js valueLessons), and None may be said. Each tag and property read once
   and kept. */
async function nemoValues(note, facts) {
  const out = [];
  if (nemo.failed) return out;
  if (!nemo.ready || Date.now() - nemo.at > AGAIN) nemoPrepare();
  const lessons = studied.values;
  if (!nemo.ready || !lessons) return out;
  // the bullet's words with a page it links read by its name, so that a page linked may be told
  const tagIndex = await G.read.tags(), words = (await G.read.plainWords([facts.kept ?? facts.text]))[0] || note.words;
  for (const p of note.given) {
    const lesson = !facts.held.has(p) && lessons.get(`${note.under[p]}|${p}`);
    if (!lesson) continue;
    // a number or a day: those written in the bullet; a page, a choice or words: the values the property holds
    const values = lesson.kind === 'number' ? A.reads(note, 'number', []).map(key => ({ key, name: key.slice('number:'.length) }))
      : lesson.kind === 'date' ? [...new Set([...A.reads(note, 'date', []), ...(note.day ? [`d${note.day}`] : [])])].map(key => ({ key, name: TT.iso(key) }))
      : lesson.kind === 'node' ? await linkedToo(lesson.values, note.links?.[p] || [])
      : lesson.values;
    if (!values.length) continue;
    const names = values.map(v => v.name), title = prop(facts, p).title, head = TT.valueHead(tagIndex.get(lesson.tag)?.title || 'a tag', title, lesson.lines);
    try {
      const answer = await nemoAsk(`value ${lesson.tag} ${p}`, head, TT.valueTail(words), TT.valueChoices(names)), i = TT.reply(answer.said, names, TT.valueChoices);
      if (i < 0) continue;
      const v = values[i], kind = { text: 'text', number: 'number', date: 'day' }[lesson.kind] || 'ref', value = kind === 'ref' || kind === 'day' ? keyValue(v.key) : kind === 'number' ? Number(v.name) : v.name;
      out.push({ ident: p, value, label: kind === 'day' ? G.days.short(value) : v.name, how: 'nemotron', from: 'told by Nemotron', title, kind });
    } catch (error) { if (/not ready|stopped/.test(error?.message)) nemo.ready = false; break; }
  }
  return out;
}
// A page the bullet links, of the kind the property takes, is a value it may hold though no bullet of the tag holds it yet.
async function linkedToo(values, links) {
  const known = new Set(values.map(v => v.key)), fresh = links.filter(key => !known.has(key));
  if (!fresh.length) return values;
  const told = await G.read.describe(fresh.map(keyValue)), names = new Set(values.map(v => v.name.toLowerCase())), more = [];
  for (const key of fresh) { const name = String(told.get(keyValue(key))?.words || '').trim(); if (name && !names.has(name.toLowerCase())) { names.add(name.toLowerCase()); more.push({ key, name }); } }
  return [...values, ...more];
}
function nemoOff() { if (nemo.ready || nemo.busy) N.stop(); Object.assign(nemo, { ready: false, failed: false, busy: null, sign: '', names: [], ids: [], at: 0 }); nemo.heads.clear(); }
// The command that deletes the model: both switches off first, so it is not downloaded again unasked; the files taken off, or told why not.
const within = (promise, ms) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('late')), ms))]);
async function removeModel() {
  const wasOn = nemoWanted();
  if (wasOn) await G.touch.keep({ formaliseTagOn: false, formaliseOfferOn: false });
  nemoOff();
  const off = wasOn ? ' “Suggest a tag” and “Suggest values” are switched off.' : '';
  if (!(await N.has().catch(() => false))) { nemoSay(`nothing of Nemotron is on this Mac.${off}`, 'success'); return; }
  nemoSay('deleting Nemotron from this Mac…', 'info', true);
  const gone = await within(N.remove(), 60000).then(() => true, () => false);
  N.stop();
  nemoSay(gone ? `Nemotron was deleted from this Mac (about 5 GB freed).${off}` : `Nemotron could not be deleted. Quit Logseq and open it again, then run this once more.${off}`, gone ? 'success' : 'error', true);
}
async function nemoGuess(text, tagIndex) {
  if (nemo.failed) return [];
  if (!nemo.ready || Date.now() - nemo.at > AGAIN) nemoPrepare();
  const { ready, names, ids } = nemo;
  if (!ready || !ids.length) return [];
  try {
    const answer = await N.ask(TT.tail((await G.read.plainWords([text]))[0]), TT.choices(names), 'tags'), i = TT.reply(answer.said, names), tag = i >= 0 && tagIndex.get(ids[i]);
    return tag ? [{ ident: '#tag', value: String(tag.uuid), label: tag.title, how: 'nemotron', from: 'told by Nemotron', title: 'Tag', kind: 'tag' }] : [];
  } catch (error) { if (/not ready|stopped/.test(error?.message)) nemo.ready = false; else if (/not read/.test(error?.message)) Object.assign(nemo, { sign: '', at: 0 }); return []; }
}
const NEAR = { parent: 'the note it is under', ancestor: 'a note above it', sibling: 'the notes beside it', page: 'other notes on this page', linked: 'the page it links', 'co-linked': 'other notes about the same page', journal: 'the journal day', 'on page': 'the page it is on' };
const from = (facts, v) => v.said ? v.said : String(v.how).startsWith('near-') ? `as ${NEAR[v.how.slice(5)] || 'the notes around it'}` : v.how === 'habit' ? `held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? 'last time' : v.how === 'meaning' ? `by meaning: “${(v.rests || []).join(' ')}”` : v.spelled ? `spelled “${v.spelled}”` : `“${facts.text.slice(v.at, v.end)}”`;
function said({ facts, got }) {
  if (!got.length) return 'Auto-fill: nothing in these words fills an empty property. Nothing was written.';
  return `Auto-fill (preview, nothing written):\n${got.map(v => `${v.title}: ${shown(v)}  (from ${from(facts, v)})`).join('\n')}`;
}
// One value written, as its property takes it; answers the steps of Undo it made (0: it was left, filled meanwhile).
async function one(uuid, v) {
  if (v.kind === 'tag') { await G.write.tag(uuid, v.value); return 1; }
  // Only into an empty property; the second name for a property that holds several ("Met Ben and Chloe") goes beside the first.
  const held = (await G.read.under(uuid, v.ident)).held;
  if (held.length && !(v.with && !held.includes(v.value) && held.every(id => v.with.includes(id)))) return 0;
  if (v.kind === 'day') return G.write.setDay(uuid, v.ident, v.value);
  if (v.kind === 'ref') { await G.write.setNode(uuid, v.ident, v.value); return 1; }
  await G.write.setText(uuid, v.ident, v.kind === 'number' ? Number(v.value) : v.value);
  return 1;
}
async function fill(uuid, facts, chosen) {
  if (!G.on('formaliseFill')) { G.say('Auto-fill: filling is off, so nothing was written. Switch on “Fill from the menu” in Preferences.', 'warning'); return 0; }
  if ((await G.read.typed(uuid)) !== (facts.kept ?? facts.text)) { G.say('Auto-fill: the bullet’s words changed since they were read. Nothing was written; run it again.', 'warning'); return 0; }
  let steps = 0, left = 0;
  const writes = (async () => { for (const v of chosen) { const made = await one(uuid, v); if (made) { steps += made; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on bullet ${uuid}; it was empty`); } else left++; } return steps; })();
  try { await G.undo.after(uuid, writes); }
  catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say(`Auto-fill: a value was refused. ${steps ? 'What was written stays; Undo takes it back.' : 'Nothing was written.'}`, 'warning'); return steps; }
  const n = chosen.length - left;
  // filled as chosen: no notice, the values stand under the bullet (the owner, 6 December 2026); only what was left is said
  if (left) G.say(`Auto-fill: ${n} ${n === 1 ? 'property' : 'properties'} filled; ${left} left as ${left === 1 ? 'it was' : 'they were'}, filled meanwhile. Undo takes back what was filled.`);
  return steps;
}
const CSS = `
/* A suggestion reads as the property it would be, its name and its value, a shade under what is written; the dashed line under
   the value alone says it is not written yet (the owner, 4 December 2026: "just underline the value, not label", "no need for ?").
   No box. Its × comes under the pointer or the keys. */
.lk-pending { user-select: none; }
.lk-pending::before { content: '\\2003'; }   /* the gap after the words: a space, so it goes at the line's end where the suggestions come under the words, and they stand at the words' edge as while writing */
.lk-pending-all { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; vertical-align: baseline; }
.lk-pend { display: inline-flex; align-items: baseline; gap: 4px; border-radius: var(--lk-corner); cursor: pointer; white-space: nowrap; outline: none; }
.lk-pend:focus-visible { background: var(--lk-wash); box-shadow: 0 0 0 3px var(--lk-wash); }   /* the keys' place takes the wash, never a ring, as every press of the plugin's */
.lk-pend-name { font-family: var(--lk-prop-face); font-size: var(--lk-prop-size, 12px); color: var(--lk-quiet); }
.lk-pend-value { font-size: var(--lk-line-size); color: var(--lk-quiet); text-decoration: underline dashed var(--lk-line); text-decoration-thickness: 1px; text-underline-offset: 4px; }
.lk-pend:is(:hover, :focus-visible) .lk-pend-value { color: var(--lk-text); text-decoration-color: var(--lk-quiet); }
.lk-pend-x { opacity: 0; transition: opacity var(--lk-fade-show); color: var(--lk-quiet); font-size: var(--lk-small); padding: 0 2px; }
.lk-pend:is(:hover, :focus-visible) .lk-pend-x { opacity: 1; }
/* What was just written is a property like the others. For a quarter of a minute a small arrow after its value takes it back;
   a value Logseq hides on the bullet is shown for that while as a property is, in full ink, with the same arrow. */
.lk-fill-undo { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: var(--lk-corner); background: none; color: var(--lk-text); opacity: .5; cursor: pointer; transition: opacity 1.6s ease; }
.lk-fill-undo svg { width: 13px; height: 13px; }
.lk-fill-undo:is(:hover, :focus-visible) { opacity: 1; background: var(--lk-wash); outline: none; transition: none; }
.lk-fill-undo.lk-gone { opacity: 0; }
.lk-filled { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px 12px; margin-left: 12px; user-select: none; transition: opacity 1.6s ease; }
.lk-filled.lk-filled-row { display: flex; margin-left: 0; overflow: hidden; interpolate-size: allow-keywords; transition: opacity 1.6s ease, height .3s ease 1.3s, margin-bottom .3s ease 1.3s; }
.lk-filled.lk-filled-row.lk-gone { height: 0; margin-bottom: var(--lk-foot-end, 0px) !important; }   /* as it fades its line closes, so the bullets under it glide up instead of jumping when it is taken away */
.lk-fill { display: inline-flex; align-items: center; gap: 4px; min-height: 24px; white-space: nowrap; }
.lk-fill-value { font-size: var(--lk-line-size); color: var(--lk-text); }
.lk-fill .lk-fill-undo { margin-left: -2px; }
.lk-filled.lk-gone { opacity: 0; }
/* While the bullet is written in: the same suggestions on a line under its words, and the key that takes them, without a box. */
.lk-typing { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; padding: 0 0 2px; user-select: none; animation: lk-typing-in .3s ease; }
.lk-typing-key { font-size: var(--lk-small); color: var(--lk-off, var(--lk-quiet)); }
@keyframes lk-typing-in { from { opacity: 0; } }`;
G.part({
  key: 'formalise', title: 'Auto-fill', about: 'Nemotron, a language model on this Mac, suggests a tag for a bullet with none, and for a tagged bullet what its empty properties hold. Each is only offered, for you to press.',
  settings: [
    { key: 'formaliseTagOn', type: 'boolean', default: false, title: 'Suggest a tag', description: 'Nemotron suggests one of your tags for a bullet with none. It runs on this Mac: about 5 GB, downloaded once and kept. “Auto-fill: Delete the Nemotron model from this Mac” deletes it. It learns from your tags of two bullets or more, and may suggest nothing. Only offered, never put on by itself.' },
    { key: 'formaliseOfferOn', type: 'boolean', default: false, title: 'Suggest values', description: 'Nemotron suggests what a tagged bullet’s empty properties hold. The same model as for tags, downloaded once. A page, a choice or words the property holds on that tag’s other bullets (or a page the bullet links), or a number or a date written in the bullet (or its journal day). Only offered, never written by itself.' },
  ],
  start(base) {
    const written = G.touch.keptParts('lk.formalise-written', 2000), waiting = G.touch.keptParts('lk.formalise-local-pending', 500), left = G.touch.keptParts(DISMISSED, 2000), filled = new Map(), busy = new Set(), taking = new Set(), drawn = new Set();   // drawn: bullets that show suggestions, so they are taken away once none wait
    let stopped = false;
    base.onStop(() => { stopped = true; for (const el of G.host().querySelectorAll('.lk-pending, .lk-filled, .lk-fill-undo')) el.remove(); });
    /* Up to 0.111.1 "Suggest a tag" and "Suggest pages, numbers and dates" were the old ways, on unless switched off, and Nemotron
       had two switches of its own that replaced them. Since 0.112.0 the two are Nemotron's and off unless switched on: each stays
       on only where Nemotron was on for it, so nothing downloads 5 GB that was not asked to. Once; the old keys are emptied. */
    const was = G.setting;
    if (typeof was('formaliseNemotronOn') === 'boolean' || typeof was('formaliseNemotronValuesOn') === 'boolean')
      G.touch.keep({ formaliseTagOn: was('formaliseTagOn') !== false && was('formaliseNemotronOn') === true, formaliseOfferOn: was('formaliseOfferOn') !== false && was('formaliseNemotronValuesOn') === true, formaliseNemotronOn: null, formaliseNemotronValuesOn: null });
    // What Nemotron is asked read a little after Auto-fill starts, so it is ready by the first bullet; another graph's let go of
    // when another graph is opened, and that graph's read anew.
    const readSoon = () => setTimeout(() => { if (stopped) return; if (G.on('formaliseOffer')) study(); if (nemoWanted()) nemoPrepare(); }, 8000);
    const firstLesson = readSoon();
    base.onStop(() => { clearTimeout(firstLesson); nemoOff(); });
    base.onStop(G.touch.graphChanged(() => { Object.assign(studied, { values: null, at: 0, busy: null, graph: studied.graph + 1 }); Object.assign(nemo, { sign: '', ids: [], names: [], at: 0, graph: nemo.graph + 1 }); nemo.heads.clear(); readSoon(); }));
    // A switch turned on gets Nemotron ready there and then (downloaded, the first time); both off, its memory is given back.
    base.onStop(G.touch.settingsChanged(() => {
      if (stopped) return;
      if (!nemoWanted()) { if (nemo.ready || nemo.busy || nemo.failed) nemoOff(); return; }
      if (G.on('formaliseOffer')) study();
      if (nemo.busy) return;
      if (!nemo.ready) { nemo.failed = false; nemoPrepare(); }
      else if (G.on('formaliseTag') && !nemo.ids.length) { nemo.sign = ''; nemoPrepare(); }   // tags asked for now: read now
    }));
    G.touch.command('lk-nemotron-delete', DELETE, removeModel);
    base.style('formalise', CSS + G.touch.HELD_PROPERTIES);
    // A tag the rules offered before 0.87.0 and still waiting is let go of (the owner: "I don't like the old ways tag system").
    // With "Suggest a tag" off, a tag already waiting under a bullet is not shown (kept, as long as nothing else of that bullet is
    // pressed meanwhile, for the switch turned back on).
    let tagOn = G.on('formaliseTag'), offerOn = G.on('formaliseOffer');
    const live = () => { const now = Date.now(), out = new Map(); for (const uuid of waiting.keys()) { let one = waiting.get(uuid); if (one?.items?.some(v => v.how === 'kind')) { one = { ...one, items: one.items.filter(v => v.how !== 'kind') }; waiting.set(uuid, one); } if (!one || now - one.at > DAYS30 || !one.items?.length) waiting.drop(uuid); else if (!tagOn || !offerOn) { const items = one.items.filter(v => v.kind === 'tag' ? tagOn : offerOn); if (items.length) out.set(uuid, { ...one, items }); } else out.set(uuid, one); } return out; };
    let pending = live();
    const save = (uuid, items) => { if (items.length) waiting.set(uuid, { at: pending.get(uuid)?.at || Date.now(), items }); else waiting.drop(uuid); pending = live(); draw(); };
    async function accept(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      items.splice(i, 1); save(uuid, items);
      taking.add(`${uuid}|${v.ident}`);   // a bullet left meanwhile does not offer it again while it is written
      try {
        const made = await G.undo.after(uuid, one(uuid, v));
        if (made) { written.set(`${uuid}|${v.ident}`, true); pressed(uuid, v, 1); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}, confirmed) on bullet ${uuid}`); }
        if (made && v.kind === 'tag') { G.read.forget(); await onLeft(uuid); return; }   // tagged: what its properties may hold is offered next
        if (!made) G.say(`Auto-fill: ${v.title} was filled meanwhile, so it was left as it is.`);
      } catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say('Auto-fill: the value was refused. Nothing was written.', 'warning'); }
      finally { taking.delete(`${uuid}|${v.ident}`); }
    }
    function leave(uuid, i) {
      const items = [...(pending.get(uuid)?.items || [])], v = items[i];
      if (!v) return;
      left.set(`${uuid}|${v.ident}|${v.value}`, true);
      pressed(uuid, v, 0);
      items.splice(i, 1); save(uuid, items);
    }
    let keysOn = null;   // { uuid, i }: the suggestion the keys go back to once the bullet's suggestions are drawn again
    function chips(uuid, items) {
      const doc = G.host(), el = doc.createElement('span');
      el.className = 'lk-pending'; el.dataset.key = JSON.stringify(items);
      const why = v => `Not written yet${v.from ? `: ${v.from}` : v.how === 'learned' ? (v.rests?.length ? `: your earlier ${v.label} notes say “${v.rests.join('”, “')}” too` : `: worded like your earlier ${v.label} notes`) : v.how === 'habit' ? `: held there ${v.times === 1 ? 'once' : `${v.times} times`} before` : v.how === 'last' ? ': from last time' : v.how === 'meaning' ? `: read by meaning from “${(v.rests || []).join(' ')}”` : v.spelled ? `: spelled “${v.spelled}”` : v.said ? `: read from ${v.said}, and not plainly enough to write unasked` : ''}`;
      el.innerHTML = '<span class="lk-pending-all">' + items.map((v, i) => `<span class="lk-pend" data-i="${i}" tabindex="0" role="button" aria-label="${G.esc(`${v.title}: ${shown(v)}. ${why(v)}. Enter fills it, Delete leaves it.`)}" title="${G.esc(why(v))}. Click or Enter to fill it; × or Delete to leave it."><span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-pend-value">${G.esc(shown(v))}</span><span class="lk-pend-x" data-x="${i}" aria-hidden="true">×</span></span>`).join('') + '</span>';
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) el.addEventListener(type, stop, true);   // Logseq's own press would open the bullet (and a press gives no focus, so no wash stays)
      el.addEventListener('click', event => { stop(event); const x = event.target.closest('[data-x]'), chip = event.target.closest('[data-i]'); if (x) leave(uuid, Number(x.dataset.x)); else if (chip) accept(uuid, Number(chip.dataset.i)); }, true);
      el.addEventListener('keydown', event => {
        const chip = event.target.closest?.('[data-i]');
        if (!chip || event.key === 'Tab' || event.metaKey || event.ctrlKey || event.altKey) return;   // Tab and Shift-Tab go on as the window takes them
        const i = Number(chip.dataset.i), all = [...el.querySelectorAll('[data-i]')];
        if (event.key === 'Enter' || event.key === ' ') { keysOn = { uuid, i }; accept(uuid, i); }
        else if (event.key === 'Delete' || event.key === 'Backspace') { keysOn = { uuid, i }; leave(uuid, i); }
        else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') all[i + (event.key === 'ArrowRight' ? 1 : -1)]?.focus();
        else if (event.key === 'Escape') { chip.blur(); G.touch.glide.select(uuid); }
        else return;
        stop(event);   // the key was the suggestion's: Logseq's own ears do not hear it
      }, true);
      return el;
    }
    function draw() {
      if (stopped) return;
      if (G.on('formaliseTag') !== tagOn || G.on('formaliseOffer') !== offerOn) { tagOn = G.on('formaliseTag'); offerOn = G.on('formaliseOffer'); pending = live(); }
      for (const spot of G.touch.bulletSpots([...pending.keys(), ...filled.keys(), ...drawn])) {
        const items = pending.get(spot.uuid)?.items || [];
        if (!items.length) { spot.at?.remove(); drawn.delete(spot.uuid); }
        else if (spot.at?.dataset.key !== JSON.stringify(items)) {
          spot.at?.remove(); const el = chips(spot.uuid, items); spot.put(el); drawn.add(spot.uuid);
          if (keysOn?.uuid === spot.uuid) { const all = el.querySelectorAll('[data-i]'); all[Math.min(keysOn.i, all.length - 1)]?.focus({ preventScroll: true }); keysOn = null; }
        }
        if (!items.length && keysOn?.uuid === spot.uuid) keysOn = null;
        /* What was just filled (the owner, 4 December 2026: "I thought auto-filled should just appear", "keep undo next"): the
           value stands among the bullet's properties as Logseq draws it, and for a quarter of a minute a small arrow after it
           takes that one value back. A value Logseq does not draw there (a property hidden by default) is shown for that while
           as a property is, in full ink, with the same arrow, on a line under the others. Drawn again where Logseq draws the
           bullet anew. */
        const told = filled.get(spot.uuid);
        if (told && (Date.now() > told.until || !told.items.length)) { filled.delete(spot.uuid); spot.note?.remove(); for (const mark of spot.marks) mark.remove(); }
        else if (told) {
          const going = Date.now() > told.until - 1600, late = Date.now() - told.since > 1200, drawnAt = new Map(spot.values.map(one => [one.name, one])), loose = [];
          for (const v of told.items) {
            const at = drawnAt.get(v.title), pill = at?.el;   // in the line, or as a row under it (a property of words): after its value either way
            if (pill) {
              let way = [...pill.children].find(el => el.classList.contains('lk-fill-undo'));
              if (!way) pill.append(way = undo(spot.uuid, v));
              const left = at.left == null ? '' : at.left + 'px';
              if (way.style.getPropertyValue('--lk-undo-left') !== left) { if (left) way.style.setProperty('--lk-undo-left', left); else way.style.removeProperty('--lk-undo-left'); }
            }
            else if (v.hidden || late) loose.push(v);   // not drawn among the properties: hidden there, or (a moment on) drawn some other way
          }
          for (const mark of spot.marks) { if (!told.items.some(v => v.ident === mark.dataset.ident)) mark.remove(); else mark.classList.toggle('lk-gone', going); }
          const key = JSON.stringify(loose.map(v => v.ident));
          if (!loose.length) spot.note?.remove();
          else if (spot.note?.dataset.key !== key) {
            spot.note?.remove();
            const note = G.host().createElement('span'); note.className = 'lk-filled'; note.dataset.key = key;
            for (const v of loose) {
              const one = G.host().createElement('span'); one.className = 'lk-fill';
              one.innerHTML = `<span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-fill-value">${G.esc(v.shown)}</span>`;
              one.append(undo(spot.uuid, v)); note.append(one);
            }
            const stop = event => { event.preventDefault(); event.stopPropagation(); };
            for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click']) note.addEventListener(type, stop);   // a press on the words is not Logseq's to open the bullet with
            if (going) note.classList.add('lk-gone');
            if (spot.under(note)) note.classList.add('lk-filled-row');
          } else spot.note.classList.toggle('lk-gone', going);
        }
      }
    }
    // The small arrow after a value just filled: a press takes that one value back.
    const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h5a3 3 0 0 1 0 6H6M5 6l2.5-2.5M5 6l2.5 2.5"/></svg>';
    function undo(uuid, v) {
      const button = G.host().createElement('button'), words = `Take ${v.title} back${v.hidden ? ' (a property hidden on the bullet)' : ''}`;
      button.type = 'button'; button.className = 'lk-fill-undo'; button.dataset.ident = v.ident; button.title = words; button.setAttribute('aria-label', words); button.tabIndex = -1; button.innerHTML = ARROW;
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) button.addEventListener(type, stop);   // the bullet keeps the keys, and Logseq's own press does not open the value
      button.addEventListener('click', event => { stop(event); back(uuid, v); });
      return button;
    }
    // One filled value taken back from its ×: the property is emptied, and it is not filled again from these words.
    async function back(uuid, v) {
      const told = filled.get(uuid); if (!told || !v) return;
      told.items = told.items.filter(one => one !== v); draw();
      pressed(uuid, v, 0, 2);
      try { await G.undo.after(uuid, Promise.resolve(G.write.clear(uuid, v.ident)).then(() => 1)); }
      catch (error) { console.error('Logseq Plugin: formalise could not take a value back', error?.message); G.say(`Auto-fill: ${v.title} could not be taken back.`, 'warning'); }
    }
    const TOLD = 15000;
    const tell = (uuid, items) => { filled.set(uuid, { items, since: Date.now(), until: Date.now() + TOLD }); for (const ms of [300, 1300, TOLD - 1500, TOLD + 200]) setTimeout(draw, ms); };
    /* A property filled by hand while a value waits for it: the suggestion goes. Looked at a moment after the graph changes, only
       where a value waits. */
    let pruning = 0;
    const prune = async () => {
      const uuids = [...pending].filter(([, one]) => one.items.some(v => v.kind !== 'tag')).map(([uuid]) => uuid);
      if (stopped || !uuids.length) return;
      const [holds, ids] = await Promise.all([G.read.holding(), G.read.q(`[:find ?u ?b :where ${G.read.amongUuids('?u', uuids)} [?b :block/uuid ?u]]`)]);
      for (const [u, id] of ids) {
        const uuid = String(u).toLowerCase(), items = pending.get(uuid)?.items || [], still = items.filter(v => v.kind === 'tag' || taking.has(`${uuid}|${v.ident}`) || !holds.get(v.ident)?.includes(id));
        if (still.length < items.length) save(uuid, still);
      }
    };
    base.onStop(G.touch.changed(() => { clearTimeout(pruning); pruning = setTimeout(() => prune().catch(error => console.error('Logseq Plugin: the suggestions waiting could not be looked over', error?.message)), 600); }));
    base.onStop(G.touch.watch(draw));
    const onLeft = async uuid => {
      if (!G.on('formaliseOffer') && !G.on('formaliseTag')) return;
      for (let i = 0; i < 50 && busy.has(uuid); i++) await new Promise(r => setTimeout(r, 100));   // values being taken while it was written in: done first
      if (busy.has(uuid)) return;
      busy.add(uuid);
      try {
        await new Promise(r => setTimeout(r, 500));   // Sure values first, from the links
        if ((await G.touch.writingIn()) === uuid) return;   // gone back in: read again when it is next left
        // Read again where the words changed while they were read (a name made a link meanwhile, write/link.js): three times at most.
        let found = null;
        for (let tries = 0; tries < 3; tries++) {
          found = await proposals(uuid);
          if (!found) {   // no tag of the person's: the tag its words read like is offered, where one stands alone
            let tags = await guess(uuid).catch(() => []) || [];
            if (!tags.length) { await new Promise(r => setTimeout(r, 900)); if ((await G.touch.writingIn()) === uuid) return; tags = await guess(uuid).catch(() => []) || []; }   // a name made a link meanwhile (write/link.js)
            save(uuid, taking.has(`${uuid}|#tag`) ? [] : tags.filter(tag => !left.get(`${uuid}|${tag.ident}|${tag.value}`))); return;
          }
          if (!G.on('formaliseOffer')) return;   // a tag only: "Suggest pages, numbers and dates" is off
          if ((await G.touch.writingIn()) === uuid) return;
          if ((await G.read.typed(uuid)) === found.facts.kept) break;
          found = null; await new Promise(r => setTimeout(r, 700));
        }
        if (!found) return;
        const { facts, got } = found, put = [];
        let n = 0;
        const sure = got.filter(v => v.auto && !written.get(`${uuid}|${v.ident}`)), reveal = sure.length > 1 ? G.touch.holdProperties(uuid) : null;   // shown whole, once, when the last is in (touch.holdProperties)
        try {
          for (const v of sure) {
            const made = await G.undo.after(uuid, one(uuid, v));
            if (made) { n++; put.push({ ident: v.ident, value: v.value, title: v.title, shown: shown(v), hidden: !!prop(facts, v.ident).hidden }); written.set(`${uuid}|${v.ident}`, true); console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}) on leaving bullet ${uuid}; it was empty`); }
          }
        } finally { await reveal?.(); }
        const done = new Set(got.filter(v => v.auto).map(v => v.ident));
        const wait = got.filter(v => !v.auto && !done.has(v.ident) && !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`))
          .map(({ ident, value, label, how, spelled, rests, title, kind, times, said, from, with: beside, other }) => ({ ident, value, label, how, title, kind, ...(from ? { from } : {}), ...(spelled ? { spelled } : {}), ...(rests ? { rests } : {}), ...(times ? { times } : {}), ...(said ? { said } : {}), ...(beside ? { with: beside } : {}), ...(other ? { other } : {}) }));
        const still = [];   // a property filled meanwhile (by a press, or by hand) waits no more
        for (const v of wait) if (!taking.has(`${uuid}|${v.ident}`) && !(await G.read.under(uuid, v.ident)).held.length) still.push(v);
        if (n) tell(uuid, put);
        save(uuid, still);
      } catch (error) { console.error('Logseq Plugin: formalise could not read or fill the bullet just left', error?.message); }
      finally { busy.delete(uuid); }
    };
    /* While a bullet is written in (the owner, 7 December 2026: "waiting till I am on the next bullet gets in the way of
       fluidity", "build the show-while-typing change with Option-Return"): a second after the typing stops, what leaving the
       bullet would give it (written by itself, or offered) stands on a line under its words, dashed, read again at each pause.
       Option-Return accepts all of it there and then (the hint says "accepts all": the owner, 7 December 2026, "accepts all, not takes all"), a press on one takes that one, its × leaves it; the writing goes on, the keys
       stay in the words. Nothing is written without a press. Once a tag is taken, what its
       properties may hold is offered in turn. Where two tags are offered side by side, Option-Return takes neither: one is pressed. On
       leaving, all goes on as before. */
    let typing = null;   // { uuid, kept, items, at }: what stands under the words of the bullet being written in
    const KEYS = /Mac/i.test(navigator.platform || navigator.userAgent) ? '⌥↩' : 'Alt-Enter';
    function typingLine(uuid, items) {
      const line = G.touch.writingLine(uuid);
      if (!line) return;
      const key = JSON.stringify(items.map(v => [v.ident, v.value]));
      if (line.at?.dataset.key === key) return;
      line.at?.remove();
      if (!items.length) return;
      const el = G.host().createElement('div');
      el.className = 'lk-typing'; el.dataset.key = key;
      const many = items.filter(v => v.kind !== 'tag' || items.filter(o => o.kind === 'tag').length < 2).length;
      el.innerHTML = items.map((v, i) => `<span class="lk-pend" data-i="${i}" role="button" title="Not written yet${v.from ? `: ${G.esc(v.from)}` : ''}. Click to fill it; × leaves it."><span class="lk-pend-name">${G.esc(v.title)}:</span><span class="lk-pend-value">${G.esc(shown(v))}</span><span class="lk-pend-x" data-x="${i}" aria-hidden="true">×</span></span>`).join('') + (many ? `<span class="lk-typing-key">${KEYS} ${many > 1 ? 'accepts all' : 'accepts it'}</span>` : '');
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) el.addEventListener(type, stop, true);   // the words keep the keys
      el.addEventListener('click', event => {
        stop(event);
        const x = event.target.closest('[data-x]'), chip = event.target.closest('[data-i]'), now = typing?.uuid === uuid ? typing : null;
        if (!now) return;
        if (x) { const v = now.items[Number(x.dataset.x)]; if (v) { left.set(`${uuid}|${v.ident}|${v.value}`, true); pressed(uuid, v, 0); now.items = now.items.filter(o => o !== v); typingLine(uuid, now.items); } }
        else if (chip) take(uuid, [now.items[Number(chip.dataset.i)]].filter(Boolean));
      }, true);
      line.put(el);
    }
    async function preview(uuid) {
      if ((!G.on('formaliseOffer') && !G.on('formaliseTag')) || busy.has(uuid)) return;
      // No words, no line (the owner, 10 December 2026, of a suggestion that stayed under a bullet they had emptied): there is nothing to read.
      if (!(G.touch.writing()?.value || '').trim()) { typing = { uuid, items: [], at: Date.now() }; typingLine(uuid, []); return; }
      const at = Date.now(); typing = { ...(typing?.uuid === uuid ? typing : { uuid, items: [] }), at };
      let gathered = null, items = [];
      try {
        gathered = await gather(uuid);
        if (!gathered) items = ((await guess(uuid).catch(() => [])) || []).filter(tag => !left.get(`${uuid}|${tag.ident}|${tag.value}`));
        else if (G.on('formaliseOffer')) {
          const { got } = await decide(gathered);
          items = got.filter(v => !written.get(`${uuid}|${v.ident}`) && !left.get(`${uuid}|${v.ident}|${v.value}`));
        }
      } catch (error) { console.error('Logseq Plugin: Auto-fill could not read the bullet being written', error?.message); return; }
      if (typing?.uuid !== uuid || typing.at !== at || (await G.touch.writingIn()) !== uuid) return;   // typed on, or left, meanwhile
      typing.kept = gathered ? gathered.facts.kept : await G.read.typed(uuid);
      typing.items = items.map(({ ident, value, label, how, title, kind, from, with: beside }) => ({ ident, value, label, how, title, kind, ...(from ? { from } : {}), ...(beside ? { with: beside } : {}) }));
      typingLine(uuid, typing.items);
    }
    // Values taken while the bullet is written in: a step of Undo each; a tag taken first, then its properties from the same words.
    async function take(uuid, chosen) {
      if (!chosen.length || busy.has(uuid)) return;
      const now = typing;
      if ((await G.read.typed(uuid)) !== now?.kept) { await preview(uuid); return; }   // the words changed since: read again first
      busy.add(uuid);
      let tagged = false;
      try {
        for (const v of [...chosen].sort((a, b) => (b.kind === 'tag') - (a.kind === 'tag'))) {
          taking.add(`${uuid}|${v.ident}`);
          try {
            const made = await G.undo.after(uuid, one(uuid, v));
            if (made) { written.set(`${uuid}|${v.ident}`, true); pressed(uuid, v, 1); if (v.kind === 'tag') tagged = true; console.info(`Logseq Plugin: formalise wrote ${v.ident} (${v.how}, taken while writing) on bullet ${uuid}`); }
          } finally { taking.delete(`${uuid}|${v.ident}`); }
        }
        if (tagged) G.read.forget();   // what its properties may hold is offered next, by the reading below
        const done = new Set(chosen.map(v => v.ident));
        if (pending.has(uuid)) save(uuid, pending.get(uuid).items.filter(v => !done.has(v.ident) && !(tagged && v.kind === 'tag')));
      } catch (error) { console.error('Logseq Plugin: formalise could not write a value', error?.message); G.say('Auto-fill: a value was refused. What was written stays; Undo takes it back.', 'warning'); }
      finally { busy.delete(uuid); }
      if (typing?.uuid === uuid) { typing.items = []; typingLine(uuid, []); preview(uuid); }
    }
    /* The line goes with the writing (the owner, 10 December 2026: "Esc does not clear"): as the bullet is left, by Escape, by
       Return into the next bullet or by a press elsewhere, every such line is taken out of the page here. Before, it was asked
       for through the bullet being written in, which by then is none, so nothing was taken away and the line stood on. */
    const noLines = () => { for (const el of G.host().querySelectorAll('.lk-typing')) el.remove(); };
    base.onStop(G.touch.paused(uuid => {
      if (!uuid) { typing = null; noLines(); return; }
      if (typing && typing.uuid !== uuid) { typing = null; noLines(); }
      preview(uuid);
    }));
    base.onStop(G.touch.key('alt+enter', () => {
      const now = typing;
      if (!now?.items.length || G.touch.busy() || !G.touch.writingLine(now.uuid)) return false;   // only in the words of the bullet the line stands under
      const tags = now.items.filter(v => v.kind === 'tag'), chosen = tags.length > 1 ? now.items.filter(v => v.kind !== 'tag') : now.items;
      if (!chosen.length) return false;
      take(now.uuid, chosen);
    }));
    base.onStop(noLines);
    base.onStop(G.touch.left(onLeft));
    /* "Fill as I leave a bullet", "Fill from the menu" and the command "Auto-fill this bullet's properties" left Preferences and
       the command palette with the old filling in 0.89.0. What is offered since 0.99.0 has a switch of its own
       (formaliseOfferOn): what the old ones were set to says nothing of it, as it writes nothing by itself. */
    G.formalise.pending = () => Object.fromEntries(pending);   // the suggestions waiting, for tools/virtual/formalise-auto.js
  },
});
/* Nemotron made ready for another part that asks it (Ontology's review, tend/ontology.js): the one copy, downloaded the first
   time; true once it is loaded. Let go again by nemoOff where no suggestion wants it. */
const nemoReady = async () => { if (!nemo.ready) { nemo.failed = false; await nemoPrepare(); } return nemo.ready; };
G.formalise = { guess, study, studied, proposals, said, fill, nemoOff, nemoReady, nemoWanted, PRESSES };
})();
