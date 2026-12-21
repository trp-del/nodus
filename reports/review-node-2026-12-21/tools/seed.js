// Made-up test notes for the node review. Nothing here is the owner's. node seed.js
const { transit, K, U } = require('/home/user/nodus/tools/ontology-graph.js');
const { chromium } = require('playwright');
const crypto = require('crypto');
const uid = t => { const h = crypto.createHash('sha1').update('rv:' + t).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const B = (key, title, extra = {}) => ({ 'block/title': title, 'block/uuid': U(uid(key)), 'build/keep-uuid?': true, ...extra });
const ST = s => ({ 'build/properties': { 'logseq.property/status': K('logseq.property/status.' + s) } });
const P = (title, blocks, extra = {}) => ({ page: { 'block/title': title, 'block/uuid': U(uid('page:' + title)), 'build/keep-uuid?': true, ...extra }, blocks });
const LONG2 = 'A longer bullet whose words run on past the edge of the page so that they wrap to a second line, which is how a note about a meeting often reads when it holds two or three thoughts at once.';
const LONG3 = 'A much longer bullet, the kind written after a long call: who was there, what each of them said about the lease and the repairs, what was agreed about the dates, what is still open, who will write to whom by Friday, and what to bring to the next meeting, so that it wraps to three lines on a page of ordinary width.';
const KINDS = 'Review: Node kinds', DANA = 'Review: Dana Okafor', SHED = 'Review: Garden shed', ONE = 'Review: One link', NONE = 'Review: No links', BUSY = 'Review: Busy place';
const kinds = [
  B('plain', 'Plain words on one line'),
  B('long2', LONG2), B('long3', LONG3),
  B('link', `Met [[${DANA}]] about the lease`),
  B('tag1', 'Called the garage about the brakes'),
  B('tag2', 'Planning call for the shed'),
  B('taglong', 'Wrote back about the boundary'),
  B('filled', 'Paid the electricity bill'),
  B('rows', 'Paid the water bill late'),
  B('empty', 'Paid the internet bill'),
  B('task', 'Return the library books', ST('todo')),
  B('taskdl', 'Renew the car insurance', ST('todo')),
  B('tasksc', 'Book the boiler service', ST('todo')),
  B('taskof', 'Order timber for the shed', ST('todo')),
  B('taskdone', 'Send the signed lease back', ST('done')),
  B('folded', 'A folded bullet with things under it', { 'block/collapsed?': true, 'build/children': [B('f1', 'First thing under it'), B('f2', 'A task under it', ST('todo')), B('f3', 'Second thing under it')] }),
  B('tree', 'An unfolded bullet with three levels under it', { 'build/children': [B('t1', 'Level one', { 'build/children': [B('t2', 'Level two', { 'build/children': [B('t3', 'Level three')] })] }), B('t1b', 'Level one, second')] }),
  B('after', 'The last bullet on the page'),
];
const meetings = ['Meeting at the cafe about the lease', 'Call about the boundary fence', 'Meeting on site with the builder', 'Call about the planning letter'];
const pages = [
  P(KINDS, kinds),
  P(DANA, [B('dana-own', 'Prefers a call in the morning')]),
  P(SHED, [B('shed-own', 'Foundations first, then the frame')]),
  P(ONE, [B('one-own', 'A page linked from one place')]),
  P(NONE, [B('none-own', 'A page nothing links to')]),
  P(BUSY, [B('busy-own', 'A place named in a great many bullets')]),
  P('Review: Meetings', [...meetings.map((m, i) => B('meet' + i, m)), B('mention1', `Lunch with [[${DANA}]] next week`), B('mention2', `Ask [[${DANA}]] about the fence`), B('corr1', 'Letter about the meeting at the cafe'), B('one-link', 'The only bullet that points at the lone page')]),
  P('Review: Busy log', Array.from({ length: 210 }, (_, i) => B('busy' + i, `Visit ${i + 1} to the busy place`))),
  { page: { 'build/journal': 20261221 }, blocks: [B('j-task', 'Ring the plumber', ST('todo')), B('j-task2', 'Pay the council tax', ST('doing')), B('j-tag', 'Called the bank about the card'), B('j-plain', 'A quiet morning'), B('j-done', 'Posted the parcel', ST('done'))] },
];
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9333'), page = b.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  const said = await page.evaluate(async body => { const api = window.logseq.api; if (await api.get_page(body.page)) return 'already there'; await api.import_edn(body.transit); return 'put in'; }, { transit: transit({ properties: {}, classes: {}, 'pages-and-blocks': pages }), page: KINDS });
  console.log(said);
  const U2 = Object.fromEntries(['plain','long2','long3','link','tag1','tag2','taglong','filled','rows','empty','task','taskdl','tasksc','taskof','taskdone','folded','tree','j-tag','j-task','corr1','one-link', ...meetings.map((_, i) => 'meet' + i), ...Array.from({ length: 210 }, (_, i) => 'busy' + i)].map(k => [k, uid(k)]));
  const pg = Object.fromEntries([KINDS, DANA, SHED, ONE, NONE, BUSY].map(t => [t, uid('page:' + t)]));
  const r = await page.evaluate(async ({ U2, pg, DANA, SHED, ONE, BUSY }) => {
    const api = window.logseq.api, log = [];
    const one = async q => (await api.datascript_query(q))[0]?.[0];
    const tagId = async name => one(`[:find ?u :where [?t :block/title "${name}"] [?t :block/tags ?c] [?c :db/ident :logseq.class/Tag] [?t :block/uuid ?u]]`);
    const prop = async name => one(`[:find ?i :where [?p :block/title "${name}"] [?p :db/ident ?i] [?p :block/tags ?c] [?c :db/ident :logseq.class/Property]]`);
    const id = async u => one(`[:find ?e :where [?e :block/uuid #uuid "${u}"]]`);
    const tag = async (k, name) => { let t = await tagId(name); if (!t) { await api.create_tag(name); t = await tagId(name); } const has = await one(`[:find ?t :where [?b :block/uuid #uuid "${U2[k] || k}"] [?b :block/tags ?t] [?t :block/uuid #uuid "${t}"]]`); if (!has) await api.add_block_tag(U2[k] || k, t); };
    const set = async (k, name, v) => { const i = typeof name === 'string' && name.includes('/') ? name : await prop(name); try { await api.upsert_block_property(U2[k] || k, i.replace(/^:/, ''), v); } catch (e) { log.push(k + ' ' + name + ': ' + e.message); } };
    await tag('tag1', 'Call');
    await tag('tag2', 'Call'); await tag('tag2', 'Project');
    await tag('taglong', 'Correspondence with the regional planning office');
    await tag('filled', 'Bill payment'); await set('filled', 'Dollar Amount', 120); await set('filled', 'Installment', 'second'); await set('filled', 'ID', 'B-1042'); await set('filled', 'Bill Occurence of', await id(pg[DANA] && (await one('[:find ?u :where [?p :block/title "Electricity"] [?p :block/uuid ?u]]'))));
    await tag('rows', 'Bill payment'); await set('rows', 'Dollar Amount', 64.5); await set('rows', 'Notes', 'paid late, call them about the fee before the end of the month');
    await tag('empty', 'Bill payment');
    await set('taskdl', 'logseq.property/deadline', Date.UTC(2026, 11, 22));
    await set('tasksc', 'logseq.property/scheduled', Date.UTC(2026, 11, 28));
    await tag(pg[SHED], 'Project');
    await tag(pg[DANA], 'Person');
    await set(pg[DANA], 'Location', await id(await one('[:find ?u :where [?p :block/title "Electricity"] [?p :block/uuid ?u]]')));
    await set(pg[DANA], 'Account No.', 'DO-5531');
    await set(pg[DANA], 'Day of the Month', '14');
    for (let i = 0; i < 4; i++) { await tag('meet' + i, 'Call'); await set('meet' + i, 'Related to', [await id(pg[DANA])]); }
    await set('meet1', 'Part of', [await id(pg[SHED])]); await set('meet2', 'Part of', [await id(pg[SHED])]);
    await tag('corr1', 'Correspondence'); await set('corr1', 'Related to', [await id(U2.meet0)]);
    await tag(pg[SHED], 'Project'); await set(pg[SHED], 'Made by', await id(pg[DANA]));
    await set('one-link', 'Related to', [await id(pg[ONE])]);
    await tag('j-tag', 'Call'); await set('j-tag', 'Related to', [await id(pg[DANA])]);
    const busy = await id(pg[BUSY]), kindsOf = ['Call', 'Correspondence', 'Waiting'];
    for (let i = 0; i < 210; i++) { await tag('busy' + i, kindsOf[i % 3]); await set('busy' + i, 'Related to', [busy]); }
    return log;
  }, { U2, pg, DANA, SHED, ONE, BUSY });
  console.log(r.join('\n') || 'tags and properties set');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
