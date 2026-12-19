// node --test test/     What Auto-fill asks Nemotron (core/tagtrial.js; the owner, 19 December 2026). Made-up words only.
const test = require('node:test'), assert = require('node:assert');
const T = require('../core/tagtrial.js');

const lessons = [
  ...Array.from({ length: 6 }, (_, i) => ({ text: `called the zorbic office ${i}`, tags: [1] })),
  ...Array.from({ length: 5 }, (_, i) => ({ text: `paid vantly ${i}0`, tags: [2, 9] })),
  ...Array.from({ length: 3 }, (_, i) => ({ text: `glent ${i}`, tags: [3] })),
  { text: '   ', tags: [1] },
];

test('tags of two bullets or more are tried, the small ones marked; a bullet goes under its tag with the most bullets, any of them counting', () => {
  const { notes, tags } = T.prepare(lessons);
  assert.deepStrictEqual(tags, [1, 2, 3]);
  assert.strictEqual(notes.length, 14, 'only the empty bullet is left out');
  const paid = notes.find(n => n.text.startsWith('paid'));
  assert.strictEqual(paid.tag, 2); assert.ok(paid.truth.has(2)); assert.strictEqual(paid.small, false);
  assert.strictEqual(notes.find(n => n.text.startsWith('glent')).small, true, 'a tag of three is small');
  assert.deepStrictEqual(T.prepare(lessons, { least: 5 }).tags, [1, 2], 'with five at least, the tag of three is left out');
  assert.deepStrictEqual(T.prepare(lessons.slice(0, 6)).tags, [], 'one tag alone is no question');
  assert.strictEqual(T.prepare(lessons, { most: 4 }).notes.length, 4, 'the newest few at most');
});

test('the question names every tag with its examples, and the answer is held to the tags or None', () => {
  const { notes, tags } = T.prepare(lessons), shown = T.examples(notes, tags, 3);
  assert.strictEqual(shown.get(1).length, 3);
  const q = T.head(['Call', 'Bill payment'], [shown.get(1), shown.get(2)]) + T.tail('rang the dentist');
  assert.match(q, /- Call: called the zorbic office 0; called the zorbic office 1; called the zorbic office 2/);
  assert.match(q, /Note: rang the dentist/);
  assert.ok(!T.head(['Call'], [shown.get(1)]).includes('dentist'));
  const said = T.choices(['Call', 'Bill payment']);
  assert.deepStrictEqual(said, ['{"tag": "Call"}', '{"tag": "Bill payment"}', '{"tag": "None"}']);
  assert.strictEqual(T.reply('{"tag": "Bill payment"}', ['Call', 'Bill payment']), 1);
  assert.strictEqual(T.reply('{"tag": "None"}', ['Call', 'Bill payment']), -1);
  assert.strictEqual(T.reply('nonsense', ['Call', 'Bill payment']), -1);
  assert.ok(T.short('word '.repeat(80)).length <= 141, 'a long bullet is cut');
});

test('values for properties: per tag and property, the values held most often, an example of each, and the question held to them', () => {
  const note = (words, at, held, kind = 'node') => ({ words, at, given: ['shop'], kinds: { shop: kind }, under: { shop: 7 }, held: { shop: held } });
  const zorb = { key: '#1', name: 'Zorbic Mart' }, vant = { key: '#2', name: 'Vantly' };
  const out = T.valueLessons([note('bought bread', 1, [zorb]), note('bought milk', 2, [zorb]), note('new shoes', 3, [vant]), note('nothing held', 4, [])]);
  const one = out.get('7|shop');
  assert.deepStrictEqual(one.values.map(v => v.name), ['Zorbic Mart', 'Vantly'], 'the most held first');
  assert.deepStrictEqual(one.lines.map(l => l.words), ['bought milk', 'new shoes', 'bought bread'], 'the newest bullet of each value, then the others');
  const text = T.valueLessons([note('a', 1, [{ key: 'text:once', name: 'once' }], 'text'), note('b', 2, [{ key: 'text:twice', name: 'twice' }], 'text'), note('c', 3, [{ key: 'text:twice', name: 'twice' }], 'text')]).get('7|shop');
  assert.deepStrictEqual(text.values.map(v => v.name), ['twice'], 'a text only where held twice or more');
  assert.strictEqual(T.valueLessons([note('only one', 1, [zorb])]).size, 0, 'two bullets at least');
  const amounts = T.valueLessons([note('paid 4', 1, [{ key: 'number:4', name: '4' }], 'number'), note('paid 5', 2, [{ key: 'number:5', name: '5' }], 'number')]).get('7|shop');
  assert.deepStrictEqual([amounts.values, amounts.lines.map(l => `${l.words} -> ${l.name}`)], [[], ['paid 5 -> 5', 'paid 4 -> 4']], 'a number: chosen among those written, so no values; the newest examples');
  const days = T.valueLessons([note('due fri', 1, [{ key: 'd20261204', name: 'Dec 4th, 2026' }], 'date'), note('due mon', 2, [{ key: 'd20261207', name: 'Dec 7th, 2026' }], 'date')]).get('7|shop');
  assert.deepStrictEqual(days.lines.map(l => l.name), ['2026-12-07', '2026-12-04'], 'a day shown the one way, whatever the journal page is called');
  const head = T.valueHead('Shopping', 'Shop', one.lines);
  assert.match(head, /notes tagged Shopping, each with its Shop:\n- bought milk -> Zorbic Mart/);
  assert.ok((head + T.valueTail('got eggs')).endsWith('Note: got eggs\nAnswer with the value only. Reply as JSON {"value": ...}.'));
  assert.strictEqual(T.reply('{"value": "Vantly"}', ['Zorbic Mart', 'Vantly'], T.valueChoices), 1);
  assert.strictEqual(T.reply('{"value": "None"}', ['Zorbic Mart', 'Vantly'], T.valueChoices), -1);
});
