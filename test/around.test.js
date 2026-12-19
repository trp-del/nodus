// node --test test/     What a bullet's words say of a number, a day or a name (core/around.js), on made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const A = require('../core/around.js');
const note = words => ({ words, day: 0, made: 20261201 });

test('the words give a page by its name (one slip allowed), an amount and a day', () => {
  const names = [{ key: '#Zorbic Energy', name: 'Zorbic Energy' }, { key: '#Vantly', name: 'Vantly' }];
  assert.deepEqual(A.reads(note('paid zorbic enrgy $45.10 due Dec 4'), 'node', names), ['#Zorbic Energy']);
  assert.deepEqual(A.reads(note('paid zorbic enrgy $45.10 due Dec 4'), 'number', []), ['number:45.1']);
  assert.deepEqual(A.reads(note('paid zorbic enrgy $45.10 due Dec 4'), 'date', []), ['d20261204']);
});
test('a number that is part of a day is not an amount', () => {
  assert.deepEqual(A.reads(note('met on Dec 4 for 2 hours'), 'number', []), ['number:2']);
});
test('words are compared plainly', () => {
  assert.equal(A.clean('“Paid” $1,200.50!'), 'paid 1200.5');
  assert.deepEqual(A.tokens('Zorbic,  Mart'), ['zorbic', 'mart']);
});
