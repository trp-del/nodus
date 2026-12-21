/* NODE: how a list of what points at a node is shown, and what its head offers. The deciding is core/view.js; this draws it.
   A head names the list's kinds with their counts (All first, the one in force marked), "2 new" for nodes made since the page
   was last open, the + and one faint ⋯ that opens View: Organize by, Date, Sort by, Pick nodes, Move up and Move down. A setting
   that is not the default is said quietly before the days. What is set is kept for the list's property on every page; the order
   of a page's lists is kept for that page.
     G.listview.state(uuid)                 what a place keeps for its lists while it stands
     G.listview.dayPlaces(start, take)      a menu's two lines for where a row's day stands
     G.listview.shape(state, list, names, today), head(...), items(...), paint(el, item), act(state, event)   used by the listing */
(function () {
const G = window.PluginDoor, V = G.view, D = G.days, W = G.words;
const store = (key, fallback) => {   // through the one keeper (ground/touch.js), read once and held while the plugin runs
  const keep = G.touch.kept(key, fallback);
  let kept = null;
  const read = () => { if (kept == null) kept = keep.get() ?? fallback; return kept; };
  return { get: read, set(value) { kept = value; keep.set(value); } };
};
const views = store('lk.views', {}), orders = store('lk.lists-order', {});
/* When each node's lists were last shown, for "2 new": one part kept for each node, the 300 last shown, so what the window
   keeps stays small however long the plugin is used and a showing writes its own part alone (G.touch.keptParts). The times the
   plugin kept before as one whole list are taken over once, the latest first, and that list is let go. */
const seen = G.touch.keptParts('lk.seen');
{ const was = G.touch.kept('lk.seen'), old = was.get();
  if (old && typeof old === 'object') { for (const [uuid, at] of Object.entries(old).filter(([, at]) => Number(at) > 0).sort((a, b) => a[1] - b[1]).slice(-270)) seen.set(uuid, Number(at)); was.drop(); } }
// "Name from the other side…" and "Hide on the pages it points to" were taken out (the owner, 20 December 2026: a list hidden by
// mistake could not be found again, and "Ordered by" read back as "Ordered" made its nodes seem ordered). What they kept is let go once.
G.touch.kept('lk.reads').drop(); G.touch.kept('lk.one-end').drop();
const viewOf = key => views.get()[key] || {};
const setView = (key, change) => { const next = { ...viewOf(key), ...change }; for (const name of Object.keys(next)) if (!next[name]) delete next[name]; const all = { ...views.get() }; if (Object.keys(next).length) all[key] = next; else delete all[key]; views.set(all); };
const VIEWED = new Set(['property', 'direct', 'mentions', 'due', 'through', 'assoc']);
/* How a list is organized: by type, as a flat list, by month or by a property. A property's list in Connections goes by type
   unless set otherwise, each type a heading over its nodes in place of the row of kinds it had (the owner, 20 December 2026:
   "Moving away from tabs may be better if items arise plus this show some logic"; "Organize by: Type, Flat list"). Kept: ''
   (the list's own way), 'flat', 'Tag', 'Month' or a property's name; a list of nodes with no tag has nothing to go by. */
const ownWay = list => list.kind === 'property' || list.kind === 'direct' ? 'Tag' : 'flat';
const organized = (list, rows = list.rows) => { const kept = viewOf(list.key).group || '', by = kept || ownWay(list); return by === 'flat' || (by === 'Tag' && !rows.some(row => row.tag)) ? '' : by; };
// What a place keeps for its lists while it stands: the kind in force in each, the words being found, what is being picked.
function state(uuid) {
  const last = Number(seen.get(uuid, 0)) || 0;
  seen.set(uuid, Date.now());
  return { uuid, own: 0, since: last, kinds: new Map(), find: { words: '', upTo: 0 }, picking: new Set(), picked: new Map(), all: new Set(), spans: new Map(), lanes: new Map(), lit: new Map(), derived: new Map(), exploring: new Map() };   // derived: the derived relation being looked at in each list (node/followed.js)
}
const order = uuid => orders.get()[uuid] || [];
const routeKey = (key, open) => JSON.stringify([key, open]);
function shape(state, list, names, today) {
  const view = state.view;
  if (!view || !VIEWED.has(list.kind)) return null;
  const dv = G.followed.view(state, list);   // a derived relation looked at: its nodes are what the list shows, the list's own kinds stay in its head
  const by = organized(list), typed = by === 'Tag' && !viewOf(list.key).group;   // typed: by type as the list's own way, not said on its head
  /* Direct, flat: its nodes under the line of the property each points here through. By a month or by a property, a node
     pointing here through two properties stands once (it would have stood twice in one group). */
  const direct = list.kind === 'direct', grouping = direct && !by ? 'Via' : by;
  const run = (one, kind, group = grouping) => {
    let rows = one.rows.map(row => ({ ...row, plain: W.plain(W.firstLine(row.words).line, names) }));
    if (direct && group !== 'Tag' && group !== 'Via') rows = rows.filter((row, i, all) => all.findIndex(other => other.uuid === row.uuid) === i);
    const time = G.timeline.narrowing(state, { ...one, rows });
    return { time, made: V.shape({ ...one, rows, own: view.own }, { ...viewOf(list.key), group, kind, since: view.since, span: time.span, lane: time.lane }, view.find, today) };
  };
  const chosen = view.kinds.get(list.key) || '', own = run(list, (by === 'Tag' || list.kind === 'property' || direct) && chosen !== '@new' ? '' : chosen);   // a property's list has no row of kinds (the owner, 20 December 2026: "get rid of the tabs"): no kind narrows it
  let made = own.made, time = own.time;
  let shown = null;
  if (dv?.rows) { shown = run({ ...list, rows: dv.rows }, '', dv.rows.some(row => row.tag) ? 'Tag' : ''); time = shown.time; made = { ...made, rows: shown.made.rows, groups: shown.made.groups, since: shown.made.since, dots: shown.made.dots, from: shown.made.from, to: shown.made.to }; }
  if (dv?.rows) {
    const exp = made.explore = G.perspectives.build(state, routeKey(list.key, dv.open), made,
      list.derived.facts, words => W.plain(W.firstLine(words).line, names) || 'Untitled', today);
    made.rows = exp.selected;
    if (exp.filtered) made.since = [];
    const flat = exp.mode !== 'Groups';
    made.groups = flat ? (exp.filtered ? null : shown.made.groups) : G.through.byIntermediate(made.rows, dv.open);   // flat: by type, a line for each type and node it came through
    for (const group of made.groups || []) { group.name = W.plain(W.firstLine(group.name).line, names) || 'Untitled'; if (group.through) group.via = W.plain(W.firstLine(group.through.words || '').line, names) || 'Untitled'; }
  }
  made.derived = dv; made.by = dv?.rows ? (made.groups && made.explore?.mode === 'Flat list' ? 'Tag' : '') : by;
  if (by === 'Tag') made.said = made.said.filter(word => word !== 'By type' || !typed && viewOf(list.key).group === 'Tag');   // by type as its own way: not said
  if (time.span || time.lane) made.said.push(`showing ${[time.lane ? `${viewOf(list.key).timeline} ${time.lanes.names[time.lane.at]}` : '', time.span ? `${D.short(time.span[0], today)} to ${D.short(time.span[1], today)}` : ''].filter(Boolean).join(', ')}`);
  made.finding ||= !!(time.span || time.lane);
  made.finding = !!(view.find.words || view.find.upTo) || made.finding;
  made.kind = view.kinds.get(list.key) || '';
  made.picking = view.picking.has(list.key);
  made.picked = view.picked.get(list.key) || new Set();
  return made;
}
const icon = (name, size = 14) => G.touch.icon(name, size);
const dots = () => `<button type="button" class="lk-dots" title="View and more" aria-label="View and more">${icon('dots', 16)}</button>`;
// The second line of a list's head: its kinds, what is new, the + and the ⋯, what is set, the days.
function head(state, list, made, plus, today) {
  const dotted = dots();
  if (list.kind === 'through' || list.kind === 'assoc') return dotted;   // the part's word stands on the first line (node/node.js); the ⋯ at its end
  if (list.kind === 'direct') return ends(state, made, today) + dotted;   // Direct: what is set and the days, then the ⋯, at the right end of its word's line
  const tab = (kind, word, n, on, extra = '') => `<button type="button" class="lk-tab${on ? ' on' : ''}${extra}" data-kind="${G.esc(kind)}" aria-pressed="${on}">${G.esc(word)}${n == null ? '' : ` <span class="lk-n">${n}</span>`}</button>`;
  const kinds = [], typed = list.kind === 'property';   // the head's words, one piece each, in order; a property's list has no kinds: by type the types head the nodes, flat each node says its type
  if (typed) { /* the ⋯ stands on the first line, after the property (node/node.js) */ }
  else if (made.tabs.length) {
    kinds.push(...made.tabs.map(one => tab(one.kind, one.word, one.n, one.on)));
    if (made.kind && made.kind !== '@new' && !made.tabs.some(one => one.kind === made.kind)) kinds.push(tab(made.kind, made.kind === '@none' ? 'No tag' : made.kind, made.count, true));
    if (made.more) kinds.push(`<button type="button" class="lk-tab lk-tabmore">and ${made.more} more</button>`);
  } else kinds.push(tab(made.one || '', made.one || 'All', made.count, !!made.one && made.kind === made.one));   // one kind: the same tab every head has, its name and count (the owner's marked page, 26 Nov: "Recommended, then Recommendations")
  kinds.push(...(made.shared || []).map(title => `<span class="lk-tag">${G.esc(title)}</span>`));   // a tag every row holds, said once here (after the kinds, as a head says a tag after its name)
  if (made.fresh) kinds.push(tab('@new', `${made.fresh} new`, null, made.kind === '@new', ' lk-newtab'));

  const said = made.said.length ? `<button type="button" class="lk-set" title="View">${G.esc(made.said.join(' · '))}</button>` : '';
  if (state.view.find.upTo && made.total !== made.count) kinds.push(`<span class="lk-today">${made.total} today</span>`);   // what the list holds today, beside what it held on the day typed; words alone turn nothing back, so it is not said for them (F257)
  // The + and the ⋯ are held to the head's last word, so they never stand on a line of their own: where they do not fit after
  // it, that word goes to the next line with them, and the line starts on the edge every line of the head starts on.
  if (made.derived && list.kind !== 'property') kinds.push(...G.followed.tabs(made.derived));   // a property's derived relations stand under Associations (node/followed.js)
  const span = made.from && made.to ? `<span class="lk-span">${G.esc(D.short(made.from, today))} to ${G.esc(D.short(made.to, today))}</span>` : '';
  if (typed && !kinds.length && !made.picking) return '';   // nothing under the first line: what is set and the days stand on it (ends)
  if (typed) return `${made.picking ? `<input type="checkbox" class="lk-tick lk-tick-all" aria-label="Pick every node of the list">` : ''}<span class="lk-tabs">${kinds.join('')}</span>`;
  const last = kinds.pop() || '';
  return `${made.picking ? `<input type="checkbox" class="lk-tick lk-tick-all" aria-label="Pick every node of the list">` : ''}<span class="lk-tabs">${kinds.join('')}<span class="lk-head-last">${last}<span class="lk-head-do">${plus}${dotted}</span></span></span><span class="lk-head-end">${said}${made.from && made.to ? `<span class="lk-span">${G.esc(D.short(made.from, today))} to ${G.esc(D.short(made.to, today))}</span>` : ''}</span>`;   // the span of the list's days at the head's right end, as before the rebuild (the owner's choice, 26 November 2026: "before for list head")
}
/* By type, what is set and the list's days stand at the right end of the head's first line, after the property: on a line of
   their own under it they stood apart from everything (the owner, 20 December 2026: "odd spacing when grouped by"). */
function ends(state, made, today) {
  const said = made.said.length ? `<button type="button" class="lk-set" title="View">${G.esc(made.said.join(' · '))}</button>` : '';
  const span = made.from && made.to ? `<span class="lk-span">${G.esc(D.short(made.from, today))} to ${G.esc(D.short(made.to, today))}</span>` : '';
  return said || span ? `<span class="lk-head-end">${said}${span}</span>` : '';
}
// What stands under the head, in order: a group's line, a node's row, the line saying since when.
const GROUP_FEW = 12;   // a group's nodes before its own "Show more", as before the rebuild
function items(state, list, made, few) {
  const by = made.by || '', out = [], row = (one, under = '', faint = false) => ({ type: 'row', key: under ? `${one.uuid}@${under}` : one.uuid, row: one, faint, picking: made.picking, picked: made.picked.has(one.uuid) });
  if (made.explore) {
    if (made.explore.mode !== 'Flat list' || made.explore.filtered) out.push({type:'explore', key:'explore', ...made.explore});   // the line of results and views only where something other than the flat list is looked at
    if (!['Groups','Flat list'].includes(made.explore.mode)) return out;
  }
  if (made.groups) {
    for (const group of made.groups) {
      const shut = G.node.folded.has(`${list.key}/${group.key}`);
      const draft = group.derived ? null : G.adding.item(state, list, group), gkey = `${list.key}/${group.key}/all`, whole = made.picking || state.view.all.has(gkey) || group.rows.length <= GROUP_FEW;
      // + on a group: a node here, with the group's tag, or its value under the property the list is grouped by (not for a month, nor for those with none).
      out.push({ type: 'group', key: `g:${group.key}`, group: { ...group, by, byTag: by === 'Tag' }, shut: shut && !draft, plus: !group.derived && ((list.kind === 'property' && by !== 'Month' && (by === 'Tag' || !!group.key)) || (list.kind === 'direct' && !!group.prop)) });   // in Direct, on a line that says its property: a node of that type, with that property
      if (draft) out.push({ type: 'draft', key: 'draft' });
      if (!shut || draft) { for (const one of whole ? group.rows : group.rows.slice(0, GROUP_FEW)) out.push(row(one, `g:${group.key}`));
        if (group.rows.length > GROUP_FEW && !made.picking) out.push({ type: 'more', key: `m:${group.key}`, gkey, n: group.rows.length - GROUP_FEW, fewer: whole }); }
    }
  } else {
    const all = made.picking || state.view.all.has(list.key) || made.rows.length <= few;   // while finding too: a few, then "Show more", as before the rebuild
    for (const one of all ? made.rows : made.rows.slice(0, few)) out.push(row(one));
    out.hidden = all ? 0 : made.rows.length - few;
  }
  if (made.since.length) { out.push({ type: 'since', key: 'since', n: made.since.length, day: state.view.find.upTo }); for (const one of made.since) out.push(row(one, 'since', true)); }
  return out;
}
// A group's line or the since line, drawn into its element.
function paint(el, item, today) {
  if (item.type === 'explore') {
    el.className = 'lk-explore';
    el.lkActions = item.actions;
    if (el.lkHtml !== item.html) { el.innerHTML = item.html; el.lkHtml = item.html; }
    return;
  }
  if (item.type === 'more') { const words = item.fewer ? 'Show fewer' : `Show ${item.n} more`; el.className = 'lk-more lk-more-link lk-more-group'; el.type = 'button'; el.dataset.gkey = item.gkey; el.dataset.fewer = item.fewer ? '1' : ''; if (el.textContent !== words) el.textContent = words; return; }
  if (item.group?.derived) {
    const group = item.group;
    el.className = 'lk-group-head lk-source-group';
    el.dataset.group = group.key;
    el.lkGroup = group;
    const title = group.source
      ? `<button type="button" class="lk-source-name" data-source="${G.esc(group.source)}">${G.esc(group.name)}</button>`
      : `<span class="lk-group-name">${G.esc(group.name)}</span>`;
    const html = `<button type="button" class="lk-fold" aria-expanded="${!item.shut}" aria-label="Toggle ${G.esc(group.name)}">${G.node.CHEV}</button>${title}<span class="lk-n">${group.rows.length}</span>`;
    if (el.lkHtml !== html) { el.innerHTML = html; el.lkHtml = html; }
    return;
  }
  /* In Direct, the property its nodes point here through stands on the type's line after the count and a small "with", as "via"
     stands in a Derived row (the owner, 21 December 2026: "add "with" in between like "via""), as a property is drawn
     everywhere (the mono face, grey, a touch under the words) with the page's diamond: "Action 1  For project: ◇" (the owner,
     21 December 2026: "build it with the property on the kind's line", "smaller like a property is in general"). Flat, the
     property's line alone. */
  const prop = item.group?.prop ? `<span class="lk-group-prop"><span class="lk-prop">${G.esc(item.group.prop)}</span>:<span class="lk-pill-page"></span></span>` : '';
  const named = item.type !== 'group' ? '' : item.group.tag ? `<a class="lk-tag" data-tag="${G.esc(item.group.name)}" title="Open ${G.esc(item.group.name)}">${G.esc(item.group.name)}</a>` : item.group.name ? `<span class="lk-group-name">${G.esc(item.group.name)}</span>` : '';
  const html = item.type === 'group'
    ? `<span class="lk-fold">${G.node.CHEV}</span>${named || prop}<span class="lk-n">${item.group.rows.length}</span>${named && prop ? `<span class="lk-gwith">with</span>${prop}` : ''}${item.group.through ? `<span class="lk-gwith">via</span><a class="lk-gvia" data-to="${G.esc(item.group.through.uuid)}" title="Open ${G.esc(item.group.via || '')}">${G.esc(item.group.via || '')}</a>` : ''}${item.plus ? `<button type="button" class="lk-plus" title="Add a node here" aria-label="Add a node here">${icon('plus', 12)}</button>` : ''}`
    : `<span>since ${G.esc(D.short(item.day, today))}</span><span class="lk-n">${item.n}</span>`;
  el.className = item.type === 'group' ? 'lk-group-head' : 'lk-since';
  if (item.type === 'group') { el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-expanded', String(!item.shut)); el.dataset.group = item.group.key; el.lkGroup = item.group; }
  if (el.lkHtml !== html) { el.innerHTML = html; el.lkHtml = html; }
}
// Where a row's day stands, the same two lines in every list's menu: before the words, or at the line's right end.
const dayPlaces = (start, take) => [{ group: 'Date position' }, ...[[true, 'Beginning of the line'], [false, 'End of the line']].map(([value, word]) => ({ word, on: value === start, take: () => take(value) }))];
// View: what a list goes by, as an ordinary menu: a line per setting, its choices in a menu beside it, the one in force ticked.
function viewItems(state, box, at, only) {
  const list = box.lkList, key = list.key, now = viewOf(key), offers = V.offers(list.rows), view = state.view;
  const active = G.followed.view(state, list)?.open;
  const layout = routeKey(key, active);
  const modes = active ? [
    ...['Grouped view', 'Flat view'].map((word, i) => ({
      word, on: (view.exploring.get(layout)?.mode || 'Flat list') === (i ? 'Flat list' : 'Groups'), take: () => {
        const current = view.exploring.get(layout);
        if (current) current.mode = i ? 'Flat list' : 'Groups';
        state.redraw();
      }
    })), { gap: true }
  ] : [];
  if (list.kind === 'through' || list.kind === 'assoc') {   // one step further: the ⋯ holds the route it goes through and the way it is looked at (the owner, 21 December 2026: no "Via ... ƒ" line)
    const entry = view.exploring.get(layout), now = entry?.mode || 'Flat list', ways = ['Flat list', ...(entry?.views || ['Groups']).filter(name => name !== 'Flat list').map(name => name === 'Groups' ? 'Grouped by node' : name)];
    const look = name => ({ word: name, on: now === (name === 'Grouped by node' ? 'Groups' : name), take: () => { const one = view.exploring.get(layout); if (one) one.mode = name === 'Grouped by node' ? 'Groups' : name; state.redraw(); } });
    return [{ word: 'Through', sub: G.followed.routes(state, list) }, { word: 'Look at', sub: ways.map(look) }];
  }
  const set = change => { setView(key, change); state.redraw(); };
  const choose = (title, name, choices) => choices.map(([value, word, face]) => ({ word, face, on: (now[name] || '') === value, take: () => set({ [name]: value }) }));
  const sortWord = { '': 'Date', changed: 'Last changed', name: 'Name', tag: 'Type' };   // one word for a tag as a kind in both menus (the owner: "reconcile two menus")
  const boxes = [...state.el.querySelectorAll(':scope > .lk-list:not([data-kind="section"])')], zone = box.dataset.zone || '';   // moved among the lists of its own section
  const keys = boxes.filter(one => (one.dataset.zone || '') === zone).map(one => one.dataset.key), at0 = keys.indexOf(key);
  const move = by => { orders.set({ ...orders.get(), [view.uuid]: [...boxes.filter(one => (one.dataset.zone || '') !== zone).map(one => one.dataset.key), ...V.moved(keys, key, by)] }); state.again(); };
  const picking = view.picking.has(key);
  // Organize by: Type and Flat list first, then a month or a property as Group by offered them before (the owner, 20 December 2026).
  const by = organized(list) || 'flat', mine = ownWay(list);
  const way = ([value, word, face]) => ({ word, face, on: by === value, take: () => set({ group: value === mine ? '' : value }) });
  const props = offers.groups.filter(name => name !== 'Tag' && name !== 'Month');
  const organize = [...(mine === 'Tag' || offers.groups.includes('Tag') ? [['Tag', 'Type']] : []), ['flat', 'Flat list'], ...(offers.groups.includes('Month') ? [['Month', 'Month']] : [])].map(way);
  if (props.length) organize.push({ gap: true }, ...props.map(name => way([name, name, 'prop'])));   // properties below the ways every list has (the owner, 20 December 2026)
  const timeline = { word: 'Timeline', sub: [
    { word: 'Hidden', on: !now.timeline, take: () => { view.spans.delete(key); view.lanes.delete(key); view.lit.delete(key); set({ timeline: '' }); } }, { word: 'One line', on: now.timeline === 'line', take: () => { view.lanes.delete(key); set({ timeline: 'line' }); } },
    ...offers.groups.filter(name => name !== 'Tag' && name !== 'Month').map(name => ({ word: `By ${name}`, face: 'prop', on: now.timeline === name, take: () => { view.lanes.delete(key); set({ timeline: name }); } })),
    ...(now.timeline ? [{ gap: true }, { word: 'Taller', on: !!now.tall, take: () => set({ tall: now.tall ? '' : '1' }) }] : [])] };
  const date = [{ group: 'Date' }, ...choose('Date', 'date', [['', 'Date or journal'], ...offers.dates.map(name => [name, name === 'Journal' ? 'The day it is written on' : name, name === 'Journal' ? '' : 'prop']), ['none', 'No date']]),
    { gap: true }, ...dayPlaces(now.at === 'start', start => set({ at: start ? 'start' : '' })), { gap: true }, timeline];
  if (only === 'date') return date;   // the label and the days open what is about dates alone; the ⋯ holds the rest
  return [
    ...modes,
    ...(!active ? [{ word: 'Organize by', sub: organize }] : []),
    { word: 'Sort by', sub: choose('Sort by', 'sort', [['', 'Date'], ...offers.sorts.filter(name => !(name === 'tag' && by === 'Tag')).map(name => [name, sortWord[name]])]) },   // by type, sorting by it says nothing
    { gap: true },
    { word: picking ? 'Stop selecting' : 'Select several', take: () => { if (picking) { view.picking.delete(key); view.picked.delete(key); } else view.picking.add(key); state.redraw(); if (!picking) box.querySelector(':scope > .lk-list-head .lk-tick-all')?.focus({ preventScroll: true }); } },   // the keys go to the head's tick box, so Escape ends the picking at once
    ...(at0 > 0 || (at0 >= 0 && at0 < keys.length - 1) ? [{ gap: true }] : []),
    ...(at0 > 0 ? [{ word: 'Move up', take: () => move(-1) }] : []),
    ...(at0 >= 0 && at0 < keys.length - 1 ? [{ word: 'Move down', take: () => move(1) }] : []),
  ];
}
// The one menu of a list's head, whichever way it is opened: the ⋯ on the head, or a right-click anywhere on it.
const menu = (state, box, at, only) => G.menu(at, viewItems(state, box, at, only));
// Every kind of a list with its count, for "and 3 more".
function kindsMenu(state, box, at) {
  const list = box.lkList, now = state.view.kinds.get(list.key) || '';
  G.menu(at, [{ word: 'All', value: String(list.rows.length), on: !now, take: () => { state.view.kinds.delete(list.key); state.redraw(); } },
    ...V.kinds(list.rows).map(one => ({ word: one.name || 'No tag', face: one.name ? 'tag' : '', value: String(one.n), on: now === (one.name || '@none'), take: () => { state.view.kinds.set(list.key, one.name || '@none'); state.redraw(); } }))]);
}
// A press or a key on what a head and its groups offer. True when it was taken.
function act(state, event) {
  const target = event.target, box = target.closest('.lk-list');
  if (!box || box.parentElement !== state.el || !box.lkList || !VIEWED.has(box.lkList.kind)) return false;
  const key = box.lkList.key, view = state.view, press = event.type === 'click' || (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '));
  const action = target.closest('.lk-explore button[data-action]');
  if (action && press) {
    event.preventDefault();
    action.closest('.lk-explore').lkActions[Number(action.dataset.action)](action,event);
    return true;
  }
  if (G.followed.act(state, event, box)) return true;   // the ƒ, a derived relation's tab and its +
  if (event.type === 'contextmenu' && target.closest('.lk-list-head')) { event.preventDefault(); menu(state, box, { x: event.clientX, y: event.clientY, from: target.closest('.lk-list-head') }); return true; }
  if (!press) return false;
  const tab = target.closest('.lk-tab');
  if (tab) {
    event.preventDefault();
    if (tab.classList.contains('lk-tabmore')) kindsMenu(state, box, tab);
    else { const kind = tab.dataset.kind; if (!kind || view.kinds.get(key) === kind) view.kinds.delete(key); else view.kinds.set(key, kind); state.redraw(); }
    return true;
  }
  const dated = target.closest('.lk-head-end .lk-set, .lk-head-end .lk-span');   // what is set and the days: only what is about dates (the owner, 20 December 2026)
  if (dated) { event.preventDefault(); menu(state, box, dated, 'date'); return true; }
  const dots = target.closest('.lk-dots');
  if (dots) { event.preventDefault(); menu(state, box, dots); return true; }
  const source = target.closest('.lk-source-name');
  if (source) { event.preventDefault(); G.touch.open(source.dataset.source, event.shiftKey); return true; }
  const tagged = target.closest('.lk-group-head a.lk-tag[data-tag]');   // a type's heading opens its tag's page; the rest of the line folds (the owner, 20 December 2026: "lack of ability to click on tag")
  if (tagged) { event.preventDefault(); G.touch.open(tagged.dataset.tag, event.shiftKey); return true; }
  const came = target.closest('.lk-group-head a.lk-gvia[data-to]');   // in Derived, the node a type's line came through opens its page
  if (came) { event.preventDefault(); G.touch.open(came.dataset.to, event.shiftKey); return true; }
  const group = target.closest('.lk-group-head');
  if (group) { event.preventDefault(); G.node.moved(state.el, () => { G.node.folded.flip(`${key}/${group.dataset.group}`); state.redraw(); }); return true; }
  return false;
}
/* Dragging. A node's line dragged onto the head of another property's list gets that list's property, pointing here; in Direct,
   onto a type's line that says another property. A list's name dragged above or below another list sets the order of the page's
   lists. Gives back what takes the ears away. */
function drags(state) {
  const el = state.el, view = state.view, doc = el.ownerDocument;
  let moving = null, marked = null;
  const unmark = () => { marked?.removeAttribute('data-drop'); marked = null; };
  const line = (event, box) => box?.lkList?.kind === 'direct' ? event.target.closest?.('.lk-group-head') : null;   // in Direct, the type's line it is over
  const mine = target => { const box = target.closest?.('.lk-list'); return box && box.parentElement === el ? box : null; };
  const where = (event, box) => {
    if (!moving || !box) return '';
    if (moving.kind === 'list') { if (box.dataset.key === moving.key) return ''; const at = box.getBoundingClientRect(); return event.clientY < at.top + Math.min(at.height, 60) / 2 ? 'above' : 'below'; }
    if (box.lkList?.kind === 'direct') { const head = line(event, box), prop = head?.lkGroup?.prop; return prop && !(box.dataset.key === moving.from && prop === moving.via) ? 'into' : ''; }
    return box.lkList?.kind === 'property' && box.dataset.key !== moving.from && event.target.closest('.lk-list-head') ? 'into' : '';
  };
  const start = event => {
    const box = mine(event.target), line = event.target.closest?.('.lk-row > .lk-line'), via = event.target.closest?.('.lk-list-via');
    if (!box || !VIEWED.has(box.lkList?.kind)) return;
    if (line && line.closest('.lk-list') === box && !line.parentElement.dataset.open) moving = { kind: 'node', uuid: line.parentElement.dataset.uuid, from: box.dataset.key, via: line.parentElement.dataset.prop || '', words: line.querySelector('.lk-words')?.innerText || '' };
    else if (via) moving = { kind: 'list', key: box.dataset.key };
    else return;
    event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', moving.uuid || moving.key);
  };
  const over = event => { const box = mine(event.target), at = where(event, box); if (!at) { unmark(); return; } event.preventDefault(); event.dataTransfer.dropEffect = 'move'; const lit = line(event, box) || box; if (marked !== lit) unmark(); marked = lit; lit.dataset.drop = at; };
  const drop = async event => {
    const box = mine(event.target), at = where(event, box), was = moving, head = line(event, box); unmark(); moving = null;
    if (!at || !was) return;
    event.preventDefault();
    if (was.kind === 'list') {
      const keys = [...el.querySelectorAll(':scope > .lk-list')].map(one => one.dataset.key).filter(key => key !== was.key), i = keys.indexOf(box.dataset.key) + (at === 'below' ? 1 : 0);
      keys.splice(i, 0, was.key); orders.set({ ...orders.get(), [view.uuid]: keys }); state.again(); return;
    }
    const into = box.lkList.kind === 'direct' ? box.lkList.parts.find(part => part.prop.title === head?.lkGroup?.prop) : box.lkList;
    if (!into || into.rows.some(row => row.uuid === was.uuid)) return;   // it points here through that property already: nothing to write
    // The way back is the Undo arrow after the line's words, as for every change made from a line.
    try { const here = await G.read.node(view.uuid); await G.undo.after(was.uuid, G.write.setNode(was.uuid, into.prop.ident, here.id), box); state.again(); }   // its arrow on its row in the list it was dropped on
    catch (error) { G.write.refused(`It could not be given ${into.prop.title}`, error); }
  };
  const end = () => { unmark(); moving = null; };
  const ears = [['dragstart', start], ['dragover', over], ['drop', drop], ['dragend', end], ['dragleave', event => { if (!el.contains(event.relatedTarget)) unmark(); }]];
  for (const [type, fn] of ears) el.addEventListener(type, fn);
  return () => { for (const [type, fn] of ears) el.removeEventListener(type, fn); };
}
G.listview = { dayPlaces, state, order, shape, head, items, paint, act, menu, viewOf, setView, VIEWED, drags, dots, organized, ends };
G.listview.CSS = `
/* Derived relations in the tab row (node/followed.js): an arrow from the kinds, the ƒ with its count, kept tabs in the property's face,
   and the one being looked at with a dot (not kept) and a + (keep).  */
.lk-darrow { display: inline-flex; align-items: center; color: var(--lk-off); align-self: center; }
.lk-fx { appearance: none; border: 0; background: none; padding: 0; margin: 0; font: inherit; line-height: 1; color: var(--lk-quiet); cursor: pointer; white-space: nowrap; display: inline-flex; align-items: baseline; gap: .2em; }
.lk-fx:hover, .lk-fx:focus-visible { color: var(--lk-text); outline: none; }
.lk-fx-none { cursor: default; }
.lk-ff { font-family: Georgia, "Times New Roman", serif; font-style: italic; font-size: 1.1em; }
.lk-fx .lk-n { color: var(--lk-quiet); font-variant-numeric: tabular-nums; }
.lk-car { font-size: .6em; margin-left: .2em; }
.lk-comparison { display: inline-flex; align-items: baseline; padding-inline-start: 14px; border-inline-start: 1px solid var(--lk-hair); }
.lk-dtab .lk-field { font-family: var(--lk-prop-face); font-weight: var(--lk-prop-weight); }
.lk-dtab[data-none] { opacity: .45; }
.lk-dnew { display: inline-flex; align-items: baseline; gap: 6px; }
.lk-ddot { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: currentColor; margin-right: 7px; vertical-align: .15em; }
.lk-dkeep { appearance: none; border: 0; background: none; padding: 0; width: 20px; height: 20px; align-self: center; border-radius: var(--lk-corner); color: var(--lk-text); box-shadow: inset 0 0 0 1px var(--lk-line); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.lk-dkeep:hover, .lk-dkeep:focus-visible { background: var(--lk-wash); outline: none; }
/* The kinds, the + and the ⋯ and the days are one run of words that wraps where it must: the + and the ⋯ follow the last kind
   on whichever line it stands, and the days close that line at its right end (the owner, 25 November 2026, of kinds wrapped one
   a line beside the + and the days: "I see a lot of problems with alignment of elements"). */
/* Two lines of a head stand two gaps apart, so the line under a chosen kind (one gap under its word) is nearer to its own
   letters than to the line of the head, or the first row, under it (the owner, 27 November 2026, of that line read as a line
   over the word below: "did you catch this underline issue?"). Measured on 0.5.17, where this head was chosen from: the line
   6 px under the foot of its own letters. */
.lk-list-head > .lk-list-name { flex-wrap: wrap; row-gap: calc(2 * var(--lk-mark-gap)); }
.lk-tabs { display: contents; }
.lk-list-name > .lk-tabs > * { margin-right: 24px; }
.lk-list-name > .lk-tabs > :last-child { margin-right: 0; }
.lk-head-last { flex: none; display: inline-flex; align-items: baseline; white-space: nowrap; }
.lk-head-do { flex: none; align-self: baseline; display: inline-flex; align-items: center; gap: 12px; height: 24px; margin-left: 8px; }   /* the + and the ⋯ follow the last word, on whichever line it stands */
.lk-tab { appearance: none; position: relative; border: 0; background: none; padding: 0; margin: 0; font: inherit; line-height: 1; color: var(--lk-quiet); cursor: pointer; white-space: nowrap; }
.lk-tab:hover, .lk-tab:focus-visible { color: var(--lk-text); outline: none; }
.lk-tab:not(.lk-dtab):not([data-kind=""]):not(.lk-tabmore):not(.lk-newtab):not([data-kind="@none"]) { font-family: var(--lk-tag-face); }   /* a kind is a tag: in the tag's face */
.lk-tab.on { color: var(--lk-text); }
.lk-tab.on::after { content: ""; position: absolute; left: 0; right: 0; bottom: calc(-1 * var(--lk-mark-gap)); height: 1px; background: currentColor; }   /* the chosen kind underlined across its word and count, a line under them, as before the rebuild (the owner's choice, 26 November 2026) */
.lk-tab .lk-n { margin-left: .25em; color: var(--lk-quiet); font-variant-numeric: tabular-nums; }
.lk-group-head .lk-n, .lk-since .lk-n { margin-left: .25em; font-size: var(--lk-small); font-weight: 400; color: var(--lk-off); font-variant-numeric: tabular-nums; }
/* A type's count in a small circle: a ring of a hairline, the number in its middle; two digits or more draw it out into a
   capsule of the same height (the owner, 21 December 2026: "put a small circle around the number count next to types").
   A type's alone: a month's or a value's heading keeps its plain count. */
.lk-group-head > a.lk-tag + .lk-n { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 18px; height: 18px; padding: 0 4px; margin-left: 6px; border: 1px solid var(--lk-line); border-radius: var(--lk-corner-round); font-size: 11px; line-height: 1; }
.lk-tabmore { text-decoration: underline; text-decoration-color: var(--lk-link); text-decoration-thickness: var(--lk-link-width); text-underline-offset: 3px; }
.lk-newtab { font-size: var(--lk-small); }
.lk-today { font-size: var(--lk-small); color: var(--lk-quiet); white-space: nowrap; }
.lk-dots, .lk-set { appearance: none; border: 0; background: none; padding: 0; font: inherit; cursor: pointer; color: var(--lk-quiet); }
.lk-dots { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; margin-left: 2px; border-radius: var(--lk-corner); opacity: .55; }
.lk-dots:hover, .lk-dots:focus-visible { opacity: 1; background: var(--lk-wash); outline: none; }
.lk-head-end { flex: none; margin-left: auto; display: inline-flex; align-items: baseline; gap: 12px; padding-left: 12px; white-space: nowrap; line-height: 24px; }
.lk-head-end .lk-span { margin-left: 0; padding-left: 0; font-size: var(--lk-small); color: var(--lk-quiet); font-variant-numeric: tabular-nums; }
.lk-head-end > * { line-height: 1; }
/* A strut at the start of the + and ⋯, and of the days: each is a line 24 high standing on the words' baseline, on whichever
   line of the head it falls (the gap after the strut is taken back). */
.lk-head-do::before, .lk-head-end::before { content: "\\200b"; width: 0; margin-right: -12px; }
/* A kind (in the tag's face) stands on a line of the words' face, so every line of the head is 24 high on one baseline. */
.lk-tab::before, .lk-head-do::before, .lk-head-end::before { font-family: var(--ls-font-family, inherit); font-size: var(--lk-line-size); font-weight: 400; line-height: 24px; }
.lk-tab::before { content: "\\200b"; }
/* Days that are not shown take no line: none to say, or a place too narrow for them. */
.lk-head-end:empty::before { content: none; }
@container lk-list (max-width: 300px) { .lk-head-end:not(:has(> :not(.lk-span)))::before { content: none; } }
.lk-set { font-size: var(--lk-small); }
.lk-set:hover, .lk-set:focus-visible { color: var(--lk-text); outline: none; }
.lk-head-end .lk-span { cursor: pointer; }
.lk-head-end .lk-span:hover { color: var(--lk-text); }
.lk-group-head, .lk-since { display: flex; align-items: center; gap: var(--lk-mark-gap); min-height: var(--lk-line-h); margin: 6px 0 0 calc(var(--lk-daycol, 0px)); color: var(--lk-quiet); font-size: var(--lk-line-size); cursor: default; border-radius: var(--lk-corner); }
.lk-explore { font-size: .9em; overflow-x: auto; padding: 5px 0 9px; color: var(--lk-quiet); }
.lk-explore button { font: inherit; text-align: left; padding: 2px 4px; border: none; color: inherit; background: none; cursor: pointer; }
.lk-explore button:hover { text-decoration: underline; }
.lk-explore .lk-result { color: var(--lk-text); }
.lk-explore .lk-scope { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin: 3px 0 6px; }
.lk-explore .lk-axis, .lk-explore .lk-chip { border-radius: 6px; background: color-mix(in srgb, currentColor 8%, transparent); padding: 3px 8px; color: var(--lk-text); }
.lk-scope .lk-axis { margin-left: auto; }
.lk-explore .lk-segment { margin: 9px 0; }
.lk-segment > div { padding-left: 14px; }
.lk-explore progress { margin-left: 10px; height: 9px; width: 35%; accent-color: var(--lk-quiet); }
.lk-explore table { width: 100%; border-collapse: collapse; }
.lk-explore :is(th,td) { padding: 5px; text-align: left; min-width: 8em; border-bottom: 1px solid color-mix(in srgb,currentColor 16%,transparent); }
.lk-source-group button { border: 0; background: none; padding: 0; cursor: pointer; color: inherit; font: inherit; }
.lk-source-group .lk-source-name { font-weight: 550; color: var(--lk-text); text-align: left; }
.lk-source-name:hover { text-decoration: underline; }
.lk-group-head.lk-source-group .lk-fold[aria-expanded="false"] svg { transform: none; }
.lk-group-head:first-child { margin-top: 0; }
.lk-group-head > a.lk-tag { font-size: calc(var(--lk-words-size) * 1.125); line-height: var(--lk-line-h); }   /* a type's heading 18, over the 16 of its nodes' words, so what is said after it ("with", the property) can be read at 13 and 14 (the owner, 21 December 2026: "make type large so via.... and with... can be larger") */
/* In Direct, the property on a type's line: in a property's own look (the mono face, grey, regular), as large as the name after
   "via" in a Derived row (the owner, 21 December 2026: "payment source should be same size as the text after via"), the page's
   diamond after it in the same grey. */
.lk-group-head > .lk-group-prop { display: inline-flex; align-items: center; min-width: 0; margin-left: 10px; color: var(--lk-quiet); font-family: var(--lk-prop-face); font-weight: var(--lk-prop-weight); font-size: var(--lk-line-size); letter-spacing: -.01em; line-height: var(--lk-line-h); white-space: nowrap; }
.lk-group-head > .lk-fold + .lk-group-prop { margin-left: 0; }   /* flat: the property's line alone */
.lk-group-head > .lk-gwith { margin-left: 10px; font-size: var(--lk-small); color: var(--lk-off); }   /* "with", as "via" is drawn: smaller and lighter than the property after it */
.lk-group-head > .lk-gwith + .lk-group-prop { margin-left: 4px; }
/* In Derived, the node a type's nodes came through, after a small "via" as the property stands after "with", as large and as grey */
.lk-group-head > .lk-gwith + .lk-gvia { margin-left: 4px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--lk-line-size); line-height: var(--lk-line-h); color: var(--lk-quiet); text-decoration: none; cursor: pointer; }
.lk-group-head > .lk-gvia:hover { color: var(--lk-text); }
.lk-group-prop > .lk-prop { font-size: inherit; color: inherit; overflow: hidden; text-overflow: ellipsis; }
.lk-group-prop > .lk-pill-page { flex: none; width: 1.1em; height: 1.1em; margin-left: .3em; background: currentColor; -webkit-mask: var(--lk-kind-page) center / 100% 100% no-repeat; mask: var(--lk-kind-page) center / 100% 100% no-repeat; }   /* a type's heading as large as a tag after a node's words, one size for a tag everywhere (the owner: "small font of tag headers") */
.lk-day-end > .lk-rows > :is(.lk-group-head, .lk-since) { margin-left: 0; }   /* the day at the line's end: nothing stands before a heading (it stood a day's width in) */
.lk-group-head:focus-visible { outline: none; background: var(--lk-wash); }
.lk-group-head .lk-fold { opacity: 1; margin-top: 0; }
.lk-group-head[aria-expanded="false"] .lk-fold svg { transform: none; }
.lk-group-head .lk-fold svg { transform: rotate(90deg); }
.lk-group-head { font-size: var(--lk-small); }
.lk-group-name { font-weight: 600; color: var(--lk-quiet); }   /* a group's name: the one form (13px, semibold, quiet), as Todo's and Search's (the owner, 2 December 2026) */
.lk-since { margin-top: 10px; padding-left: 18px; gap: 4px; }
.lk-since::after { content: ""; flex: 1; height: 1px; margin-left: 8px; background: var(--lk-hair); }
.lk-row.lk-faint > .lk-line, .lk-row.lk-faint > .lk-day { opacity: .5; }
.lk-menu .lk-item-value { margin-left: auto; padding-left: 16px; color: var(--lk-quiet); font-size: var(--lk-small); white-space: nowrap; }
.lk-list[data-drop="into"] > .lk-list-head, .lk-group-head[data-drop="into"] { background: var(--lk-lit); }
.lk-list[data-drop="above"] { box-shadow: 0 -2px 0 0 var(--lk-text); }
.lk-list[data-drop="below"] { box-shadow: 0 2px 0 0 var(--lk-text); }
.lk-list-via[draggable="true"] { cursor: grab; }
/* Where the place is not wide (the sidebar, a page beside an open sidebar) the days have a line of their own under the head's
   words, on the words' edge: never alone at the right end of a line of their own. */
@container lk-list (max-width: 420px) { .lk-head-end { flex: 0 0 100%; margin-left: 0; padding-left: 0; justify-content: flex-start; } .lk-head-end .lk-span { display: inline; } }
@container lk-list (max-width: 300px) { .lk-list-name > .lk-tabs > * { margin-right: 14px; } .lk-list-name > .lk-tabs > :last-child { margin-right: 0; } }
/* Narrower than the last word with the + and the ⋯ (both sidebars open in a small window), they go under it, on the head's edge,
   instead of running out of the list and under the sidebar (F183). */
@container lk-list (max-width: 200px) { .lk-head-last { flex-wrap: wrap; flex-shrink: 1; max-width: 100%; } .lk-head-last > .lk-head-do { margin-left: 0; } .lk-head-last > .lk-head-do > .lk-plus { margin-left: -4px; } .lk-head-last > :first-child { margin-right: 8px; } }`;
})();
