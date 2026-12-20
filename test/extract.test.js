// node --test test/     How many slips apart two words are (core/extract.js), with made-up words.
const test = require('node:test'), assert = require('node:assert/strict');
const { slips } = require('../core/extract.js');

test('two words a slip apart: one letter added, taken, changed or swapped', () => {
  assert.equal(slips('comcast', 'comcast'), 0);
  assert.equal(slips('comcast', 'comcsat'), 1);
  assert.equal(slips('comcast', 'concast'), 1);
  assert.equal(slips('comcast', 'cmocsat'), 2);
});
