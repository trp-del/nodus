/* The review asked in small steps, as the research of 20 December 2026 found best for small models (reports/Prompting local LLMs
   for ontology review.md; the owner: "is this considered best practice for tasks like this", then "yes build those changes into
   the test"). Tried in the review trial (core/reviewtrial.js, tend/reviewtrial.js) beside the plain way of core/tagreview.js; the
   review in To tidy still asks the plain way until the counts say which it should be. No Logseq here.
   What changes, each from a measured result:
     few choices     never more than nine names at once (small models fall fastest on long lists): a tag is placed by going down
                     the tree one level at a time, doubles are looked for only among tags of the same part of the tree (where the
                     tag stands, and where the model would file it) or sharing a word, and among properties holding the same kind
                     of thing, eight at a time
     the tree shown  each choice is a group with the tags under it, said with its path from the top (a flat list of the broad
                     tags cost small models a third of their right answers)
     lasts/happens   asked first as a question of its own, in everyday words, and used to start on the right side of the tree
                     (asked so, models of Inkling's size were right nine times in ten)
     a second look   nothing is suggested on one answer: a move is weighed against where the tag is now, a double must hold both
                     ways round ("would every A also be a B", and back), a property that may not belong is asked whether it tells
                     of the tag's own thing, a property double whether the two record one fact, and what a property points to is
                     weighed against what it holds now, with "either is fine" among the answers (models say "same" and "wrong"
                     too easily, and seldom say None)
     shuffled        the choices in an order that differs from question to question (small models favour the head of a list),
                     the same on every run
   Not here, as made-up notes cannot show it: counting what the notes hold before asking (a property seldom filled on a tag,
   the tags the pages a property holds already have). Not tried: asking three times in three orders.
     staged(set, ask, opts)   (a promise) set: { tags, props, given, notes } as core/tagreview.js reads them; ask(text, names,
                     about) -> (a promise) one of names or null, about: { step, of } for a stand-in; opts.each(done, of all),
                     opts.stopped() -> true to end early. -> { place: Map tag id -> tag id | null (null: stays), twin: Map tag id
                     -> tag id | null, fit: Map tag id -> ident | null, propTwin: Map ident -> ident | null, range: Map ident ->
                     tag id | null, calls, most (the longest list of choices shown), error? }; what was not reached has no entry
     LAST, HAPPEN, YES, NO, NONE   the fixed answers */
(function (root) {
const node = typeof module !== 'undefined' && module.exports;
const R = node ? require('./tagreview.js') : root.PluginDoor.tagReview;
const LAST = 'Things that last', HAPPEN = 'Things that happen', YES = 'Yes', NO = 'No', NONE = R.NONE, EITHER = 'Either is fine', AT_ONCE = 8;
const KINDS = 'Some notes are about things that last: a friend, a shop, a town, a tool, a letter, a membership. Others are about things that happen at a time: a wedding, a delivery, a concert, an exam, a repair.';
// an order that differs by seed and is the same on every run
function mixed(list, seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const parts = (list, n) => { const out = []; for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n)); return out; };
const words = title => new Set(String(title).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 4));
async function staged(set, ask, opts = {}) {
  const { tags, props, given, notes } = set, { ups, kids, aboveOf, belowOf } = R.line;
  const out = { place: new Map(), twin: new Map(), fit: new Map(), propTwin: new Map(), range: new Map(), calls: 0, most: 0 };
  const t = id => tags.get(id).title, idOf = new Map([...tags.values()].map(x => [x.title, x.id])), say = id => R.say(tags, notes, id);
  const path = id => { const line = [t(id)], seen = new Set([id]); let at = id; while ((at = ups(tags, at)[0]) != null && !seen.has(at)) { seen.add(at); line.unshift(t(at)); } return line.map(x => `"${x}"`).join(' > '); };
  const q = async (text, names, about) => { out.calls++; out.most = Math.max(out.most, names.length); const said = await ask(text, names, about); return names.includes(said) ? said : null; };
  const tops = [...tags.keys()].filter(id => !ups(tags, id).length), rest = [...tags.keys()].filter(id => ups(tags, id).length);
  const shown = [...props.values()].filter(p => !p.hidden && String(p.title || '').trim()), on = new Map();
  for (const [tag, idents] of given) for (const i of idents) if (tags.has(tag)) (on.get(i) || on.set(i, []).get(i)).push(tag);
  const fits = [...tags.keys()].filter(id => new Set((given.get(id) || []).filter(i => props.get(i) && !props.get(i).hidden)).size >= 2);
  const ranged = shown.filter(p => p.type === 'node' && (p.range || []).some(id => tags.has(id)) && (on.get(p.ident) || []).length);
  const all = rest.length * 3 + fits.length + shown.length + ranged.length; let done = 0;
  const step = () => { opts.each?.(++done, all); if (opts.stopped?.()) throw Object.assign(new Error('stopped'), { stopped: true }); };
  // which top holds what lasts and which what happens: as most of the tags under it were said to be
  const kind = new Map(), side = new Map();
  const startOf = said => { const mine = tops.filter(top => side.get(top) === said); return mine.length === 1 ? mine[0] : null; };
  // down the tree one level at a time from the top of its side: -> { at: the tag chosen (null: none), first: the first step taken }
  async function descend(said, skip, leaves, ask1) {
    let at = startOf(said), first = null;
    for (let depth = 0; depth < 8; depth++) {
      const pool = (at == null ? tops : kids(tags, at)).filter(o => !skip.has(o) && (leaves || at == null || kids(tags, o).length));
      if (!pool.length) break;
      const got = await ask1(at, mixed(pool, `${depth} ${at} ${[...skip][0] ?? ''}`));
      if (got == null) break;
      at = got; first ??= got;
    }
    return { at, first };
  }
  const group = id => `- "${t(id)}"${kids(tags, id).length ? ` (holds: ${kids(tags, id).slice(0, 9).map(k => `"${t(k)}"`).join(', ')})` : say(id).replace(/^"[^"]*"/, '')}`;
  const topGroup = id => { let at = id; const seen = new Set(); while (at != null && !seen.has(at)) { seen.add(at); const up = ups(tags, at)[0]; if (up == null || !ups(tags, up).length) return at; at = up; } return id; };
  try {
    // 1. does it last or happen
    for (const id of rest) {
      kind.set(id, await q(`Someone keeps notes and gives them tags. ${KINDS}\n\nThe tag ${say(id)}.\n\nAre "${t(id)}" notes about things that last, or about things that happen?`, [LAST, HAPPEN], { step: 'kind', of: id }));
      step();
    }
    for (const top of tops) { const below = [...belowOf(tags, top)], last = below.filter(id => kind.get(id) === LAST).length, happen = below.filter(id => kind.get(id) === HAPPEN).length; side.set(top, last > happen ? LAST : happen > last ? HAPPEN : null); }
    // 2. where a tag belongs
    const chosen = new Map();
    for (const id of tops) { out.place.set(id, null); out.twin.set(id, null); }
    for (const id of rest) {
      const skip = new Set([id, ...belowOf(tags, id)]), now = ups(tags, id)[0];
      const { at, first } = await descend(kind.get(id), skip, false, async (under, pool) => {
        const self = under == null ? null : `Directly under "${t(under)}"`, names = [...pool.map(t), ...(self ? [self] : [])];
        const said = await q(`Someone files their note tags in a tree. The tag ${say(id)} needs its place.\n\n${under == null ? 'At the top of the tree are' : `Under ${path(under)} are`} these groups:\n${pool.map(group).join('\n')}\n\nWhich group should "${t(id)}" go in?${self ? ` If it fits none of them and belongs straight under "${t(under)}", answer ${self}.` : ''}`, names, { step: 'group', of: id, under });
        return said == null || said === self ? null : idOf.get(said);
      });
      chosen.set(id, first);
      if (at == null || at === now || ups(tags, id).includes(at)) out.place.set(id, null);
      else {
        const a = `Under "${t(at)}"`, b = `Under "${t(now)}"`;
        const said = await q(`Someone files their note tags in a tree. A tag belongs under another only if it is a kind of it: every note with the lower tag could have the upper one too.\n\nThe tag ${say(id)} is filed under ${path(now)} now. It could be filed under ${path(at)} instead${kids(tags, at).length ? `, beside ${kids(tags, at).filter(k => k !== id).slice(0, 6).map(k => `"${t(k)}"`).join(', ')}` : ''}.\n\nWhich is the right place for "${t(id)}"?`, mixed([a, b], id), { step: 'weigh', of: id, to: at });
        out.place.set(id, said === a ? at : null);
      }
      step();
    }
    // 3. two names for one tag: among the tags of its part of the tree, where it stands and where it would be filed
    const part = new Map(rest.map(id => [id, new Set([topGroup(id), chosen.get(id) != null ? topGroup(chosen.get(id)) : topGroup(id)])]));
    for (const id of rest) {
      const not = new Set([id, ...aboveOf(tags, id), ...belowOf(tags, id)]), mine = part.get(id), my = words(t(id));
      const near = rest.filter(o => !not.has(o) && ([...part.get(o)].some(g => mine.has(g)) || ups(tags, o)[0] === ups(tags, id)[0] || [...words(t(o))].some(w => my.has(w))));
      const one = async list => { const said = await q(`Someone's note tags:\n${list.map(o => `- ${say(o)}`).join('\n')}\n\nAnd this one: ${say(id)}\n\nTwo tags are doubles only if they are for exactly the same kind of note, so that one could be removed and its notes given the other. A tag that is a kind of another, a part of it, or only near it is not its double.\n\nIs "${t(id)}" a double of one of the tags above? Answer with that tag, or ${NONE}.`, [...list.map(t), NONE], { step: 'double', of: id }); return said == null || said === NONE ? null : idOf.get(said); };
      let won = []; for (const list of parts(mixed(near, `twin ${id}`), AT_ONCE)) { const got = await one(list); if (got != null) won.push(got); }
      let other = won.length > 1 ? await one(won) : won[0] ?? null;
      if (other != null) {
        const way = (a, b) => q(`Someone's note tags: ${say(a)} and ${say(b)}.\n\nWould every note tagged "${t(a)}" also be rightly tagged "${t(b)}"?`, [YES, NO], { step: 'both', of: a, to: b });
        if (await way(id, other) !== YES || await way(other, id) !== YES) other = null;
      }
      out.twin.set(id, other); step();
    }
    // 4. a property on the wrong tag
    for (const id of fits) {
      const mine = mixed([...new Set(given.get(id))].map(i => props.get(i)).filter(p => p && !p.hidden), `fit ${id}`);
      const said = await q(`Someone's notes tagged ${say(id)} have these properties:\n${mine.map(p => `- ${R.propSay(tags, p)}`).join('\n')}\n\nWhich one of these properties does not belong on "${t(id)}" notes? If they all belong, answer ${NONE}.`, [...mine.map(p => p.title), NONE], { step: 'fit', of: id });
      let off = mine.find(p => p.title === said) || null;
      if (off) { const own = `It tells something about the "${t(id)}"`, else_ = 'It tells something about another thing'; if (await q(`Someone's notes tagged ${say(id)} have the property ${R.propSay(tags, off)}.\n\nDoes "${off.title}" tell something about the "${t(id)}" itself, or about another thing?`, mixed([own, else_], off.ident), { step: 'own', of: id, to: off.ident }) !== else_) off = null; }
      out.fit.set(id, off ? off.ident : null); step();
    }
    // 5. two names for one property: among those that hold the same kind of thing
    const line = id => new Set([id, ...aboveOf(tags, id), ...belowOf(tags, id)]);
    const alike = (a, b) => a.type === b.type && (a.type !== 'node' || !(a.range || []).length || !(b.range || []).length || a.range.some(x => tags.has(x) && b.range.some(y => line(x).has(y))));
    const tell = p => `"${p.title}" (${R.propSay(tags, p).replace(/^"[^"]*" \(|\)$/g, '')}; ${(on.get(p.ident) || []).length ? `on ${on.get(p.ident).map(x => `"${t(x)}"`).join(', ')} notes` : 'on no tag'})`;
    const byTitle = new Map(shown.map(p => [p.title, p]));
    for (const prop of shown) {
      const near = shown.filter(o => o.ident !== prop.ident && o.title.trim().toLowerCase() !== prop.title.trim().toLowerCase() && alike(prop, o));
      const one = async list => { const said = await q(`Someone's note properties:\n${list.map(o => `- ${tell(o)}`).join('\n')}\n\nAnd this one: ${tell(prop)}\n\nTwo properties are doubles only if they record the same fact about a note, so that one could be removed and its values moved to the other.\n\nIs "${prop.title}" a double of one of the properties above? Answer with that property, or ${NONE}.`, [...list.map(o => o.title), NONE], { step: 'propDouble', of: prop.ident }); return said == null || said === NONE ? null : byTitle.get(said); };
      let won = []; for (const list of parts(mixed(near, `prop ${prop.ident}`), AT_ONCE)) { const got = await one(list); if (got) won.push(got); }
      let other = won.length > 1 ? await one(won) : won[0] ?? null;
      if (other && await q(`Two of someone's note properties: ${tell(prop)} and ${tell(other)}.\n\nDo these two record the same fact about a note, under two names?`, [YES, NO], { step: 'sameFact', of: prop.ident, to: other.ident }) !== YES) other = null;
      out.propTwin.set(prop.ident, other ? other.ident : null); step();
    }
    // 6. what a property's pages should be tagged
    for (const prop of ranged) {
      const where = on.get(prop.ident), now = prop.range.filter(id => tags.has(id)), lead = `In someone's notes, the property "${prop.title}" is on notes tagged ${where.map(say).join(', ')}. It points to another page.`;
      const said = await q(`${lead}\n\n${KINDS}\n\nDoes "${prop.title}" point to a thing that lasts, or to something that happens?`, [LAST, HAPPEN], { step: 'rangeKind', of: prop.ident });
      const { at } = await descend(said, new Set(), true, async (under, pool) => {
        const self = under == null ? null : `Any "${t(under)}"`, names = [...pool.map(t), ...(self ? [self] : [])];
        const got = await q(`${lead}\n\n${under == null ? 'The tags at the top of the tree' : `The tags under ${path(under)}`}:\n${pool.map(group).join('\n')}\n\nWhich tag should the page "${prop.title}" points to have?${self ? ` If any of them would do, answer ${self}.` : ''}`, names, { step: 'rangeGroup', of: prop.ident, under });
        return got == null || got === self ? null : idOf.get(got);
      });
      let to = at != null && !now.includes(at) && !where.includes(at) ? at : null;
      if (to != null) { const a = `"${t(to)}"`, b = now.map(x => `"${t(x)}"`).join(' or '); if (await q(`${lead} Those pages are tagged ${b} now. They could be tagged ${path(to)} instead.\n\nWhich tag should the pages "${prop.title}" points to have?`, [...mixed([a, b], prop.ident), EITHER], { step: 'rangeWeigh', of: prop.ident, to }) !== a) to = null; }
      out.range.set(prop.ident, to); step();
    }
  } catch (error) { if (!error?.stopped) out.error = String(error?.message || error); else out.stopped = true; }
  return out;
}
const api = { staged, LAST, HAPPEN, YES, NO, NONE, EITHER };
if (node) module.exports = api;
else (root.PluginDoor ||= {}).stagedReview = api;
})(typeof window !== 'undefined' ? window : globalThis);
