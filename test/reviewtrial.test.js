// node --test test/     The review trial's made-up notes, its questions and how an answer is counted (core/reviewtrial.js).
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../core/reviewtrial.js');

test('the made-up trees hold together: every tag filed under one of them, every planted mistake names what is there', () => {
  for (const [name, S] of Object.entries(T.SETS)) {
    const tags = Object.keys(S.tags), props = Object.keys(S.props);
    for (const [t, [under]] of Object.entries(S.tags)) assert.ok(under === null || tags.includes(under), `${name}: ${t} under ${under}`);
    for (const [p, [, on, range]] of Object.entries(S.props)) { for (const t of on) assert.ok(tags.includes(t), `${name}: ${p} on ${t}`); if (range) assert.ok(tags.includes(range), `${name}: ${p} holds ${range}`); }
    for (const [t, to] of Object.entries(S.moved)) { assert.ok(tags.includes(t)); for (const x of to) assert.ok(tags.includes(x), `${name}: ${t} to ${x}`); }
    for (const pair of [...S.twins]) for (const t of pair) assert.ok(tags.includes(t));
    for (const pair of S.propTwins) for (const p of pair) assert.ok(props.includes(p));
    for (const [t, p] of Object.entries(S.misfit)) if (p) assert.ok(S.props[p][1].includes(t), `${name}: ${p} is on ${t}`);
    for (const [p, to] of Object.entries(S.ranges)) { assert.equal(S.props[p][0], 'node'); for (const x of to) assert.ok(tags.includes(x)); }
  }
});

test('the questions: every tag asked where it belongs and whether it is another, every planted mistake asked about', () => {
  const qs = T.questions('money'), of = kind => qs.filter(q => q.kind === kind);
  assert.equal(of('place').length, Object.keys(T.SETS.money.tags).length);
  assert.equal(of('twin').length, Object.keys(T.SETS.money.tags).length);
  assert.equal(of('propTwin').length, Object.keys(T.SETS.money.props).length);
  for (const t of Object.keys(T.SETS.money.misfit)) assert.ok(of('fit').some(q => q.about === t && q.q.names.includes(T.SETS.money.misfit[t])), `fit ${t}`);
  for (const p of Object.keys(T.SETS.money.ranges)) assert.ok(of('range').some(q => q.about === p), `range ${p}`);
  for (const set of Object.keys(T.SETS)) for (const q of T.questions(set)) {
    const right = q.kind === 'place' || q.kind === 'range' ? q.truth || [] : q.kind === 'fit' ? [q.truth].filter(Boolean) : q.truth;
    if (right.length) assert.ok(right.some(to => q.q.names.includes(to)), `${set}: ${q.kind} ${q.about} may be answered ${right.join(' or ')}`);
  }
  assert.ok(T.LEAD.includes('"Continuant"') && T.LEAD.includes('"Occurent"'));
});

test('an answer counted as the review would show it', () => {
  const qs = T.questions('money'), find = (kind, about) => qs.find(q => q.kind === kind && q.about === about);
  assert.equal(T.score(find('place', 'Bill payment'), 'Occurent'), 'caught');
  assert.equal(T.score(find('place', 'Bill payment'), 'None'), 'missed');
  assert.equal(T.score(find('place', 'Company'), 'Organization'), 'quiet', 'where it is now');
  assert.equal(T.score(find('place', 'Company'), 'Occurent'), 'alarm');
  assert.equal(T.score(find('twin', 'Firm'), 'Company'), 'caught');
  assert.equal(T.score(find('twin', 'Bank'), 'Company'), 'alarm');
  assert.equal(T.score(find('fit', 'Bill payment'), 'Birthday'), 'caught');
  assert.equal(T.score(find('range', 'Bank backed by'), 'Bank'), 'caught');
  assert.equal(T.score(find('range', 'Topic'), 'Call'), 'quiet', 'a tag that gives it says nothing');
  const rows = [{ model: 'A', way: 'plain', kind: 'place', score: 'caught', ms: 1000, about: 'Bill payment', said: 'Occurent' }, { model: 'A', way: 'plain', kind: 'twin', score: 'alarm', ms: 3000, about: 'Bank', said: 'Company' }];
  const text = T.report(rows, { when: '2026-12-19', version: '0.114.0' });
  assert.match(text, /A, plain: caught 1 of 1, false alarms 1 of 1, 2\.0 s a question/);
  assert.match(text, /wrong: alarm twin Bank said Company/);
});
