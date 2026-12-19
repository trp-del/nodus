/* The review trial: Nemotron and a bigger model asked the review's questions (core/tagreview.js) on made-up notes, with and without
   a line that says what Continuant and Occurent hold (the owner, 19 December 2026: "is it aware of ontology and the difference
   between occurent and continuant?", then "perhaps we need a bigger model for this", then "yes build the test for my mac but try
   Inkling 2 Mini"). Run from the command palette on the owner's Mac (beside/reviewtrial.js); no note of theirs is read. No Logseq here.
   Two made-up trees shaped like the owner's (Continuant and Occurent at the top), each with mistakes planted: tags filed in the
   wrong place (some across the line between what lasts and what happens), two names for one tag, a property on the wrong tag,
   two names for one property, and a property whose pages have the wrong tag.
     SETS                    the two made-up trees, by name
     LEAD                    the line said before every question in the way 'kinds'
     WAYS                    ['plain', 'kinds']
     questions(set)          -> [{ set, kind: 'place' | 'twin' | 'fit' | 'propTwin' | 'range', about, q: { text, names, ids }, truth }]
     score(one, answer)      answer: one of q.names -> 'caught' | 'missed' (where a mistake was planted), 'alarm' | 'quiet' (where none was)
     tally(rows)             rows: [{ model, way, kind, score, ms }] -> { 'model|way': { kind: { caught, planted, alarms, fine }, ms, n } }
     report(rows, info)      the counts in short lines, with each miss and false alarm (made-up names only) */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const R = node ? require('./tagreview.js') : root.PluginDoor.tagReview;
const LEAD = 'In this tree, "Continuant" holds things that last: people, organisations, places, objects, documents and accounts. "Occurent" holds things that happen: events and activities, each at a time. A thing that lasts belongs under "Continuant", a thing that happens under "Occurent".\n\n';
const WAYS = ['plain', 'kinds'];
/* A tree: tag -> [filed under, [two short notes]]; props: name -> [type, [tags that give it], range tag]; the mistakes planted:
   moved (tag -> the tags it belongs under), twins ([[a, b]]), misfit (tag -> property), ranges (property -> the right tags). */
const SETS = {
  money: {
    tags: {
      'Continuant': [null, []], 'Occurent': [null, []],
      'Entity': ['Continuant', ['Northwind Bank', 'Alex Rivera']],
      'Organization': ['Entity', ['City of Springfield', 'Launchpad Labs']],
      'Company': ['Organization', ['Bright Utilities', 'Metro Water']],
      'Firm': ['Organization', ['Ridgeway Motors', 'Sentinel Alarms']],
      'Insurance Company': ['Company', ['Evergreen Insurance', 'Summit Mutual']],
      'Bank': ['Information', ['Northwind Bank', 'Harbor Credit Union']],
      'Person': ['Communication', ['Alex Rivera', 'Sam Chen']],
      'Car': ['Entity', ['Family Hatchback', 'the old van']],
      'Information': ['Continuant', ['wifi password list', 'warranty card for the fridge']],
      'Financial Document': ['Information', ['2025 bank statement', 'mortgage statement']],
      'Pay slip': ['Financial Document', ['pay slip for March', 'bonus pay slip']],
      'Tax Return': ['Liability', ['2025 tax return', 'amended return for 2024']],
      'Liability': ['Continuant', ['car loan', 'what is owed on the card']],
      'Bills': ['Liability', ['water bill account', 'internet plan']],
      'Credit Card': ['Occurent', ['Visa ending 4411', 'store card']],
      'Bank Account': ['Continuant', ['joint checking', 'savings at Harbor']],
      'Bill payment': ['Bills', ['paid the water bill $142', 'internet $60 went out']],
      'Communication': ['Occurent', ['emailed the council', 'chat with the bank']],
      'Call': ['Entity', ['called the dentist about Friday', 'rang Sam back about the car']],
      'Phone call': ['Communication', ['phoned the bank about the card', 'call with mum']],
      'Cancellation': ['Occurent', ['cancelled Streamly', 'ended the gym membership']],
      'Project': ['Occurent', ['move to the new flat', 'sort out the pension']],
    },
    props: {
      'Dollar Amount': ['number', ['Bill payment']], 'Completed': ['date', ['Bill payment']], 'Birthday': ['date', ['Bill payment']],
      'Paid on': ['date', ['Cancellation']], 'Charged by': ['node', ['Bills'], 'Organization'], 'Billed by': ['node', ['Credit Card'], 'Organization'],
      'Bill Occurence of': ['node', ['Bill payment'], 'Bill payment'], 'Bank backed by': ['node', ['Bank Account'], 'Person'],
      'Topic': ['node', ['Call'], 'Project'], 'Account No.': ['default', ['Bank Account']], 'Auto-pay': ['checkbox', ['Bills']],
      'Duration': ['number', ['Car']], 'Model': ['default', ['Car']], 'Refund': ['number', ['Cancellation']], 'Phone': ['default', ['Person']],
      'Email': ['default', ['Person']], 'Due date': ['date', ['Project']], 'Status': ['default', ['Project']],
    },
    moved: { 'Bank': ['Organization', 'Company'], 'Person': ['Entity'], 'Tax Return': ['Financial Document'], 'Credit Card': ['Bills', 'Liability', 'Continuant'], 'Bill payment': ['Occurent'], 'Call': ['Communication'] },
    twins: [['Company', 'Firm'], ['Call', 'Phone call']],
    misfit: { 'Bill payment': 'Birthday', 'Car': 'Duration' },
    propTwins: [['Charged by', 'Billed by'], ['Completed', 'Paid on']],
    ranges: { 'Bill Occurence of': ['Bills'], 'Bank backed by': ['Organization', 'Bank', 'Company'] },
  },
  home: {
    tags: {
      'Continuant': [null, []], 'Occurent': [null, []],
      'Entity': ['Continuant', ['Dr Park', 'the bike']],
      'Person': ['Entity', ['Dr Park', 'Aunt Rita']],
      'Place': ['Entity', ['the gym on Fifth', 'Luigi’s']],
      'Restaurant': ['Activity', ['the new Thai place on Main St', 'Luigi’s, the gnocchi']],
      'Gym': ['Place', ['Fifth Street Fitness', 'the pool at the rec centre']],
      'Object': ['Entity', ['the bike', 'the good kitchen knife']],
      'Book': ['Object', ['Piranesi', 'The Overstory']],
      'Novel': ['Object', ['Tomorrow and Tomorrow', 'Klara and the Sun']],
      'Medication': ['Event', ['vitamin D 1000iu', 'the inhaler']],
      'Activity': ['Occurent', ['learning the ukulele', 'sketching on Sundays']],
      'Workout': ['Activity', ['45 min weights, legs', 'yoga class at the gym']],
      'Run': ['Object', ['5k along the river', 'interval run 6x400']],
      'Jog': ['Activity', ['easy jog round the park', 'jogged to the shops']],
      'Meal': ['Activity', ['lentil soup for dinner', 'brunch with Rita']],
      'Event': ['Occurent', ['school concert', 'Rita’s birthday party']],
      'Doctor visit': ['Person', ['GP about the cough', 'blood test results back']],
      'Birthday party': ['Event', ['Rita’s 60th', 'Sam’s party at the park']],
      'Renovation': ['Occurent', ['retile the bathroom', 'new kitchen cabinets']],
    },
    props: {
      'Author': ['node', ['Book'], 'Person'], 'Writer': ['node', ['Novel'], 'Person'], 'Rating': ['number', ['Book']], 'Score': ['number', ['Novel']],
      'Address': ['default', ['Place']], 'Opening hours': ['default', ['Gym']], 'Duration': ['number', ['Workout']], 'Length': ['number', ['Jog']],
      'Pages': ['number', ['Workout']], 'Distance': ['number', ['Run']], 'Calories': ['number', ['Meal']], 'Dose': ['default', ['Medication']],
      'Prescribed by': ['node', ['Medication'], 'Restaurant'], 'Held at': ['node', ['Birthday party'], 'Person'], 'Doctor': ['node', ['Doctor visit'], 'Person'],
      'Budget': ['number', ['Renovation']], 'Room': ['default', ['Renovation']], 'Birthday': ['date', ['Person']], 'Phone': ['default', ['Person']],
    },
    moved: { 'Restaurant': ['Place'], 'Medication': ['Object'], 'Run': ['Activity', 'Workout'], 'Doctor visit': ['Event'] },
    twins: [['Book', 'Novel'], ['Run', 'Jog']],
    misfit: { 'Workout': 'Pages', 'Person': null },
    propTwins: [['Author', 'Writer'], ['Rating', 'Score'], ['Duration', 'Length']],
    ranges: { 'Prescribed by': ['Person'], 'Held at': ['Place', 'Restaurant'] },
  },
};
// a set as the review reads a graph: tags Map id -> { id, title, parents }, props Map ident -> { ident, title, type, range },
// given Map tag id -> [ident], notes Map tag id -> [words]; ids are the names, as nothing here is in a graph
function built(set) {
  const S = SETS[set], tags = new Map(), props = new Map(), given = new Map(), notes = new Map();
  for (const [title, [under, said]] of Object.entries(S.tags)) { tags.set(title, { id: title, title, parents: under ? [under] : [] }); notes.set(title, said); }
  for (const [title, [type, on, range]] of Object.entries(S.props)) {
    props.set(title, { ident: title, title, type, range: range ? [range] : [] });
    for (const t of on) (given.get(t) || given.set(t, []).get(t)).push(title);
  }
  return { tags, props, given, notes };
}
const pairOf = (list, a) => list.filter(p => p.includes(a)).map(p => p[0] === a ? p[1] : p[0]);
function questions(set) {
  const S = SETS[set], { tags, props, given, notes } = built(set), out = [], on = new Map();
  for (const [t, idents] of given) for (const i of idents) (on.get(i) || on.set(i, []).get(i)).push(t);
  for (const id of tags.keys()) {
    out.push({ set, kind: 'place', about: id, q: R.place(tags, id, notes), truth: S.moved[id] || null, now: tags.get(id).parents[0] ?? null, below: [...tags.keys()].filter(o => o !== id && R.findings(tags, [[id, o]], []).moves.length === 0) });
    out.push({ set, kind: 'twin', about: id, q: R.twin(tags, id), truth: pairOf(S.twins, id) });
  }
  for (const id of tags.keys()) { const q = R.fit(tags, id, props, given, notes); if (q) out.push({ set, kind: 'fit', about: id, q, truth: S.misfit[id] || null }); }
  for (const ident of props.keys()) out.push({ set, kind: 'propTwin', about: ident, q: R.propTwin(props, ident, tags), truth: pairOf(S.propTwins, ident) });
  for (const ident of props.keys()) { const q = R.range(tags, props, ident, on.get(ident), notes); if (q) out.push({ set, kind: 'range', about: ident, q, truth: S.ranges[ident] || null, now: props.get(ident).range, on: on.get(ident) || [] }); }
  return out;
}
// as the review would show it: a place that is no move, a double of the wrong kind, a range it holds or a tag that gives it, says nothing
function score(one, answer) {
  const said = answer == null || answer === R.NONE ? null : answer;
  if (one.kind === 'place') { const flags = said != null && said !== one.now && !one.below.includes(said); return one.truth ? (flags && one.truth.includes(said) ? 'caught' : 'missed') : (flags ? 'alarm' : 'quiet'); }
  if (one.kind === 'range') { const flags = said != null && !one.now.includes(said) && !one.on.includes(said); return one.truth ? (flags && one.truth.includes(said) ? 'caught' : 'missed') : (flags ? 'alarm' : 'quiet'); }
  if (one.kind === 'fit') return one.truth ? (said === one.truth ? 'caught' : 'missed') : (said != null ? 'alarm' : 'quiet');
  return one.truth.length ? (one.truth.includes(said) ? 'caught' : 'missed') : (said != null ? 'alarm' : 'quiet');   // twin, propTwin
}
const KINDS = ['place', 'twin', 'fit', 'propTwin', 'range'];
function tally(rows) {
  const out = {};
  for (const r of rows) {
    const k = `${r.model}|${r.way}`, one = out[k] || (out[k] = { ms: 0, n: 0, ...Object.fromEntries(KINDS.map(x => [x, { caught: 0, planted: 0, alarms: 0, fine: 0 }])) });
    const c = one[r.kind]; one.ms += r.ms || 0; one.n++;
    if (r.score === 'caught' || r.score === 'missed') { c.planted++; if (r.score === 'caught') c.caught++; } else { c.fine++; if (r.score === 'alarm') c.alarms++; }
  }
  return out;
}
const WORDS = { place: 'where a tag belongs', twin: 'two names for one tag', fit: 'a property on the wrong tag', propTwin: 'two names for one property', range: 'what a property’s pages are tagged' };
function report(rows, info = {}) {
  const t = tally(rows), lines = [`Review trial, ${info.when || ''}, plugin ${info.version || '?'}. Made-up notes only.`];
  if (info.lines) lines.push(...info.lines);
  for (const [k, one] of Object.entries(t)) {
    const [model, way] = k.split('|'), all = KINDS.reduce((a, x) => ({ caught: a.caught + one[x].caught, planted: a.planted + one[x].planted, alarms: a.alarms + one[x].alarms, fine: a.fine + one[x].fine }), { caught: 0, planted: 0, alarms: 0, fine: 0 });
    lines.push('', `${model}, ${way === 'kinds' ? 'told what Continuant and Occurent hold' : 'plain'}: caught ${all.caught} of ${all.planted}, false alarms ${all.alarms} of ${all.fine}, ${(one.ms / Math.max(1, one.n) / 1000).toFixed(1)} s a question`);
    for (const x of KINDS) lines.push(`  ${WORDS[x]}: caught ${one[x].caught} of ${one[x].planted}, false alarms ${one[x].alarms} of ${one[x].fine}`);
    const wrong = rows.filter(r => `${r.model}|${r.way}` === k && (r.score === 'missed' || r.score === 'alarm'));
    if (wrong.length) lines.push(`  wrong: ${wrong.map(r => `${r.score === 'missed' ? 'missed' : 'alarm'} ${r.kind} ${r.about} said ${r.said ?? '?'}`).join('; ')}`);
  }
  return lines.join('\n');
}
const api = { SETS, LEAD, WAYS, KINDS, questions, score, tally, report };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).reviewTrial = api;
})(typeof window !== 'undefined' ? window : globalThis);
