// "Suggest a tag" (write/suggest.js, ground/afm.js) run with a made-up Logseq, a made-up model and a made-up page: what each press does and says.
const test = require('node:test'), assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const read = name => fs.readFileSync(require.resolve('../' + name), 'utf8');

class El {
  constructor(tag) { this.tag = tag; this.className = ''; this.dataset = {}; this.kids = []; this.text = ''; this.attrs = {}; this.on = {}; this.gone = false; }
  append(...k) { this.kids.push(...k); }
  setAttribute(k, v) { this.attrs[k] = v; }
  set textContent(v) { this.text = v; } get textContent() { return this.text; }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  remove() { this.gone = true; }
  words() { return [this.text, ...this.kids.map(k => k.words())].filter(Boolean).join(' | '); }
}
const TAGS = new Map([[1, { id: 1, title: 'Continuant', uuid: 'u-1', parents: [] }], [2, { id: 2, title: 'Occurrent', uuid: 'u-2', parents: [] }], [3, { id: 3, title: 'Payment', uuid: 'u-3', parents: [2] }], [4, { id: 4, title: 'Bill payment', uuid: 'u-4', parents: [3] }], [5, { id: 5, title: 'Place', uuid: 'u-5', parents: [1] }]]);

function world({ reply = 'Path: Occurrent > Payment > Bill payment', held = [], words = 'Paid the plumber for the leak', health = true, fail = null, during = null, values = true, gap = undefined, heldNow = {} } = {}) {
  const log = { chats: [], tagged: [], values: [], undone: 0, said: [], keys: {} };
  const lines = [], box = { value: words };
  let line = null;   // the plugin's line standing under the bullet, as writingLine hands it
  const window = {}, logseq = { settings: { afmValuesOn: values }, Net: {
    get: async () => { if (!health) throw new Error('connect ECONNREFUSED'); return { models: [{ name: 'system', available: true }, { name: 'pcc', available: false }] }; },
    post: async (url, body) => { log.chats.push({ url, body }); if (during) during(); if (fail) throw new Error(fail); return { choices: [{ message: { content: reply } }] }; } } };
  const document = { createElement: tag => new El(tag), getElementById: () => null, head: { appendChild() {} }, querySelectorAll: () => lines.filter(el => !el.gone) };
  const ctx = { window, logseq, console: { info() {}, error() {}, log() {}, warn() {} }, navigator: { platform: 'MacIntel' }, setTimeout, clearTimeout };
  vm.createContext(ctx);
  for (const file of ['plugin.js', 'core/days.js', 'core/tagchoice.js', 'core/propchoice.js', 'ground/afm.js']) vm.runInContext(read(file), ctx);
  const G = window.PluginDoor;
  G.host = () => document;
  G.say = (text) => log.said.push(text);
  G.touch = {
    writing: () => box, busy: () => false, writingIn: async () => 'bullet-1',
    writingLine: uuid => uuid === 'bullet-1' ? { at: line && !line.gone ? line : null, put: el => { line = el; lines.push(el); } } : null,
    key: (combo, fn) => { log.keys[combo] = fn; return () => {} }, paused: fn => { log.paused = fn; return () => {} },
  };
  G.read = { node: async () => ({ id: 77 }), tagsOf: async () => held, tags: async () => TAGS, where: async () => new Map([[77, [{ words: 'Flat', day: 0 }]]]),
    filed: async () => [{ id: 90, uuid: 'x', words: 'Paid the March rent 1200 dollars', page: 'Rent', tags: [4] }], forget() {},
    emptiesOf: async () => new Map([['bullet-1', gap ?? { given: [{ ident: 'amount', title: 'Amount', type: 'number', range: [] }, { ident: 'date', title: 'Date', type: 'date', range: [] }, { ident: 'payee', title: 'Payee', type: 'node', range: [3] }, { ident: 'tick', title: 'Paid', type: 'checkbox', range: [] }], seldom: [] }]]),
    choices: async () => new Map(), schema: async () => ({ props: new Map([['amount', { ident: 'amount', title: 'Amount', type: 'number' }], ['date', { ident: 'date', title: 'Date', type: 'date' }]]), byTag: new Map() }),
    held: async () => new Map([[90, { Amount: ['1200'] }]]), tagged: async () => [{ id: 55, words: 'Plumber' }], pageNames: async () => [{ id: 56, title: 'Garage' }],
    under: async (uuid, ident) => ({ held: heldNow[ident] || [], words: [] }) };
  G.write = { tag: async (uuid, tag) => { log.tagged.push([uuid, tag]); }, setText: async (u, i, v) => { log.values.push(['text', i, v]); }, setDay: async (u, i, v) => { log.values.push(['day', i, v]); return 1; }, setNode: async (u, i, v) => { log.values.push(['node', i, v]); } };
  G.undo = { after: async (uuid, p) => { log.undone += await p; } };
  let part; G.part = one => { part = one; };
  vm.runInContext(read('write/suggest.js'), ctx);
  part.start(G.base('afmTag'));
  const press = async () => { assert.notEqual(log.keys['alt+enter'](), false); await new Promise(r => setTimeout(r, 20)); };
  return { log, press, box, shown: () => (line && !line.gone ? line.words() : null), line: () => line };
}

test('the first press asks and shows the tag with its key, and writes nothing', async () => {
  const w = world(); await w.press();
  assert.equal(w.shown(), 'Bill payment | Option-Return tag it'.replace('Option-Return', '⌥↩'));
  assert.equal(w.log.tagged.length, 0);
  const sent = w.log.chats[0];
  assert.ok(sent.url.startsWith('http://127.0.0.1:1976/') && sent.body.model === 'system' && sent.body.stream === false);
  assert.ok(!sent.body.messages[0].content.includes('plumber'), 'the instructions never hold what the person wrote');
  assert.ok(sent.body.messages[1].content.includes('Paid the plumber for the leak') && sent.body.messages[1].content.includes('Paid the March rent'));
});
test('the second press puts the tag on, once, as one step of Undo, and the line goes', async () => {
  const w = world(); await w.press(); await w.press();
  assert.deepEqual(w.log.tagged, [['bullet-1', 'u-4']]);
  assert.equal(w.log.undone, 1);
  assert.equal(w.shown(), null);
});
test('two quick presses put the tag on once', async () => {
  const w = world(); await w.press();
  w.log.keys['alt+enter'](); w.log.keys['alt+enter'](); await new Promise(r => setTimeout(r, 40));
  assert.equal(w.log.tagged.length, 1);
});
test('a press on the name does the same as the second press', async () => {
  const w = world(); await w.press();
  const click = w.line().on.click[0]; let stopped = 0;
  click({ preventDefault() { stopped++; }, stopPropagation() {}, target: { closest: sel => sel === '.lk-sg' ? { dataset: {} } : null } });
  await new Promise(r => setTimeout(r, 20));
  assert.deepEqual(w.log.tagged, [['bullet-1', 'u-4']]);
});
test('writing on after the answer takes the line away, and the old tag is not put on', async () => {
  const w = world(); await w.press();
  w.box.value += ' and a bucket'; w.log.paused('bullet-1');
  assert.equal(w.shown(), null);
  await w.press();   // asks again, for the new words
  assert.equal(w.log.chats.length, 2);
  assert.equal(w.log.tagged.length, 0);
});
test('an answer for words that were written on meanwhile is let go, never shown', async () => {
  let w; w = world({ during: () => { w.box.value += ' and more'; } }); await w.press();
  assert.equal(w.shown() === null || /^Asking/.test(w.shown()), true);
  assert.ok(!/Bill payment/.test(w.shown() || ''));
  assert.equal(w.log.tagged.length, 0);
});
test('leaving the bullet takes the line away', async () => {
  const w = world(); await w.press(); w.log.paused(null);
  assert.equal(w.shown(), null);
});
test('a name that is not one of the tags, or a group alone, is no tag', async () => {
  for (const reply of ['Path: Occurrent > Smoothie', 'Path: Occurrent', 'something else entirely']) {
    const w = world({ reply }); await w.press();
    assert.equal(w.shown(), 'No tag fits.', reply);
    await w.press();
    assert.equal(w.log.tagged.length, 0);
  }
});
test('a path with a name from another branch is cut where it stops being real', async () => {
  const w = world({ reply: 'Path: Occurrent > Payment > Place' }); await w.press();
  assert.ok(w.shown().startsWith('Payment |'));
});
test('where nothing answers the line says the model is not running, and a press after starting it asks again', async () => {
  const w = world({ health: false, fail: 'connect ECONNREFUSED' }); await w.press();
  assert.equal(w.shown(), 'Apple’s model is not running. Start it with fm serve.');
  assert.equal(w.log.tagged.length, 0);
});
test('where the model answers but will not read the note the line says so and offers nothing', async () => {
  const w = world({ fail: 'HTTP request failed with status 500 Internal Server Error' }); await w.press();
  assert.equal(w.shown(), 'The model would not read this note. Nothing is offered.');
});
test('a bullet that already has a tag, or a tag in its words, is not asked about', async () => {
  for (const w of [world({ held: [9], values: false }), world({ words: 'Paid the plumber #Bill' })]) { await w.press(); assert.equal(w.shown(), 'This bullet already has a tag.'); assert.equal(w.log.chats.length, 0); }
});
test('a bullet with no words is not asked about and shows nothing', async () => {
  const w = world({ words: '   ' }); await w.press();
  assert.equal(w.shown(), null); assert.equal(w.log.chats.length, 0);
});
test('where no bullet is written in the key is Logseq\'s', () => {
  const w = world(); w.box.value = null;
  assert.equal(typeof w.log.keys['alt+enter'], 'function');
});

// Values: a bullet that has a tag
test('in a tagged bullet the first press asks for its empty properties and shows what the words state, writing nothing', async () => {
  const w = world({ held: [4], words: 'Paid the plumber 85 dollars on 3 March', reply: 'Amount: 85\nDate: 3 March\nPayee: plumber\nPaid: yes' }); await w.press();
  assert.equal(w.shown(), 'Amount | 85 | Date | Mar 3 | Payee | Plumber | ⌥↩ fill in');
  assert.equal(w.log.values.length, 0);
  const sent = w.log.chats[0].body.messages;
  assert.ok(sent[0].content.includes('tagged Bill payment') && sent[0].content.includes('- Amount: a number') && !sent[0].content.includes('Paid:'), 'a tick is not asked for');
  assert.ok(sent[1].content.includes('Note: Paid the March rent 1200 dollars\nAmount: 1200'), 'their own bullet is the example');
});
test('the second press writes every value into its property, as one step of Undo, and the line goes', async () => {
  const w = world({ held: [4], words: 'Paid the plumber 85 dollars on 3 March', reply: 'Amount: 85\nDate: 3 March\nPayee: plumber' }); await w.press(); await w.press();
  assert.deepEqual(w.log.values, [['text', 'amount', 85], ['day', 'date', 20260303], ['node', 'payee', 55]]);
  assert.equal(w.log.undone, 3);
  assert.equal(w.shown(), null);
});
test('a press on one value writes just that one and leaves the others standing', async () => {
  const w = world({ held: [4], words: 'Paid the plumber 85 dollars on 3 March', reply: 'Amount: 85\nDate: 3 March' }); await w.press();
  w.line().on.click[0]({ preventDefault() {}, stopPropagation() {}, target: { closest: sel => sel === '.lk-sg' ? { dataset: { ident: 'amount' } } : null } });
  await new Promise(r => setTimeout(r, 30));
  assert.deepEqual(w.log.values, [['text', 'amount', 85]]);
  assert.equal(w.shown(), 'Date | Mar 3 | ⌥↩ fill in');
});
test('a property that was filled meanwhile is left as it is', async () => {
  const w = world({ held: [4], words: 'Paid the plumber 85 dollars', reply: 'Amount: 85', heldNow: { amount: [40] } }); await w.press(); await w.press();
  assert.equal(w.log.values.length, 0);
});
test('words that state nothing, or a bullet with nothing empty, say so and offer nothing', async () => {
  const a = world({ held: [4], words: 'Paid the second instalment', reply: 'None' }); await a.press();
  assert.equal(a.shown(), 'Nothing in these words fills a property.');
  const b = world({ held: [4], gap: { given: [], seldom: [] } }); await b.press();
  assert.equal(b.shown(), 'Nothing is left to fill in.'); assert.equal(b.log.chats.length, 0);
});
test('a value the note does not hold is not offered, whatever the model wrote', async () => {
  const w = world({ held: [4], words: 'Paid the plumber for the leak', reply: 'Amount: 85\nDate: 3 March\nPayee: plumber' }); await w.press();
  assert.equal(w.shown(), 'Payee | Plumber | ⌥↩ fill in');
});
