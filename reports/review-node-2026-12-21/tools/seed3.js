// The same kinds again, each holding "Related to: Review: Middle", and Middle holding "Part of: Review: Hub": so each kind is
// a row in Middle's Direct Page Links and in Hub's Derived links. Made up.
const { transit, K, U } = require('/home/user/nodus/tools/ontology-graph.js');
const { chromium } = require('playwright'); const crypto = require('crypto');
const uid = t => { const h = crypto.createHash('sha1').update('rv:' + t).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const B = (key, title, extra = {}) => ({ 'block/title': title, 'block/uuid': U(uid(key)), 'build/keep-uuid?': true, ...extra });
const ST = s => ({ 'build/properties': { 'logseq.property/status': K('logseq.property/status.' + s) } });
const P = (title, blocks, extra = {}) => ({ page: { 'block/title': title, 'block/uuid': U(uid('page:' + title)), 'build/keep-uuid?': true, ...extra }, blocks });
const LONG2 = 'A linked bullet whose words run on past the edge of the page so that they wrap to a second line, which is how a note about a meeting often reads when it holds two thoughts.';
const L = [
  B('L-plain', 'Linked plain words'), B('L-long2', LONG2), B('L-link', 'Linked, met [[Review: Dana Okafor]] at the yard'),
  B('L-tag1', 'Linked call with the roofer'), B('L-tag2', 'Linked planning call'), B('L-taglong', 'Linked letter about the hedge'),
  B('L-filled', 'Linked gas bill paid'), B('L-rows', 'Linked phone bill paid late'), B('L-empty', 'Linked council bill paid'),
  B('L-task', 'Linked task: fix the gate', ST('todo')), B('L-taskdl', 'Linked task: renew the permit', ST('todo')), B('L-taskdone', 'Linked task: sent the plans', ST('done')),
  B('L-folded', 'Linked folded bullet', { 'block/collapsed?': true, 'build/children': [B('L-f1', 'Under the folded one'), B('L-f2', 'A task under the folded one', ST('todo'))] }),
  B('L-tree', 'Linked bullet with levels', { 'build/children': [B('L-t1', 'Linked level one', { 'build/children': [B('L-t2', 'Linked level two', { 'build/children': [B('L-t3', 'Linked level three')] })] })] }),
];
const pages = [P('Review: Linked kinds', L), P('Review: Middle', [B('mid-own', 'The middle page')]), P('Review: Hub', [B('hub-own', 'The hub page')])];
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9333'), page = b.contexts()[0].pages().find(p => /index\.html/.test(p.url()));
  console.log(await page.evaluate(async body => { const api = window.logseq.api; if (await api.get_page('Review: Linked kinds')) return 'already there'; await api.import_edn(body); return 'put in'; }, transit({ properties: {}, classes: {}, 'pages-and-blocks': pages })));
  const keys = L.map(x => x['block/uuid'].uuid);
  const U2 = Object.fromEntries(['L-tag1','L-tag2','L-taglong','L-filled','L-rows','L-empty','L-taskdl'].map(k => [k, uid(k)]));
  const r = await page.evaluate(async ({ keys, U2, mid, hub, elec }) => {
    const api = window.logseq.api, log = [];
    const one = async q => (await api.datascript_query(q))[0]?.[0];
    const tagId = async name => one(`[:find ?u :where [?t :block/title "${name}"] [?t :block/tags ?c] [?c :db/ident :logseq.class/Tag] [?t :block/uuid ?u]]`);
    const prop = async name => one(`[:find ?i :where [?p :block/title "${name}"] [?p :db/ident ?i] [?p :block/tags ?c] [?c :db/ident :logseq.class/Property]]`);
    const id = async u => one(`[:find ?e :where [?e :block/uuid #uuid "${u}"]]`);
    const tag = async (u, name) => api.add_block_tag(u, await tagId(name));
    const set = async (u, name, v) => { const i = name.includes('/') ? name : await prop(name); try { await api.upsert_block_property(u, String(i).replace(/^:/, ''), v); } catch (e) { log.push(name + ': ' + e.message); } };
    const midId = await id(mid);
    for (const u of keys) await set(u, 'Related to', [midId]);
    await set(mid, 'Part of', [await id(hub)]);
    await tag(U2['L-tag1'], 'Call'); await tag(U2['L-tag2'], 'Call'); await tag(U2['L-tag2'], 'Project'); await tag(U2['L-taglong'], 'Correspondence with the regional planning office');
    await tag(U2['L-filled'], 'Bill payment'); await set(U2['L-filled'], 'Dollar Amount', 88); await set(U2['L-filled'], 'Installment', 'first'); await set(U2['L-filled'], 'ID', 'G-77'); await set(U2['L-filled'], 'Bill Occurence of', await id(elec));
    await tag(U2['L-rows'], 'Bill payment'); await set(U2['L-rows'], 'Dollar Amount', 41); await set(U2['L-rows'], 'Notes', 'paid late, call them about the fee before the end of the month');
    await tag(U2['L-empty'], 'Bill payment');
    await set(U2['L-taskdl'], 'logseq.property/deadline', Date.UTC(2026, 11, 22));
    return log;
  }, { keys, U2, mid: uid('page:Review: Middle'), hub: uid('page:Review: Hub'), elec: await page.evaluate(async () => (await window.logseq.api.datascript_query('[:find ?u :where [?p :block/title "Electricity"] [?p :block/uuid ?u]]'))[0][0]) });
  console.log(r.join('\n') || 'set'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
