// node --test test/     Nemotron's review of the tag tree, the questions and what is made of the answers (core/tagreview.js). Made-up tags.
const test = require('node:test'), assert = require('node:assert/strict');
const R = require('../core/tagreview.js');
const tags = new Map([
  [1, { id: 1, title: 'Ztask', parents: [] }], [2, { id: 2, title: 'Zcall', parents: [1] }], [3, { id: 3, title: 'Zrefund', parents: [1] }],
  [4, { id: 4, title: 'Zpayment', parents: [] }], [5, { id: 5, title: 'Zbill', parents: [4] }], [6, { id: 6, title: 'Zinvoice', parents: [99] }],
  [7, { id: 7, title: 'Zring', parents: [2] }],
]);
const notes = new Map([[3, ['refund of $18 from Vantly']], [4, ['paid $60 to the plumber']]]);

test('placing: the tag and its bullets first, then the broad tags it may go under, never itself or a tag below it', () => {
  assert.deepEqual(R.broad(tags), [1, 2, 4, 6], 'tags at the top and tags with tags under them');
  const q = R.place(tags, 3, notes);
  assert.ok(q.text.startsWith('Someone files their note tags in a tree'));
  assert.ok(q.text.indexOf('"Zrefund" (refund of $18 from Vantly) is filed under "Ztask" now') < q.text.indexOf('The broad tags:'), 'the tag before the list, as tried');
  assert.match(q.text, /- "Zpayment" \(paid \$60 to the plumber\)/);
  assert.deepEqual(q.names, ['Ztask', 'Zcall', 'Zpayment', 'Zinvoice', 'None']);
  assert.deepEqual(q.ids, [1, 2, 4, 6, null]);
  assert.deepEqual(R.place(tags, 1, notes).ids, [4, 6, null], 'not itself, nor a tag below it');
  assert.match(R.place(tags, 6, notes).text, /"Zinvoice" is at the top now/, 'a parent that is not one of the tags is no parent');
});

test('doubles: by names only, never the tags above or below it', () => {
  const q = R.twin(tags, 2);
  assert.deepEqual(q.ids, [3, 4, 5, 6, null], 'not Ztask above it, nor Zring below it');
  assert.match(q.text, /And this one: "Zcall"/);
  assert.doesNotMatch(q.text, /Ztask|Zring/);
  assert.deepEqual(R.choices(['Zbill', 'None']), ['{"answer": "Zbill"}', '{"answer": "None"}']);
  assert.ok(q.text.concat(R.REPLY).endsWith('Reply as JSON {"answer": ...}.'));
});

test('findings: a move only to a tag it does not stand under; each double once; None says nothing', () => {
  const got = R.findings(tags, [[3, 4], [2, 1], [5, null], [1, 2], [6, 4]], [[5, 6], [6, 5], [2, null], [2, 1], [7, 7]]);
  assert.deepEqual(got.moves, [{ tag: 3, to: 4 }, { tag: 6, to: 4 }], 'Zcall stays under Ztask; Ztask never under Zcall below it');
  assert.deepEqual(got.twins, [[5, 6]]);
});

// pass 2, the properties: made-up properties on the made-up tags above
const props = new Map([
  ['zdue', { ident: 'zdue', title: 'Zdue', type: 'date', range: [] }], ['zduedate', { ident: 'zduedate', title: 'Zdue date', type: 'date', range: [] }],
  ['zamount', { ident: 'zamount', title: 'Zamount', type: 'number', range: [] }], ['zwho', { ident: 'zwho', title: 'Zwho', type: 'node', range: [4] }],
  ['zhid', { ident: 'zhid', title: 'Zhidden', type: 'default', range: [], hidden: true }], ['zplace', { ident: 'zplace', title: 'Zplace', type: 'default', range: [] }],
]);
const given = new Map([[2, ['zdue', 'zamount', 'zhid']], [3, ['zamount']], [4, ['zwho', 'zduedate']]]);

test('a property on the wrong tag: the tag and its bullets, then what each of its properties holds', () => {
  const q = R.fit(tags, 2, props, given, notes);
  assert.match(q.text, /^Someone's notes tagged "Zcall" have these properties:\n- "Zdue" \(a date\)\n- "Zamount" \(a number\)\n\nWhich one/);
  assert.deepEqual(q.names, ['Zdue', 'Zamount', 'None']); assert.deepEqual(q.ids, ['zdue', 'zamount', null]);
  assert.equal(R.fit(tags, 3, props, given, notes), null, 'one property: nothing to ask');
  assert.match(R.fit(tags, 4, props, given, notes).text, /"Zwho" \(holds pages tagged "Zpayment"\)/);
});

test('two names for one property, and the tag its pages should have', () => {
  const q = R.propTwin(props, 'zdue', tags);
  assert.deepEqual(q.ids, ['zduedate', 'zamount', 'zwho', 'zplace', null], 'never itself, nor a hidden one');
  assert.match(q.text, /And this one: "Zdue" \(a date\)/);
  const r = R.range(tags, props, 'zwho', [4], notes);
  assert.match(r.text, /the property "Zwho" is on notes tagged "Zpayment" \(paid \$60 to the plumber\)\. It holds a page, and those pages are tagged "Zpayment" now\./);
  assert.equal(r.names.length, tags.size); assert.ok(!r.names.includes('None'), 'a tag always');
  assert.equal(R.range(tags, props, 'zdue', [2], notes), null, 'not a page');
});

test('what is made of the property answers', () => {
  const f = R.propFindings(props, [[2, 'zamount'], [3, null]], [['zdue', 'zduedate'], ['zduedate', 'zdue'], ['zdue', 'zamount'], ['zplace', null]], [['zwho', 4], ['zwho', 1], ['zwho', 2]], new Map([['zwho', [2]]]));
  assert.deepEqual(f.offs, [{ tag: 2, ident: 'zamount' }]);
  assert.deepEqual(f.twins, [['zdue', 'zduedate']], 'once, and never two of different kinds');
  assert.deepEqual(f.ranges, [{ ident: 'zwho', to: 1 }], 'only a tag it does not hold now, nor one that gives it');
});
