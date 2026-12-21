/* Derived tabs follow a property in either direction, then another in
   either direction. Only the selected route needs its result descriptions.
   Happenings optionally affect ordering. Tabs stay local to this computer.
     G.followed.add(made, node)           the page's lists, each property list given .derived where something is found
     G.followed.view(state, list)         what the tab row shows for a list now: { loose, kept, fresh, open, rows } or null
     G.followed.tabs(dv)                  the markup the head puts in its tab row (CSS: node/view.js)
     G.followed.act(state, event, box)    a press or right-click on the ƒ, a derived tab or a +; true when taken */
(function () {
const G = window.PluginDoor, T = G.through;
const CAP = 300; // existing bound on intermediates per list
const store = G.touch.kept('lk.derived', []);
let rules = null;
const kept = { get() { if (rules == null) rules = T.clean(store.get()); return rules; }, set(next) { rules = next; store.set(next); } };
const rootName = () => String(G.setting('throughRoot') || '').trim().toLowerCase();
const on = () => G.on('through');
/* The route a list shows: the one the person chose ('' when they put it away), else the first kept, else the first found, so what
   is one step further shows its nodes at once, each with the node it came through (the owner, 21 December 2026: Associations
   rows as "name ~ node (property: ◇)"). */
const pick = (cands, selection, key, held) => { const ident = selection && selection.has(key) ? selection.get(key) : (held[0] || cands[0]?.ident); return cands.find(c => c.ident === ident) || null; };
const icon = (name, size = 14) => G.touch.icon(name, size);
async function add(made, node, selection, schemaRead) {
  if (!on()) return made;
  try {
    const root = rootName();
    const [own, schema, tags, pairs] = await Promise.all([
      G.read.derivedEdges([node.id]), schemaRead || G.read.schema(),
      root ? G.read.tags() : new Map(), root ? G.read.tagPairs() : []
    ]);
    const named = root && [...tags.values()].find(t => t.title.toLowerCase() === root);
    const happen = named ? G.tags.under(named.id, tags) : new Set();
    const tagsOf = new Map(), titles = new Map(), ranges = new Map();
    for (const [tag, id] of pairs) { if (!tagsOf.has(id)) tagsOf.set(id, []); tagsOf.get(id).push(tag); }
    for (const [ident, prop] of schema.props) { titles.set(ident, prop.title); ranges.set(ident, prop.range || []); }
    const lists = made.filter(l => l.kind === 'property' && l.rows.length);
    const skip = new Set([node.id, ...lists.flatMap(l => l.rows.map(r => r.id)), ...own.map(e => e[2])]);
    const groups = new Map();
    for (const [,ident,id] of own) {
      if (!groups.has(ident)) groups.set(ident, []);
      groups.get(ident).push(id);
    }
    for (const [ident,ids] of groups) lists.push({
      kind: 'through', key: 'through:' + ident, name: 'Via ' + (titles.get(ident) || ident),
      prop: { ident, title: titles.get(ident) || ident }, rows: [], ids
    });
    const ids = list => (list.ids || list.rows.map(r => r.id)).slice(0,CAP);
    const mids = [...new Set(lists.flatMap(ids))];
    if (!mids.length) return made;
    const [incoming,outgoing] = await Promise.all([true,false].map(async reverse =>
      (await G.read.derivedEdges(mids,reverse))));
    const results = new Set(), needed = new Set(), pending = [];
    for (const list of lists) {
      const outward = list.kind === 'through', members = ids(list);
      const cands = T.routes({ first:list.prop.ident, outward, members, incoming, outgoing, tagsOf, happen, ranges, titles, skip });
      if (!cands.length) continue;
      const active = pick(cands, selection, list.key, T.kept(kept.get(), list.key));
      if (active) for (const [id,mid] of active.pairs) { results.add(id); needed.add(id); needed.add(mid); }
      pending.push({list,cands,outward});
    }
    const nodes = needed.size ? await G.read.describe([...needed]) : new Map();
    // One batch for active routes only. Failure must leave the original groups usable.
    let facts;
    if (results.size) {
      try {
        const ids = [...results], props = [...schema.props.values()].filter(p => !p.hidden);
        const [held, incoming] = await Promise.all([
          G.read.choices().then(picks => G.read.heldMany(ids, props, picks)),
          G.read.derivedEdges(ids, true).catch(() => [])
        ]);
        const fields = new Map(props.map(p => [p.ident, p]));
        const edges = incoming.filter(([id, key]) => id !== node.id && fields.has(key));
        const sources = await G.read.describe([...new Set(edges.map(e => e[0]))]).catch(() => new Map());
        facts = { held, fields, edges, sources };
      } catch { facts = { unavailable: true }; }
    }
    for (const {list,cands,outward} of pending) {
      const members = outward ? nodes : new Map(list.rows.map(r => [r.id,r]));
      list.derived = { cands, nodes, members, facts };
      if (outward) made.push(list);
    }
  } catch (error) { console.error('Logseq Plugin: derived relations could not be read', error); }
  return made;
}
const label = one => one.title;
const back = one => label(one) + (one.direction || '');
const tabLabel = one => one.propertySuffix
  ? `<span class="lk-description">${G.esc(one.title.slice(0, -one.propertySuffix.length))}</span><span class="lk-field">${G.esc(one.propertySuffix)}</span>`
  : `<span class="${one.descriptive ? 'lk-description' : 'lk-field'}">${G.esc(label(one))}</span>${one.direction || ''}`;
/* What the tab row shows for a list now. The kind tab in force narrows the nodes the relations are asked of; the kept ones lead;
   the one being looked at (state.view.derived) is a kept tab or, if not kept, the new one. */
function view(state, list) {
  if (list.parts) return merge(state, list);
  const d = list.derived;
  if (!d || !on()) return null;
  const key = list.derivedKey || list.key, now = state.view.kinds.get(key) || '', held = T.kept(kept.get(), key);
  const ok = !now || now === '@new' ? () => true : member => (d.members.get(member)?.tag || '@none') === now;
  const all = T.restrict(d.cands, ok, { first: held, keep: held, few: Infinity, limit: Infinity }), byIdent = new Map(all.map(one => [one.ident, one]));
  const keptTabs = held.map(ident => byIdent.get(ident) || (() => { const was = d.cands.find(one => one.ident === ident); return was && { ...was, n: 0, inside: [], pairs: [] }; })()).filter(Boolean);
  const loose = all.filter(one => !held.includes(one.ident));
  let open = state.view.derived.has(key) ? state.view.derived.get(key) || null : (held[0] || d.cands[0]?.ident || null);
  const at = open && byIdent.get(open);
  if (open && !at) open = null;
  const fresh = at && !held.includes(open) ? at : null;
  let rows = null;
  if (at) {
    const links = T.rowsFor(at).map(one => {
      const row = d.nodes.get(one.id);
      return row && { prop: { ident: `derived:${at.ident}`, title: at.title }, node: { ...row, under: one.under.map(u => ({ member: u.member, label: at.via || at.title, onSource: at.forward, first: list.prop?.title || '', outward: list.kind === 'through', uuid: d.members.get(u.member)?.uuid, words: d.members.get(u.member)?.words || '' })).filter(u => u.uuid) } };
    }).filter(Boolean);
    const [shaped] = G.lists.lists({ links, own: state.view.own || 0 });
    rows = (shaped?.rows || []).map(row => ({ ...row, held: {}, where: [] }));
  }
  if (!keptTabs.length && !loose.length) return null;
  // Only qualify a field when both directions would have the same visible label.
  const counts = new Map();
  const choices = [...keptTabs, ...loose];
  for (const c of choices) counts.set(label(c), (counts.get(label(c)) || 0) + 1);
  for (const c of choices) if (!c.descriptive && counts.get(label(c)) > 1) c.direction = c.forward ? ' →' : ' ←';
  return { key, loose, kept: keptTabs, fresh, open, rows };
}
const arrow = '<svg viewBox="0 0 28 12" width="22" height="10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h24M21 2l4 4-4 4"/></svg>';
function tabs(dv) {
  const out = [`<span class="lk-darrow" aria-hidden="true">${arrow}</span>`];
  out.push(dv.loose.length ? `<button type="button" class="lk-fx" data-fx="1" title="Derived relations to look at" aria-label="${dv.loose.length} derived relations to look at"><span class="lk-ff">ƒ</span><span class="lk-n">${dv.loose.length}</span><span class="lk-car">▸</span></button>` : '<span class="lk-fx lk-fx-none" aria-hidden="true"><span class="lk-ff">ƒ</span></span>');
  const saved = one => `<button type="button" class="lk-tab lk-dtab${dv.open === one.ident ? ' on' : ''}" data-derived="${G.esc(one.ident)}" aria-pressed="${dv.open === one.ident}"${one.n ? '' : ' data-none="1"'}>${tabLabel(one)} <span class="lk-n">${one.n}</span></button>`;
  const preview = () => `<span class="lk-dnew"><button type="button" class="lk-tab lk-dtab on" data-derived="${G.esc(dv.fresh.ident)}" aria-pressed="true"><span class="lk-ddot" title="Not kept yet"></span>${tabLabel(dv.fresh)} <span class="lk-n">${dv.fresh.n}</span></button><button type="button" class="lk-dkeep" data-dkeep="${G.esc(dv.fresh.ident)}" title="Keep ${G.esc(back(dv.fresh))} as a tab" aria-label="Keep ${G.esc(back(dv.fresh))} as a tab">${icon('plus', 12)}</button></span>`;
  const fields = [], comparisons = [];
  for (const one of dv.kept) (one.descriptive ? comparisons : fields).push(saved(one));
  if (dv.fresh) (dv.fresh.descriptive ? comparisons : fields).push(preview());
  out.push(...fields);
  for (const tab of comparisons) out.push(fields.length ? `<span class="lk-comparison">${tab}</span>` : tab);
  return out;
}
function act(state, event, box) {
  const target = event.target, list = box.lkList, key = list.derivedKey || list.key;
  const press = event.type === 'click' || (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '));
  const tab = target.closest('[data-derived]'), fx = target.closest('[data-fx]'), keep = target.closest('[data-dkeep]');
  if (!tab && !fx && !keep) return false;
  const dv = view(state, list);
  if (!dv) return false;
  if (event.type === 'contextmenu') {
    if (!tab) return false;
    const ident = tab.dataset.derived, one = dv.kept.find(k => k.ident === ident);
    event.preventDefault();
    if (one) G.menu({ x: event.clientX, y: event.clientY, from: tab }, [{ word: `Remove ${back(one)} from the row`, goes: true, take: () => { kept.set(T.drop(kept.get(), key, ident)); if (state.view.derived.get(key) === ident) state.view.derived.set(key, ''); state.redraw(); } }]);
    return true;
  }
  if (!press) return false;
  event.preventDefault();
  if (keep) { kept.set(T.keep(kept.get(), key, keep.dataset.dkeep)); state.redraw(); return true; }
  if (fx) {
    G.menu(fx, [{ group: 'Look at a derived relation' }, ...dv.loose.map(one => ({ word: back(one), propertySuffix: one.propertySuffix, face: one.descriptive ? '' : 'prop', value: String(one.n), on: dv.open === one.ident, take: () => { state.view.derived.set(key, one.ident); state.again(); } }))], { find: 'Find a relation' });
    return true;
  }
  const ident = tab.dataset.derived;
  if (dv.open === ident) state.view.derived.set(key, ''); else { state.view.derived.set(key, ident); state.again(); return true; }
  state.redraw();
  return true;
}
/* Derived links is one list: what every route found, each node once (found by two routes it says both), with what the
   views (Compare, Timeline ...) read about them put together (the owner, 21 December 2026: results first, grouped by type). */
function merge(state, list) {
  const rows = new Map(), held = new Map(), fields = new Map(), edges = [], sources = new Map();
  let any = false, unavailable = false;
  for (const part of list.parts) {
    const dv = view(state, part);
    if (!dv?.rows) continue;
    any = true;
    for (const row of dv.rows) { const old = rows.get(row.uuid); if (!old) rows.set(row.uuid, { ...row }); else old.under = [...(old.under || []), ...(row.under || [])]; }
    const f = part.derived?.facts;
    if (f?.unavailable) unavailable = true;
    else if (f) { for (const [k, v] of f.held) held.set(k, v); for (const [k, v] of f.fields) fields.set(k, v); edges.push(...f.edges); for (const [k, v] of f.sources) sources.set(k, v); }
  }
  list.derived = { facts: unavailable ? { unavailable: true } : { held, fields, edges, sources } };
  return any ? { loose: [], kept: [], fresh: null, open: 'all', rows: [...rows.values()] } : null;
}
// The routes a list can be looked at through, for the ⋯ menu (these were the ƒ and the tabs under the heading).
function routes(state, list) {
  if (list.parts) return list.parts.flatMap(part => { const one = routes(state, part); return one.length ? [{ group: part.prop.title }, ...one] : []; });
  const dv = view(state, list), key = list.derivedKey || list.key;
  if (!dv) return [];
  const seen = new Set(), all = [...dv.kept, ...(dv.fresh ? [dv.fresh] : []), ...dv.loose].filter(one => !seen.has(one.ident) && seen.add(one.ident));
  return all.map(one => ({ word: back(one), propertySuffix: one.propertySuffix, face: one.descriptive ? '' : 'prop', value: String(one.n), on: dv.open === one.ident, take: () => { state.view.derived.set(key, one.ident); state.again(); } }));
}
G.followed = { add, view, tabs, routes, act, clear: () => kept.set([]) };
G.part({ key: 'through', title: 'Derived links', about: 'What is one step further: follow two property links in either direction, under Derived links below Pages directly linked. Use ƒ to preview a relation and + to keep its tab.',
  settings: [{ key: 'throughRoot', type: 'string', default: '', title: 'Happenings root tag (optional)', description: 'Rank results tagged with this tag or its descendants first. Leave blank to discover relations without a preferred tag.' }],
  start() {} });
})();
