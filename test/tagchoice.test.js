// node --test test/     Choosing a tag for a bullet with none: the questions and what is made of the answers, without Logseq or the model.
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../core/tagchoice.js');
// An invented tree: two groups, two levels. (Their own tags are never copied here.)
const tag = (id, title, ...parents) => [id, { id, title, uuid: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`, parents }];
const TAGS = new Map([tag(1, 'Continuant'), tag(2, 'Occurrent'), tag(3, 'Place', 1), tag(4, 'Hotel', 3), tag(5, 'Document', 1), tag(6, 'Invoice', 5), tag(7, 'Receipt', 5),
  tag(8, 'Payment', 2), tag(9, 'Bill payment', 8), tag(10, 'Hotel Stay', 2), tag(11, 'Call', 2)]);
const outlineOf = list => list.map(n => [n.name, ...outlineOf(n.kids).map(x => '  ' + x)]).flat();
test('the tags stand as an outline, tops and each level by name', () => {
  assert.deepEqual(outlineOf(C.tree(TAGS).roots), ['Continuant', '  Document', '    Invoice', '    Receipt', '  Place', '    Hotel', 'Occurrent', '  Call', '  Hotel Stay', '  Payment', '    Bill payment']);
});
test('a tag under two parents stands under the first by name, and a loop among parents does not hang', () => {
  const two = new Map([tag(1, 'Beta'), tag(2, 'Alpha'), tag(3, 'Kid', 1, 2)]);
  assert.deepEqual(outlineOf(C.tree(two).roots), ['Alpha', '  Kid', 'Beta']);
  const loop = new Map([tag(1, 'A', 2), tag(2, 'B', 1)]);
  assert.equal(C.tree(loop).size, 2);
});
test('the instructions hold the tree and the rule, never a note', () => {
  const text = C.instructions(C.tree(TAGS));
  for (const name of ['Bill payment', 'Hotel Stay', 'Continuant', 'Occurrent']) assert.ok(text.includes(name), name);
  assert.match(text, /DO NOT write anything after the tag/);
  assert.match(text, /A happening is not the thing it happens to/);
});
test('without both of the owner\'s top groups the instructions do not describe groups that are not there', () => {
  const other = C.instructions(C.tree(new Map([tag(1, 'Things'), tag(2, 'Events'), tag(3, 'Cup', 1)])));
  assert.ok(!other.includes('Continuant'));
  assert.ok(other.includes('Events, Things'));
});
test('the path the model writes is followed down the real tree and no further than it is real', () => {
  const t = C.tree(TAGS), name = reply => C.choose(t, reply)?.path.map(n => n.name).join(' > ');
  assert.equal(name('Path: Occurrent > Payment > Bill payment'), 'Occurrent > Payment > Bill payment');
  assert.equal(name('Path: Continuant > Invoice'), 'Continuant > Invoice');   // a level may be skipped
  assert.equal(name('Path: Occurrent > Hotel Stay > Place > Hotel'), 'Occurrent > Hotel Stay');   // a name from another branch is dropped
  assert.equal(name('Path: Occurrent > Hotel Stay > Bill payment > Continuant'), 'Occurrent > Hotel Stay');
  assert.equal(name('occurrent > call'), 'Occurrent > Call');   // capitals do not matter
  assert.equal(name('Some words first\nPath: Occurrent > Call.'), 'Occurrent > Call');   // the last line, a full stop dropped
  assert.equal(C.choose(t, 'Path: Banana > Smoothie'), null);
  assert.equal(C.choose(t, ''), null);
});
test('a top group alone is no tag to put on a bullet', () => {
  assert.equal(C.choose(C.tree(TAGS), 'Path: Occurrent').top, true);
  assert.equal(C.choose(C.tree(TAGS), 'Path: Occurrent > Call').top, false);
});
test('the examples are the filed notes that share the most telling words, four at most, none without a shared word', () => {
  const filed = [{ page: 'Rent', words: 'Paid the March rent to the landlord', path: ['Occurrent', 'Payment', 'Bill payment'] },
    { page: 'Water', words: 'Water bill for the quarter', path: ['Continuant', 'Document', 'Invoice'] },
    { page: 'Shoes', words: 'Bought running shoes', path: ['Occurrent', 'Purchase'] }];
  assert.deepEqual(C.examples('Paid the plumber for the leak', filed).map(one => one.page), ['Rent']);
  assert.equal(C.examples('Zebra crossing', filed).length, 0);
  const many = Array.from({ length: 9 }, (_, i) => ({ page: `P${i}`, words: `paid something ${i}`, path: ['Occurrent'] }));
  assert.equal(C.examples('paid something', many, 9).length, 4);
  assert.deepEqual(C.examples('anything', []), []);
});
test('the note is plain words: no link ids, no markup, no more than 600 letters', () => {
  assert.equal(C.clean('Saw [[1a000000-0000-4000-8000-00000000000e]] about #[[Visit]] and [the site](https://example.org/a)'), 'Saw about Visit and the site');
  const long = C.clean('word '.repeat(400));
  assert.ok(long.length <= 601 && long.endsWith('…'));
});
test('the question has the examples first, then the note, and no examples where there are none', () => {
  const ex = [{ page: 'Rent', words: 'Paid the rent', path: ['Occurrent', 'Payment', 'Bill payment'] }];
  const text = C.prompt('Flat', 'Paid the plumber', ex);
  assert.ok(text.indexOf('Paid the rent') < text.indexOf('Paid the plumber'));
  assert.ok(text.includes('-> Path: Occurrent > Payment > Bill payment'));
  assert.equal(C.prompt('Flat', 'Paid the plumber', []), 'Page: Flat\nNote: Paid the plumber');
});
test('a tree too long for one question loses its least used leaves first and never a group', () => {
  const many = new Map([tag(1, 'Top A'), tag(2, 'Top B')]);
  for (let i = 3; i < 700; i++) many.set(i, tag(i, `Tag number ${i} with a long name`, i % 2 ? 1 : 2)[1]);
  const uses = new Map([[3, 50], [4, 40]]);
  const t = C.fit(C.tree(many, uses));
  assert.ok(t.cut > 0 && t.size + t.cut === 699);
  assert.ok(outlineOf(t.roots).join('\n').length <= C.MAX_LETTERS - 1800);
  assert.deepEqual(t.roots.map(n => n.name), ['Top A', 'Top B']);
  const names = outlineOf(t.roots).map(s => s.trim());
  assert.ok(names.includes('Tag number 3 with a long name') && names.includes('Tag number 4 with a long name'));
  assert.equal(C.fit(C.tree(TAGS)).cut, 0);
});
test('the question is built from the person\'s own filed bullets, each under its first tag that is in the tree, and held to what the model can read', () => {
  const t = C.tree(TAGS);
  const filed = [{ page: 'Rent', words: 'Paid the March rent', tags: [9] }, { page: 'Hotel', words: 'Hotel in Faro, paid by card', tags: [999, 10] }, { page: 'X', words: 'unrelated words', tags: [999] }];
  const q = C.question(t, 'Flat', 'Paid the plumber by card', filed);
  assert.equal(q.examples, 2);
  assert.ok(q.prompt.includes('-> Path: Occurrent > Payment > Bill payment') && q.prompt.includes('-> Path: Occurrent > Hotel Stay'));
  assert.ok(q.prompt.endsWith('Page: Flat\nNote: Paid the plumber by card'));
  assert.equal(C.question(t, 'Flat', 'Paid the plumber', []).examples, 0);
  const wide = Array.from({ length: 6 }, (_, i) => ({ page: 'P' + i, words: ('paid ' + 'long words here '.repeat(60)).slice(0, 590), tags: [9] }));
  const many = new Map([tag(1, 'Continuant'), tag(2, 'Occurrent')]);
  for (let i = 3; i < 500; i++) many.set(i, tag(i, `Tag number ${i} with a long name`, i % 2 ? 1 : 2)[1]);
  const long = C.question(C.fit(C.tree(many)), 'Flat', 'paid', wide.map(one => ({ ...one, tags: [3] })));
  assert.ok(long.instructions.length + long.prompt.length <= C.MAX_LETTERS && long.examples < 4);
  assert.deepEqual(C.pathOf(t.nodes.get(9)), ['Occurrent', 'Payment', 'Bill payment']);
});
