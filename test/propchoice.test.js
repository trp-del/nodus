// What the model is asked for a tagged bullet's empty properties, and what is let stand of its answer (core/propchoice.js), with made-up notes.
const test = require('node:test'), assert = require('node:assert/strict');
const P = require('../core/propchoice.js');
const TODAY = 20261221;
const props = [
  { ident: 'amount', title: 'Amount', kind: 'number' }, { ident: 'date', title: 'Date', kind: 'day' },
  { ident: 'payee', title: 'Payee', kind: 'name' }, { ident: 'source', title: 'Payment source', kind: 'name' },
  { ident: 'outcome', title: 'Outcome', kind: 'choice', choices: ['Agreed', 'No answer'] }, { ident: 'advice', title: 'Advice', kind: 'text' },
];
const known = { names: { payee: [{ id: 5, title: 'Plumber' }, { id: 6, title: 'Garage North' }, { id: 7, title: 'Garage South' }], source: [{ id: 8, title: 'Joint account' }] }, choices: { outcome: [{ raw: 31, text: 'Agreed' }, { raw: 32, text: 'No answer' }] } };
const settle = (reply, note) => Object.fromEntries(P.settle(props, reply, note, TODAY, known).map(one => [one.title, one.value]));

test('what the note states is offered, read as the plugin reads it', () => {
  const got = settle('Amount: 85\nDate: 3 March\nPayee: plumber\nPayment source: joint account', 'Paid the plumber 85 dollars on 3 March, from the joint account.');
  assert.deepEqual(got, { Amount: 85, Date: 20260303, Payee: 5, 'Payment source': 8 });
});
test('a day is the year we are in, today and yesterday are read, "1st of March" too', () => {
  assert.equal(settle('Date: yesterday', 'Paid it yesterday.').Date, 20261220);
  assert.equal(settle('Date: 1st of March', 'Sent it on the 1st of March.').Date, 20260301);
  assert.equal(settle('Date: the 15th', 'Still due on the 15th.').Date, undefined);
});
test('a number that is in the note, spelled out or with a thousands comma, stands; one that is not does not', () => {
  assert.equal(settle('Amount: 1,250', 'Rent, 1,250 dollars.').Amount, 1250);
  assert.equal(settle('Amount: 3', 'Stayed three nights.').Amount, 3);
  assert.equal(settle('Amount: 0', 'Paid the second instalment.').Amount, undefined);
  assert.equal(settle('Amount: 85', 'Paid the plumber.').Amount, undefined);
  assert.equal(settle('Amount: N/A', 'Paid the plumber.').Amount, undefined);
});
test('a value the note does not hold is dropped: the page title, a made-up name, a general word', () => {
  assert.deepEqual(settle('Payee: Dentist\nAdvice: nothing', 'Paid the check-up invoice.'), {});
  assert.equal(settle('Advice: a liquid form of the iron', 'She suggested a liquid form of the iron.').Advice, 'a liquid form of the iron');
});
test('a name must be a page of the right kind: one, exactly or by its whole words; none or two is nothing', () => {
  assert.equal(settle('Payee: Plumber', 'Called the plumber.').Payee, 5);
  assert.equal(settle('Payee: Garage', 'Paid the garage.').Payee, undefined, 'two garages: not guessed');
  assert.equal(settle('Payee: Garage North', 'Paid Garage North.').Payee, 6);
  assert.equal(settle('Payee: Electrician', 'Paid the electrician.').Payee, undefined, 'no such page: none is made');
});
test('a choice is one of the property’s own', () => {
  assert.equal(settle('Outcome: agreed', 'She agreed.').Outcome, 31);
  assert.equal(settle('Outcome: Maybe', 'She said maybe.').Outcome, undefined);
});
test('none, lines of other properties, bullets and quotes are read plainly', () => {
  assert.deepEqual(settle('None', 'Call about the flat.'), {});
  assert.deepEqual(settle('- Amount: "85"\nSomething: else', 'Paid 85.'), { Amount: 85 });
  assert.deepEqual(settle('Amount: 85\nAmount: 90', 'Paid 85 then 90.'), { Amount: 85 });
});
test('the question keeps the person’s words out of the instructions and shows their own notes as examples', () => {
  const filed = [{ words: 'Paid the garage 310 for the tyres', lines: [['Amount', '310'], ['Payee', 'garage']] }, { words: 'Unrelated entry', lines: [['Amount', '5']] }, { words: 'Paid the roof 1', lines: [] }];
  const q = P.question(['Bill payment'], props, 'Flat', 'Paid the plumber 85 for the pipes', filed);
  assert.ok(q.instructions.includes('tagged Bill payment') && q.instructions.includes('- Outcome: one of Agreed, No answer') && !q.instructions.includes('plumber'));
  assert.equal(q.examples, 1);
  assert.ok(q.prompt.includes('Note: Paid the garage 310 for the tyres\nAmount: 310\nPayee: garage') && q.prompt.endsWith('Page: Flat\nNote: Paid the plumber 85 for the pipes'));
  assert.equal(P.question(['Bill payment'], props, '', 'Paid', []).prompt, 'Page: \nNote: Paid');
});
test('what a tagged bullet holds is shown as its words say it, and only where they do', () => {
  const kinds = { Amount: 'number', Date: 'day', Payee: 'name', Notes: 'text' };
  const lines = P.exampleLines('Paid the garage 310 on March 3rd, by card.', { Amount: ['310'], Date: ['Mar 3'], Payee: ['Garage'], Notes: ['not in the words'], Other: ['x'] }, kinds);
  assert.deepEqual(lines, [['Amount', '310'], ['Date', 'March 3rd'], ['Payee', 'Garage']]);
  assert.equal(P.dayPhrase('Left on the 12th of March at noon', 20260312), '12th March');
});
test('the question is held to what the model can read, the examples let go first', () => {
  const filed = Array.from({ length: 3 }, (_, i) => ({ words: 'paid garage tyres ' + 'x'.repeat(2500), lines: [['Amount', String(i)]] }));
  const q = P.question(['Bill payment'], props, '', 'paid garage tyres', filed);
  assert.ok(q.instructions.length + q.prompt.length <= P.MAX_LETTERS && q.examples < 3);
});
