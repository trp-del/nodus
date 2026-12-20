/* The review trial: Nemotron and a bigger model asked the review's questions (core/tagreview.js) on made-up notes, with and without
   a line that says what Continuant and Occurrent hold (the owner, 19 December 2026: "is it aware of ontology and the difference
   between occurent and continuant?", then "perhaps we need a bigger model for this", then "yes build the test for my mac but try
   Inkling 2 Mini"). Run from the command palette on the owner's Mac (tend/reviewtrial.js); no note of theirs is read. No Logseq here.
   Two simple made-up trees (Continuant and Occurrent at the top), each with mistakes planted: tags filed in the wrong place (some
   across the line between what lasts and what happens), two names for one tag, a property on the wrong tag, two names for one
   property, and a property whose pages have the wrong tag. And a harder one (the owner, the same day, of the two simple ones:
   "these could be too simple", then showed their own tree and properties): of the size and shape of theirs (65 tags four deep, 75
   properties, eleven of them on no tag), every name made up, with the mistakes a careful reader of an ontology would see: a role
   filed as a kind of person, a part as a kind of the whole, a paper under the happening it is about and a happening under the
   paper, a happening under the thing it happens to, a lasting condition among events, a tag one step too deep; look-alikes that
   are not doubles (a hotel and a stay in it) beside doubles that share no spelling; a property of the stay on the hotel; a
   property that should hold a happening, and one whose pages lie beside the tag it asks for.
     SETS                    the made-up trees, by name; `hard: true` on the harder one
     LEAD                    the line said before every question in the way 'kinds'; RULES: the lines in the way 'rules'
     WAYS                    ['plain', 'kinds', 'rules']; lead(way): what is said first
     questions(set)          -> [{ set, hard, kind: 'place' | 'twin' | 'fit' | 'propTwin' | 'range', about, q: { text, names, ids }, truth }]
     held(has, model)        -> the name to ask Ollama for the model by, among the names it has, or null
     plan()                  -> [{ way, one }]: what a model is asked, in order: the harder tree first (so that a run stopped early
                             still has it), plain, with the line, and with the rules (the rules only where a tag is placed or a
                             property fitted: they say nothing of the rest); then the simple trees, plain and with the line
     score(one, answer)      answer: one of q.names -> 'caught' | 'missed' (where a mistake was planted), 'alarm' | 'quiet' (where none was)
     tally(rows)             rows: [{ model, way, hard, kind, score, ms }] -> { 'model|harder or simple|way': { kind: { caught, planted, alarms, fine }, ms, n } }
     report(rows, info)      the counts in short lines, with each miss and false alarm (made-up names only) */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const R = node ? require('./tagreview.js') : root.PluginDoor.tagReview;
const LEAD = 'In this tree, "Continuant" holds things that last: people, organisations, places, objects, documents and accounts. "Occurrent" holds things that happen: events and activities, each at a time. A thing that lasts belongs under "Continuant", a thing that happens under "Occurrent".\n\n';
const RULES = LEAD + 'In a tag tree, a tag filed under another is a kind of it: every note with the lower tag could have the upper one too. A part of a thing is not a kind of that thing. A role someone plays is not a kind of person. A paper about something that happened is not a kind of happening, and something that happens to a thing is not a kind of that thing.\n\n';
const WAYS = ['plain', 'kinds', 'rules'], lead = way => way === 'rules' ? RULES : way === 'kinds' ? LEAD : '';
/* A tree: tag -> [filed under, [two short notes]]; props: name -> [type, [tags that give it], range tag]; the mistakes planted:
   moved (tag -> the tags it belongs under), twins ([[a, b]]), misfit (tag -> property), ranges (property -> the right tags). */
const SETS = {
  money: {
    tags: {
      'Continuant': [null, []], 'Occurrent': [null, []],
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
      'Credit Card': ['Occurrent', ['Visa ending 4411', 'store card']],
      'Bank Account': ['Continuant', ['joint checking', 'savings at Harbor']],
      'Bill payment': ['Bills', ['paid the water bill $142', 'internet $60 went out']],
      'Communication': ['Occurrent', ['emailed the council', 'chat with the bank']],
      'Call': ['Entity', ['called the dentist about Friday', 'rang Sam back about the car']],
      'Phone call': ['Communication', ['phoned the bank about the card', 'call with mum']],
      'Cancellation': ['Occurrent', ['cancelled Streamly', 'ended the gym membership']],
      'Project': ['Occurrent', ['move to the new flat', 'sort out the pension']],
    },
    props: {
      'Dollar Amount': ['number', ['Bill payment']], 'Completed': ['date', ['Bill payment']], 'Birthday': ['date', ['Bill payment']],
      'Paid on': ['date', ['Cancellation']], 'Charged by': ['node', ['Bills'], 'Organization'], 'Billed by': ['node', ['Credit Card'], 'Organization'],
      'Bill Occurence of': ['node', ['Bill payment'], 'Bill payment'], 'Bank backed by': ['node', ['Bank Account'], 'Person'],
      'Topic': ['node', ['Call'], 'Project'], 'Account No.': ['default', ['Bank Account']], 'Auto-pay': ['checkbox', ['Bills']],
      'Duration': ['number', ['Car']], 'Model': ['default', ['Car']], 'Refund': ['number', ['Cancellation']], 'Phone': ['default', ['Person']],
      'Email': ['default', ['Person']], 'Due date': ['date', ['Project']], 'Status': ['default', ['Project']],
    },
    moved: { 'Bank': ['Organization', 'Company'], 'Person': ['Entity'], 'Tax Return': ['Financial Document'], 'Credit Card': ['Bills', 'Liability', 'Continuant'], 'Bill payment': ['Occurrent'], 'Call': ['Communication'] },
    twins: [['Company', 'Firm'], ['Call', 'Phone call']],
    misfit: { 'Bill payment': 'Birthday', 'Car': 'Duration' },
    propTwins: [['Charged by', 'Billed by'], ['Completed', 'Paid on']],
    ranges: { 'Bill Occurence of': ['Bills'], 'Bank backed by': ['Organization', 'Bank', 'Company'] },
  },
  home: {
    tags: {
      'Continuant': [null, []], 'Occurrent': [null, []],
      'Entity': ['Continuant', ['Dr Park', 'the bike']],
      'Person': ['Entity', ['Dr Park', 'Aunt Rita']],
      'Place': ['Entity', ['the gym on Fifth', 'Luigi’s']],
      'Restaurant': ['Activity', ['the new Thai place on Main St', 'Luigi’s, the gnocchi']],
      'Gym': ['Place', ['Fifth Street Fitness', 'the pool at the rec centre']],
      'Object': ['Entity', ['the bike', 'the good kitchen knife']],
      'Book': ['Object', ['Piranesi', 'The Overstory']],
      'Novel': ['Object', ['Tomorrow and Tomorrow', 'Klara and the Sun']],
      'Medication': ['Event', ['vitamin D 1000iu', 'the inhaler']],
      'Activity': ['Occurrent', ['learning the ukulele', 'sketching on Sundays']],
      'Workout': ['Activity', ['45 min weights, legs', 'yoga class at the gym']],
      'Run': ['Object', ['5k along the river', 'interval run 6x400']],
      'Jog': ['Activity', ['easy jog round the park', 'jogged to the shops']],
      'Meal': ['Activity', ['lentil soup for dinner', 'brunch with Rita']],
      'Event': ['Occurrent', ['school concert', 'Rita’s birthday party']],
      'Doctor visit': ['Person', ['GP about the cough', 'blood test results back']],
      'Birthday party': ['Event', ['Rita’s 60th', 'Sam’s party at the park']],
      'Renovation': ['Occurrent', ['retile the bathroom', 'new kitchen cabinets']],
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
  life: {
    hard: true,
    tags: {
      'Continuant': [null, []], 'Occurrent': [null, []],
      'Thing': ['Continuant', ['the grey laptop', 'Dana Whitlock']],
      'Person': ['Thing', ['Dana Whitlock', 'Uncle Joss']],
      'Landlord': ['Person', ['landlord of the Elm Street flat', 'the old landlord in Leeds, kept the deposit']],
      'Device': ['Thing', ['the grey laptop', 'old phone in the drawer']],
      'Vehicle': ['Thing', ['the blue estate car', 'the cargo bike']],
      'Engine': ['Vehicle', ['1.6 litre diesel in the estate', 'replacement motor for the cargo bike']],
      'Part': ['Thing', ['spare charger', 'left pedal']],
      'Battery': ['Part', ['laptop battery, 61 Wh', 'the car’s 12 V battery']],
      'Clinic': ['Thing', ['Marlow Road Surgery', 'the physio practice on Quay Street']],
      'Role': ['Continuant', ['tenant of the Elm Street flat', 'customer of Brightside Energy']],
      'Tenant': ['Role', ['tenant at 14 Elm Street since 2021', 'subtenant for the summer']],
      'Customer': ['Role', ['customer of Brightside Energy', 'member no. 5521 at the co-op']],
      'Money matter': ['Continuant', ['the joint account', 'what is owed on the car']],
      'Asset': ['Money matter', ['the joint account', 'shares in Tidewater']],
      'Savings pot': ['Asset', ['holiday pot', 'rainy day fund']],
      'Debt': ['Money matter', ['what is owed on the car', 'student loan balance']],
      'Loan': ['Debt', ['car loan from Harbour Bank', 'loan from Uncle Joss']],
      'Bank card': ['Money matter', ['debit card ending 2208', 'the travel credit card']],
      'Record': ['Continuant', ['boiler manual', 'login for the council site']],
      'Document': ['Record', ['boiler manual', 'signed tenancy agreement']],
      'Contract': ['Document', ['tenancy agreement for Elm Street', 'phone contract, 24 months']],
      'Tax Return': ['Document', ['2025 return, PDF copy', 'amended return for 2024']],
      'Tax filing': ['Document', ['filed the 2025 return online on 12 Jan', 'sent the amendment by post']],
      'Login': ['Record', ['login for the council site', 'energy account username']],
      'Organization': ['Continuant', ['Brightside Energy', 'Harbour Bank']],
      'Company': ['Organization', ['Brightside Energy', 'Harbour Bank']],
      'Airline': ['Company', ['Northerly Air', 'Kestrel Airways']],
      'Charity': ['Company', ['Riverside Food Bank', 'the hospice shop trust']],
      'Public office': ['Organization', ['the council tax office', 'passport office']],
      'School': ['Organization', ['Hollins Primary', 'the evening college']],
      'Place': ['Continuant', ['14 Elm Street', 'Lisbon']],
      'City': ['Place', ['Lisbon', 'Leeds']],
      'Hotel': ['Place', ['Hotel Miradouro', 'the Station Inn']],
      'Flat': ['Place', ['14 Elm Street, top floor', 'the Leeds flat']],
      'Apartment': ['Place', ['Aunt Bea’s apartment in Porto', 'the rented apartment by the harbour']],
      'Plan': ['Continuant', ['phone plan, 20 GB', 'home insurance cover']],
      'Subscription': ['Plan', ['Streamly, monthly', 'the weekly veg box']],
      'Renewal': ['Subscription', ['Streamly renewed 3 March, £8.99', 'veg box renewed for another quarter']],
      'Condition': ['Continuant', ['bad left knee', 'short-sightedness']],
      'Injury': ['Condition', ['sprained ankle from the hike', 'cut on the thumb']],
      'Communication': ['Occurrent', ['emailed the council', 'chat with the bank']],
      'Call': ['Communication', ['called the surgery about Friday', 'rang Dana back']],
      'Correspondence': ['Communication', ['wrote to the landlord about the boiler', 'reply from the council']],
      'Money event': ['Occurrent', ['paid the gas bill', 'bought the cargo bike']],
      'Payment': ['Money event', ['paid the gas bill £61', 'loan instalment went out']],
      'Purchase': ['Money event', ['bought the cargo bike', 'ordered a new kettle']],
      'Receipt': ['Purchase', ['receipt for the kettle, in the drawer', 'emailed receipt from the bike shop']],
      'Refund': ['Money event', ['£40 back for the broken kettle', 'deposit returned']],
      'Travel': ['Occurrent', ['week in Lisbon', 'train to Leeds']],
      'Flight': ['Travel', ['NA 412 to Lisbon', 'the early flight home']],
      'Hotel stay': ['Travel', ['three nights at Hotel Miradouro', 'one night at the Station Inn']],
      'Trip': ['Travel', ['week in Lisbon in May', 'weekend in Leeds']],
      'Journey': ['Travel', ['four days in Porto with Bea', 'long weekend away in the Lakes']],
      'Health event': ['Occurrent', ['saw the GP about the knee', 'hay fever flared up']],
      'Doctor visit': ['Health event', ['saw the GP about the knee', 'blood test at the surgery']],
      'GP appointment': ['Health event', ['appointment with Dr Lind, 9:40', 'follow-up at the surgery']],
      'Flare-up': ['Health event', ['knee swelled after the run', 'hay fever bad all week']],
      'Allergy': ['Health event', ['allergic to penicillin', 'hay fever, grass pollen']],
      'Work': ['Occurrent', ['kitchen refit', 'quarterly review']],
      'Project': ['Work', ['kitchen refit', 'sort out the pension']],
      'Meeting': ['Work', ['quarterly review with Sam', 'call-in with the builders']],
      'Cancellation': ['Occurrent', ['cancelled Streamly', 'ended the gym membership']],
      'Warranty': ['Occurrent', ['two-year warranty on the kettle', 'extended cover for the laptop']],
    },
    props: {
      'Paid on': ['date', ['Payment']], 'Paid with': ['node', ['Payment'], 'Asset'], 'Payee': ['node', ['Payment'], 'Organization'], 'Instalment': ['default', ['Payment']],
      'Paid to': ['node', ['Purchase'], 'Organization'], 'Order no.': ['default', ['Purchase']], 'Price': ['number', ['Purchase']],
      'Cost': ['number', ['Device']], 'Serial no.': ['default', ['Device']], 'Bought': ['date', ['Device']],
      'Refund amount': ['number', ['Refund']], 'Refunded on': ['date', ['Refund']],
      'Departed from': ['node', ['Flight'], 'Place'], 'Arrived at': ['node', ['Flight'], 'Place'], 'Flight no.': ['default', ['Flight']],
      'Seat': ['default', ['Airline']], 'Website': ['url', ['Airline']], 'Loyalty no.': ['default', ['Airline']],
      'Address': ['default', ['Hotel']], 'Stars': ['number', ['Hotel']], 'Check-out': ['date', ['Hotel']],
      'Stayed at': ['node', ['Hotel stay'], 'City'], 'Check-in': ['date', ['Hotel stay']], 'Nights': ['number', ['Hotel stay']],
      'Seen by': ['node', ['Doctor visit'], 'Person'], 'Outcome': ['default', ['Doctor visit']],
      'Booked for': ['date', ['GP appointment']], 'Surgery': ['node', ['GP appointment'], 'Clinic'],
      'Flare-up of': ['node', ['Flare-up'], 'Health event'], 'Severity': ['number', ['Flare-up']],
      'Since': ['date', ['Condition']], 'Triggered by': ['default', ['Condition']],
      'Renews on': ['date', ['Subscription']], 'Monthly fee': ['number', ['Subscription']], 'Provider': ['node', ['Subscription'], 'Organization'],
      'Renewal of': ['node', ['Renewal'], 'Subscription'], 'Renewed for': ['default', ['Renewal']],
      'Lender': ['node', ['Loan'], 'Organization'], 'Interest rate': ['number', ['Loan']], 'Balance': ['number', ['Loan']],
      'Tax year': ['default', ['Tax Return']], 'Filed on': ['date', ['Tax filing']], 'Return filed': ['node', ['Tax filing'], 'Tax Return'],
      'Attended by': ['node', ['Meeting'], 'Person'], 'Agenda': ['default', ['Meeting']],
      'Deadline': ['date', ['Project']], 'Status': ['default', ['Project']],
      'Phone': ['default', ['Person', 'Clinic']], 'Employer': ['node', ['Person'], 'Organization'], 'Born': ['date', ['Person']],
      'Rents out': ['node', ['Landlord'], 'Place'], 'Signed on': ['date', ['Contract']], 'Parties': ['default', ['Contract']],
      'Receipt for': ['node', ['Receipt'], 'Document'], 'Kept in': ['default', ['Receipt']],
      'Plate': ['default', ['Vehicle']], 'Mileage': ['number', ['Vehicle']], 'Opening hours': ['default', ['Clinic']],
      'Call with': ['node', ['Call'], 'Person'], 'Lasted': ['number', ['Call']],
      'Written to': ['node', ['Correspondence'], 'Person'], 'Sent on': ['date', ['Correspondence']],
      'Cancelled on': ['date', ['Cancellation']], 'Reason': ['default', ['Cancellation']],
      'Due': ['date', []], 'Note': ['default', []], 'Notes': ['default', []], 'Works at': ['node', [], 'Organization'], 'Related to': ['node', []], 'Part of': ['node', []],
      'Map': ['url', []], 'Reference': ['default', []], 'Expires': ['date', []], 'Position': ['default', []], 'Checked': ['checkbox', []],
    },
    moved: { 'Landlord': ['Role'], 'Engine': ['Part'], 'Clinic': ['Organization', 'Place', 'Company'], 'Tax filing': ['Occurrent', 'Money event', 'Work'], 'Charity': ['Organization'],
      'Renewal': ['Occurrent', 'Money event'], 'Receipt': ['Document', 'Record'], 'Allergy': ['Condition'], 'Warranty': ['Document', 'Record', 'Plan', 'Continuant'] },
    twins: [['Flat', 'Apartment'], ['Trip', 'Journey'], ['Doctor visit', 'GP appointment']],
    misfit: { 'Airline': 'Seat', 'Hotel': 'Check-out' },
    propTwins: [['Price', 'Cost'], ['Deadline', 'Due'], ['Employer', 'Works at'], ['Note', 'Notes'], ['Payee', 'Paid to']],
    ranges: { 'Paid with': ['Money matter', 'Bank card'], 'Receipt for': ['Purchase', 'Payment', 'Money event'], 'Flare-up of': ['Condition', 'Allergy', 'Injury'], 'Stayed at': ['Hotel'] },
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
  const S = SETS[set], hard = !!S.hard, { tags, props, given, notes } = built(set), out = [], on = new Map();
  for (const [t, idents] of given) for (const i of idents) (on.get(i) || on.set(i, []).get(i)).push(t);
  for (const id of tags.keys()) {
    out.push({ set, hard, kind: 'place', about: id, q: R.place(tags, id, notes), truth: S.moved[id] || null, now: tags.get(id).parents[0] ?? null, below: [...tags.keys()].filter(o => o !== id && R.findings(tags, [[id, o]], []).moves.length === 0) });
    out.push({ set, hard, kind: 'twin', about: id, q: R.twin(tags, id), truth: pairOf(S.twins, id) });
  }
  for (const id of tags.keys()) { const q = R.fit(tags, id, props, given, notes); if (q) out.push({ set, hard, kind: 'fit', about: id, q, truth: S.misfit[id] || null }); }
  for (const ident of props.keys()) out.push({ set, hard, kind: 'propTwin', about: ident, q: R.propTwin(props, ident, tags), truth: pairOf(S.propTwins, ident) });
  for (const ident of props.keys()) { const q = R.range(tags, props, ident, on.get(ident), notes); if (q) out.push({ set, hard, kind: 'range', about: ident, q, truth: S.ranges[ident] || null, now: props.get(ident).range, on: on.get(ident) || [] }); }
  return out;
}
function plan() {
  const names = Object.keys(SETS), of = pick => names.filter(n => !!SETS[n].hard === pick).flatMap(questions), harder = of(true), simple = of(false), out = [];
  for (const way of WAYS) for (const one of harder) if (way !== 'rules' || one.kind === 'place' || one.kind === 'fit') out.push({ way, one });
  for (const way of WAYS) if (way !== 'rules') for (const one of simple) out.push({ way, one });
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
    const k = `${r.model}|${r.hard ? 'harder' : 'simple'}|${r.way}`, one = out[k] || (out[k] = { ms: 0, n: 0, ...Object.fromEntries(KINDS.map(x => [x, { caught: 0, planted: 0, alarms: 0, fine: 0 }])) });
    const c = one[r.kind]; one.ms += r.ms || 0; one.n++;
    if (r.score === 'caught' || r.score === 'missed') { c.planted++; if (r.score === 'caught') c.caught++; } else { c.fine++; if (r.score === 'alarm') c.alarms++; }
  }
  return out;
}
const WORDS = { place: 'where a tag belongs', twin: 'two names for one tag', fit: 'a property on the wrong tag', propTwin: 'two names for one property', range: 'what a property’s pages are tagged' };
const SAID = { plain: 'plain', kinds: 'told what Continuant and Occurrent hold', rules: 'told the rules of a tag tree too' };
function report(rows, info = {}) {
  const t = tally(rows), lines = [`Review trial, ${info.when || ''}, plugin ${info.version || '?'}. Made-up notes only.`];
  if (info.lines) lines.push(...info.lines);
  for (const [k, one] of Object.entries(t)) {
    const [model, group, way] = k.split('|'), all = KINDS.reduce((a, x) => ({ caught: a.caught + one[x].caught, planted: a.planted + one[x].planted, alarms: a.alarms + one[x].alarms, fine: a.fine + one[x].fine }), { caught: 0, planted: 0, alarms: 0, fine: 0 });
    lines.push('', `${model}, ${group} notes, ${SAID[way] || way}: caught ${all.caught} of ${all.planted}, false alarms ${all.alarms} of ${all.fine}, ${(one.ms / Math.max(1, one.n) / 1000).toFixed(1)} s a question`);
    for (const x of KINDS) if (one[x].planted + one[x].fine) lines.push(`  ${WORDS[x]}: caught ${one[x].caught} of ${one[x].planted}, false alarms ${one[x].alarms} of ${one[x].fine}`);
    const wrong = rows.filter(r => `${r.model}|${r.hard ? 'harder' : 'simple'}|${r.way}` === k && (r.score === 'missed' || r.score === 'alarm'));
    if (wrong.length) lines.push(`  wrong: ${wrong.map(r => `${r.score === 'missed' ? 'missed' : 'alarm'} ${r.kind} ${r.about} said ${r.said ?? '?'}`).join('; ')}`);
  }
  return lines.join('\n');
}
// the name to ask Ollama for `model` by, among the names it `has`: the bare name where it has that or its usual ending
// (":latest"), else the first copy with another ending, asked for in full (by the bare name Ollama says it has no such model);
// null where it has none
function held(has, model) {
  if (has.includes(model) || has.includes(`${model}:latest`)) return model;
  return has.find(name => name.startsWith(`${model}:`)) || null;
}
const api = { SETS, LEAD, RULES, WAYS, KINDS, lead, questions, plan, held, score, tally, report };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).reviewTrial = api;
})(typeof window !== 'undefined' ? window : globalThis);
