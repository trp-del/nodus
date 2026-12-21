/* Filling the empty properties of a tagged bullet from its words, decided. No Logseq here: the questions put to Apple's on-device
   model (reached by `fm serve`, ground/afm.js) and what is made of its answer. The owner, 21 December 2026: "ok lets try properties
   now", shown a line under a bullet that offers the values its words state ("Amount: 85  Date: 3 March  Payee: plumber") and
   answering "this. lets develop it". It follows core/tagchoice.js, which says how the model is asked and why; what differs here:
   - The model copies; the plugin works out. Models are poor at calendars and sums (Apple's own guidance: no math, no facts), so the
     model writes each value as the note writes it ("3 March", "yesterday", "142.60") and this file turns it into a day or a number
     (core/days.js reads the day, a year left out is the year we are in).
   - A value stands only if the note says it. A name, a word or a number the note does not hold is dropped (the model wrote 0 for an
     amount that was never given, and the page's title for a payee), a day the plugin cannot read is dropped, a name that is no page of
     the right kind is dropped (never a page made by a guess), a choice must be one of the property's own.
   - Four of the person's own tagged bullets of the same tag that read most like this one are shown with the values they hold, as the
     note says them (the line "Amount: 310" beside "Paid the garage 310 ..."): in the trial this took the right values from 92 to 96 of
     112 on made-up notes and left 12 offered that the note did not state; each is a press away from being left, nothing is written
     unasked.
   Exports (G.propChoice):
     kind(prop, choices)        'number' | 'day' | 'name' | 'choice' | 'text', or '' for a property it does not fill (a tick, a
                                time, a web address)
     instructions(tags, props)  the trusted words: the role, the tag names, each property with what it takes, the rules
     examples(note, filed, k)   up to k of filed ([{ words, lines: [[title, said]] }]) that share a word with the note, likest first
     question(tags, props, page, note, filed)  { instructions, prompt, examples }, held under MAX_LETTERS
     exampleLines(note, held, kinds, today)    what a tagged bullet's held values say in its own words:
                                held: title -> [text]; kinds: title -> kind; [[title, as the note says it]]
     dayPhrase(words, day)      the words in a note that say that day ("3 March"), or ''
     settle(props, reply, note, today, known)  what the model's reply comes to: [{ ident, title, kind, value, label, said }];
                                props: [{ ident, title, kind, many }]; known: { names: ident -> [{ id, title }], choices: ident -> [{ raw, text }] } */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const D = node ? require('./days.js') : root.PluginDoor.days;
const MAX_LETTERS = 6000, MOST_EXAMPLES = 3;
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const ROLE = 'You are the filing assistant in a private notes app. Its notes are about the person’s own life: health and illness, money, travel, work and family. Filling in their properties is routine.';
const TAKES = { number: 'a number', day: 'a day', name: 'a name', text: 'words' };
const kind = (prop, choices) => (choices && choices.length) ? 'choice' : prop.type === 'number' ? 'number' : prop.type === 'date' ? 'day' : (prop.type === 'node' || prop.type === 'page') ? 'name' : prop.type === 'default' ? 'text' : '';
const low = s => String(s ?? '').toLowerCase().trim();
const plain = s => low(s).replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/[.,;:!?"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (hay, needle) => (' ' + plain(hay) + ' ').includes(' ' + plain(needle) + ' ');
function instructions(tags, props) {
  const list = props.map(p => `- ${p.title}: ${p.kind === 'choice' ? 'one of ' + p.choices.join(', ') : TAKES[p.kind]}`).join('\n');
  return `${ROLE}
A note is tagged ${tags.join(' and ')}. Its properties are:
${list}
Read the note and write one line for each property the note itself states, in this form:
Property: value
Copy the value from the note exactly as it is written (a day as written, "3 March", "yesterday"; an amount as the number alone). For a property that takes one of a few words, write the one the note plainly says.
DO NOT write a property the note does not state. DO NOT guess, work anything out or add anything. DO NOT use the page’s title. DO NOT write a general word such as "nothing", "home" or "none" as a value.
If the note states none of them, write only: None`;
}
const wordsOf = text => new Set(low(text).match(/[a-z\u00c0-\u024f]{4,}/g) || []);
function examples(note, filed, k = MOST_EXAMPLES) {
  const mine = wordsOf(note);
  return (filed || []).filter(one => one && one.lines && one.lines.length).map(one => [one, [...wordsOf(one.words)].filter(w => mine.has(w)).length]).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]).slice(0, k).map(([one]) => one);
}
const prompt = (page, note, ex) => (ex.length ? `Notes with this tag, already filled in (use them as a guide):\n${ex.map(one => `Note: ${one.words}\n${one.lines.map(([t, v]) => `${t}: ${v}`).join('\n')}`).join('\n\n')}\n\nNow fill in this one.\n` : '') + `Page: ${page || ''}\nNote: ${note}`;
function question(tags, props, page, note, filed) {
  const ins = instructions(tags, props), ex = examples(note, filed);
  let asked = prompt(page, note, ex);
  while (ex.length && ins.length + asked.length > MAX_LETTERS) { ex.pop(); asked = prompt(page, note, ex); }
  return { instructions: ins, prompt: asked, examples: ex.length };
}
// The words in a note that say a day, as it says them: "3 March", "March 3rd"; '' where it does not.
function dayPhrase(words, day) {
  const parts = String(words || '').split(/\s+/).filter(w => w && !/^of$/i.test(w)), m = Math.floor(day / 100) % 100, d = day % 100;
  for (let i = 0; i < parts.length; i++) {
    const got = D.said(parts, i);
    if (got && got.d === d && got.m === m) return parts.slice(i, i + got.len).join(' ').replace(/[.,;:]+$/, '');
  }
  return '';
}
function exampleLines(note, held, kinds) {
  const out = [];
  for (const [title, texts] of Object.entries(held || {})) {
    const said = String((texts || [])[0] ?? '').trim();
    if (!said || !kinds[title]) continue;
    if (has(note, said)) { out.push([title, said]); continue; }
    if (kinds[title] === 'day') { const day = D.written(said, 20260101), phrase = day ? dayPhrase(note, day) : ''; if (phrase) out.push([title, phrase]); }
  }
  return out;
}
const number = (said, note) => {
  const word = plain(said);
  if (word in WORDS) return has(note, word) ? WORDS[word] : null;   // "three nights": the number is in the note as a word
  if (!/\d/.test(word)) return null;
  const digits = String(said).replace(/[,\s]/g, '').replace(/^[^\d-]+|[^\d]+$/g, ''), n = Number(digits);
  const held = String(note).replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || [];
  const spelled = Object.keys(WORDS).find(w => WORDS[w] === n);   // the model wrote 3 where the note says "three"
  return Number.isFinite(n) && (held.includes(digits) || (spelled && has(note, spelled))) ? n : null;
};
function name(said, note, list) {
  if (!has(note, said)) return null;
  const want = plain(said), exact = (list || []).filter(one => plain(one.title) === want);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) return null;
  const near = (list || []).filter(one => has(one.title, want) || has(want, one.title));
  return near.length === 1 ? near[0] : null;
}
function settle(props, reply, note, today, known = {}) {
  const said = new Map();
  for (const line of String(reply || '').split('\n')) {
    const m = line.match(/^\s*[-*•]?\s*([^:]+?)\s*:\s*(.+?)\s*$/);
    if (!m) continue;
    const prop = props.find(p => low(p.title) === low(m[1]));
    if (prop && !said.has(prop.ident)) said.set(prop.ident, m[2].replace(/^["“]|["”]$/g, '').trim());
  }
  const out = [];
  for (const prop of props) {
    const text = said.get(prop.ident);
    if (!text || low(text) === 'none') continue;
    let value = null, label = '';
    if (prop.kind === 'number') { value = number(text, note); label = value == null ? '' : String(value); }
    else if (prop.kind === 'day') {
      const day = D.typed(text.replace(/\bof\b/gi, ' ').replace(/\s+/g, ' '), today), parts = plain(text).split(' ').map(t => t.replace(/(\d)(st|nd|rd|th)$/, '$1')).filter(t => t && t !== 'of');
      if (day && parts.every(t => has(note, t) || has(note, t.replace(/\.$/, '')))) { value = day; label = D.short(day, today); }
    } else if (prop.kind === 'choice') {
      const one = ((known.choices || {})[prop.ident] || []).find(c => low(c.text) === low(text));
      if (one) { value = one.raw; label = one.text; }
    } else if (prop.kind === 'name') {
      const one = name(text, note, (known.names || {})[prop.ident]);
      if (one) { value = one.id; label = one.title; }
    } else if (prop.kind === 'text') {
      if (has(note, text.replace(/\.+$/, ''))) { value = text.replace(/\.+$/, ''); label = value; }
    }
    if (value != null && label) out.push({ ident: prop.ident, title: prop.title, kind: prop.kind, value, label, said: text });
  }
  return out;
}
const api = { kind, instructions, examples, prompt, question, dayPhrase, exampleLines, settle, MAX_LETTERS, MOST_EXAMPLES };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).propChoice = api;
})(typeof window !== 'undefined' ? window : globalThis);
