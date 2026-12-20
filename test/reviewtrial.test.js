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
});

test('an answer counted as the review would show it', () => {
  const qs = T.questions('money'), find = (kind, about) => qs.find(q => q.kind === kind && q.about === about);
  assert.equal(T.score(find('place', 'Bill payment'), 'Occurrent'), 'caught');
  assert.equal(T.score(find('place', 'Bill payment'), 'None'), 'missed');
  assert.equal(T.score(find('place', 'Company'), 'Organization'), 'quiet', 'where it is now');
  assert.equal(T.score(find('place', 'Company'), 'Occurrent'), 'alarm');
  assert.equal(T.score(find('twin', 'Firm'), 'Company'), 'caught');
  assert.equal(T.score(find('twin', 'Bank'), 'Company'), 'alarm');
  assert.equal(T.score(find('fit', 'Bill payment'), 'Birthday'), 'caught');
  assert.equal(T.score(find('range', 'Bank backed by'), 'Bank'), 'caught');
  assert.equal(T.score(find('range', 'Topic'), 'Call'), 'quiet', 'a tag that gives it says nothing');
  const rows = [{ model: 'A', way: 'plain', kind: 'place', score: 'caught', ms: 1000, about: 'Bill payment', said: 'Occurrent' }, { model: 'A', way: 'plain', kind: 'twin', score: 'alarm', ms: 3000, about: 'Bank', said: 'Company' }];
  const text = T.report(rows, { when: '2026-12-19', version: '0.114.0' });
  assert.match(text, /A, simple notes, the plain way: caught 1 of 1, false alarms 1 of 1, 2\.0 s a question/);
  assert.doesNotMatch(text, /a property on the wrong tag/, 'a kind not asked has no line');
  assert.match(text, /wrong: alarm twin Bank said Company/);
});

test('the harder tree: its size, its plain questions, and how its answers are counted', () => {
  const plan = T.plan(), hard = T.questions('life'), simple = [...T.questions('money'), ...T.questions('home')];
  assert.ok(hard.every(q => q.hard) && simple.every(q => !q.hard));
  assert.equal(plan.length, hard.length, 'the plain way is asked on the harder tree only'); assert.ok(plan.every(p => p.way === 'plain' && p.one.hard));
  const S = T.SETS.life;
  assert.equal(Object.keys(S.tags).length, 65); assert.equal(Object.values(S.props).filter(p => !p[1].length).length, 11);
  const find = (kind, about) => hard.find(q => q.kind === kind && q.about === about);
  assert.equal(T.score(find('place', 'Landlord'), 'Role'), 'caught', 'a role is not a kind of person');
  assert.equal(T.score(find('place', 'Landlord'), 'Person'), 'missed');
  assert.equal(T.score(find('place', 'Loan'), 'Debt'), 'quiet');
  assert.equal(T.score(find('place', 'Loan'), 'Money matter'), 'alarm', 'one step up is a move the review would show');
  assert.equal(T.score(find('twin', 'Hotel'), 'Hotel stay'), 'alarm', 'look-alikes are not doubles');
  assert.equal(T.score(find('twin', 'Journey'), 'Trip'), 'caught');
  assert.equal(T.score(find('fit', 'Hotel'), 'Check-out'), 'caught');
  assert.equal(T.score(find('range', 'Paid with'), 'Bank card'), 'caught');
  assert.equal(T.score(find('range', 'Paid with'), 'Asset'), 'missed');
  assert.equal(find('range', 'Works at'), undefined, 'a property on no tag is not asked what it holds');
  const text = T.report([{ model: 'A', way: 'staged', hard: true, kind: 'place', score: 'caught', ms: 500, about: 'life/Landlord', said: 'Role' }], {});
  assert.match(text, /A, harder notes, in small steps: caught 1 of 1, false alarms 0 of 0/);
});

// a stand-in that knows the key: what it is asked at each step, it answers as the made-up tree should be
const S = require('../core/stagedreview.js');
function knowing(name) {
  const set = T.SETS[name], fixed = Object.fromEntries(Object.entries(set.tags).map(([t, [up]]) => [t, set.moved[t] ? set.moved[t][0] : up]));
  const lineUp = t => { const out = []; let at = t; while (at != null && !out.includes(at)) { out.push(at); at = fixed[at]; } return out; };
  const happens = t => lineUp(t).includes('Occurrent'), pair = (list, a) => list.filter(p => p.includes(a)).map(p => p[0] === a ? p[1] : p[0]);
  return async (text, names, { step, of, to }) => {
    if (step === 'kind') return happens(of) ? S.HAPPEN : S.LAST;
    if (step === 'group') return names.find(n => lineUp(fixed[of]).includes(n)) ?? names.find(n => n.startsWith('Directly')) ?? null;
    if (step === 'weigh') return fixed[of] === to || (set.moved[of] || []).includes(to) ? `Under "${to}"` : names.find(n => n !== `Under "${to}"`);
    if (step === 'double') return names.find(n => pair(set.twins, of).includes(n)) ?? S.NONE;
    if (step === 'both') return pair(set.twins, of).includes(to) ? S.YES : S.NO;
    if (step === 'fit') return set.misfit[of] && names.includes(set.misfit[of]) ? set.misfit[of] : S.NONE;
    if (step === 'own') return names.find(n => /another thing/.test(n) === (set.misfit[of] === to));
    if (step === 'propDouble') return names.find(n => pair(set.propTwins, of).includes(n)) ?? S.NONE;
    if (step === 'sameFact') return pair(set.propTwins, of).includes(to) ? S.YES : S.NO;
    const right = set.ranges[of] ? set.ranges[of][0] : set.props[of][2];
    if (step === 'rangeKind') return happens(right) ? S.HAPPEN : S.LAST;
    if (step === 'rangeGroup') return names.find(n => lineUp(right).includes(n)) ?? names.find(n => n.startsWith('Any')) ?? null;
    if (step === 'rangeWeigh') return (set.ranges[of] || []).includes(to) ? `"${to}"` : S.EITHER;
    throw new Error(`step ${step}`);
  };
}

test('in small steps: an answerer that knows the key finds every planted mistake and raises no false alarm, never shown more than nine choices: the short lists leave no right answer out', async () => {
  for (const name of Object.keys(T.SETS)) {
    const got = await S.staged(T.built(name), knowing(name)), rows = T.rowsOf(name, got, 'Key');
    assert.equal(rows.length, T.questions(name).length, `${name}: every question has its answer`);
    assert.deepEqual(rows.filter(r => r.score === 'missed' || r.score === 'alarm').map(r => `${r.score} ${r.kind} ${r.about} said ${r.said}`), [], name);
    assert.ok(got.most <= 9, `${name}: ${got.most} choices at most`); assert.ok(!got.error);
  }
});

test('in small steps: nothing is suggested on one answer, the choices are few and shuffled the same way every run, and a stop or a failure keeps what was reached', async () => {
  const seen = [], firstOf = async (text, names, about) => { seen.push({ text, names, about }); return names[0]; };
  const one = await S.staged(T.built('money'), firstOf), texts = seen.map(x => x.text), again = [];
  await S.staged(T.built('money'), async (text, names) => { again.push(text); return names[0]; });
  assert.deepEqual(again, texts, 'the same questions in the same order on every run');
  assert.ok(seen.every(x => x.names.length <= 9));
  const place = seen.find(x => x.about.step === 'group');
  assert.match(place.text, /\(holds: "/, 'a group is shown with the tags under it'); assert.match(place.text, /needs its place/);
  // a model that says yes to the first look and no to the second suggests nothing
  const wary = async (text, names, { step }) => step === 'both' || step === 'sameFact' ? S.NO : step === 'weigh' ? names.find(n => !n.includes('Occurrent')) ?? names[0] : step === 'own' ? names.find(n => !/another thing/.test(n)) : step === 'rangeWeigh' ? S.EITHER : names[0];
  const none = await S.staged(T.built('money'), wary);
  assert.ok([...none.twin.values()].every(v => v == null) && [...none.fit.values()].every(v => v == null) && [...none.propTwin.values()].every(v => v == null) && [...none.range.values()].every(v => v == null));
  let n = 0; const cut = await S.staged(T.built('money'), firstOf, { stopped: () => ++n > 30 });
  assert.ok(cut.stopped && !cut.error && cut.place.size < one.place.size, 'stopped early, what was reached is kept');
  const failed = await S.staged(T.built('money'), async () => { throw new Error('no answer'); });
  assert.equal(failed.error, 'no answer');
  assert.ok(T.rowsOf('money', cut, 'A').length < T.questions('money').length, 'what was not reached has no row');
});

test('the name Ollama is asked by: the bare name where it has that or its usual ending, a longer name in full, null where it has none', () => {
  assert.equal(T.held(['inkling-2-mini:latest', 'gemma3:270m'], 'inkling-2-mini'), 'inkling-2-mini');
  assert.equal(T.held(['inkling-2-mini'], 'inkling-2-mini'), 'inkling-2-mini');
  assert.equal(T.held(['gemma3:270m', 'inkling-2-mini:26b-a5b-nvfp4'], 'inkling-2-mini'), 'inkling-2-mini:26b-a5b-nvfp4');
  assert.equal(T.held(['inkling-2-mini-large:latest', 'gemma3:270m'], 'inkling-2-mini'), null);
  assert.equal(T.held([], 'inkling-2-mini'), null);
});

test('the name Ollama is asked by, for a model named with its size: that name, or a copy of that size with a longer ending', () => {
  assert.equal(T.held(['gemma4:12b', 'gemma4:latest'], 'gemma4:12b'), 'gemma4:12b');
  assert.equal(T.held(['gemma4:latest', 'gemma4:12b-nvfp4'], 'gemma4:12b'), 'gemma4:12b-nvfp4');
  assert.equal(T.held(['gemma4:latest', 'gemma4:26b', 'inkling-2-mini:26b-a5b-nvfp4'], 'gemma4:12b'), null);
});

test('the name Ollama is asked by, for a model fetched from Hugging Face: found whatever the case Ollama lists it in', () => {
  const m = 'hf.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF:Q2_0';
  assert.equal(T.held(['hf.co/prism-ml/ternary-bonsai-2.5-27b-gguf:q2_0'], m), m);
  assert.equal(T.held(['bonsai-2:27b', 'gemma4:12b'], m), null);
});
