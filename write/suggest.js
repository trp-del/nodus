/* WRITING: a tag suggested by Apple's on-device model (the owner, 21 December 2026: "build plugin feature to nodus to use AFM 3 Core
   via fm serve", then "Yes, build it" to the drawing below). Off until switched on; it never runs by itself.
   In a bullet with no tag, Option-Return asks the model, and a line under the words says what came of it:
       Hotel Stay          ⌥↩ tag it
   Option-Return again, or a press on the name, puts the tag on the bullet (a step of Logseq's Undo). Writing on, leaving the bullet
   or Escape lets the line go; nothing is written without that second press. The first press does not take Return, which stays
   Logseq's own (a new bullet).
   What is asked, and why it is asked so, is in core/tagchoice.js: the person's own tags drawn as an outline, four of their own
   tagged bullets that read most like this one as examples, plain words back. ground/afm.js reaches the model, `fm serve`, which
   the person runs (tools/afm-at-login.sh starts it at login). A tag the model names that is not one of theirs is never used, and
   a top group alone is no tag.
   Said plainly on the line, and staying until the bullet is left or written on: the model is not running, is not ready, would not
   read the note, or found no tag that fits. Never a guess shown as a fact. Nothing of a note is written to the console.
   Values (the owner, 21 December 2026: "ok lets try properties now", shown the line below, "this. lets develop it"): the same key
   in a bullet that has a tag asks what its empty properties hold, as its words state them:
       Amount 85    Date Mar 3    Payee Plumber          ⌥↩ fill in
   Option-Return writes them all, a press on one writes that one (each is a step of Undo, written only into a property still empty
   and only while the words are those the answer was for). What the words do not state stays empty. How the model is asked, and what
   is let stand of its answer, is core/propchoice.js. A switch of its own, "Also suggest values", is on once the part is. */
(function () {
const G = window.PluginDoor;
const KEYS = /Mac/i.test(navigator.platform || navigator.userAgent) ? '⌥↩' : 'Alt-Enter';
const CSS = `
/* The line is the plugin's own, under the words of the bullet being written in, in the faint of a suggestion: the tag in a tag's own
   face with the dashed line under it that says "not written yet" (as the old Auto-fill's did), the key beside it in the small grey of
   the plugin's hints. The words said are the same height as the tag, so the line never changes height as the answer comes. */
.lk-sg-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; padding: 0 0 2px; min-height: 1.5em; user-select: none; animation: lk-sg-in .15s ease; }
.lk-sg { display: inline-flex; align-items: baseline; border-radius: var(--lk-corner); cursor: pointer; white-space: nowrap; outline: none; }
.lk-sg-tag { font-family: var(--lk-tag-face); font-size: var(--lk-tag-size); color: var(--lk-quiet); text-decoration: underline dashed var(--lk-line); text-decoration-thickness: 1px; text-underline-offset: 4px; }
.lk-sg:is(:hover, :focus-visible) .lk-sg-tag { color: var(--lk-text); text-decoration-color: var(--lk-quiet); }
.lk-sg-prop { font-family: var(--lk-prop-face); font-size: var(--lk-prop-size, 12px); color: var(--lk-quiet); margin-right: 4px; }
.lk-sg-value { font-size: var(--lk-line-size); color: var(--lk-quiet); text-decoration: underline dashed var(--lk-line); text-decoration-thickness: 1px; text-underline-offset: 4px; }
.lk-sg:is(:hover, :focus-visible) .lk-sg-value { color: var(--lk-text); text-decoration-color: var(--lk-quiet); }
.lk-sg-say { font-size: var(--lk-small); color: var(--lk-quiet); }
.lk-sg-key { font-size: var(--lk-small); color: var(--lk-off, var(--lk-quiet)); }
@keyframes lk-sg-in { from { opacity: 0; } }`;
const SAY = {
  off: 'Apple’s model is not running. Start it with fm serve.',
  net: 'This Logseq cannot reach Apple’s model.',
  port: 'The port in Preferences is not a port.',
  declined: 'The model would not read this note. Nothing is offered.',
  none: 'No tag fits.',
  tagged: 'This bullet already has a tag.',
  full: 'Nothing is left to fill in.',
  nofit: 'Nothing in these words fills a property.',
  tags: 'You have no tags yet.',
};
G.part({
  key: 'afmTag', title: 'Suggest a tag and its values', defaultOn: false,
  about: 'In a bullet with no tag, press Option-Return and Apple’s on-device model suggests one of your tags; in a tagged bullet it suggests what its empty properties hold, as its words state them. Press again to take it; nothing is written until you do. Needs fm serve running on this Mac. Nothing leaves it.',
  settings: [{ key: 'afmValuesOn', type: 'boolean', default: true, title: 'Also suggest values', description: 'In a bullet that has a tag, Option-Return offers what its empty properties hold, as its words state them.' },
    { key: 'afmPort', type: 'string', default: '1976', title: 'Port of fm serve', description: 'Where fm serve listens on this Mac. Its own start is port 1976.' }],
  start(base) {
    let now = null;     // { uuid, words, busy, tag?, path? }: the line standing under the bullet being written in
    let serial = 0;     // each press has its own; an answer that is not the latest is let go
    const put = (uuid, parts, hold) => {
      const line = G.touch.writingLine(uuid);
      if (!line) return;
      const key = JSON.stringify(parts);
      if (line.at?.dataset.key === key) return;
      line.at?.remove();
      const el = G.host().createElement('div');
      el.className = 'lk-typing lk-sg-line'; el.dataset.key = key;
      for (const part of parts) {
        const piece = G.host().createElement('span');
        if (part.ident) {
          piece.className = 'lk-sg'; piece.setAttribute('role', 'button'); piece.tabIndex = -1; piece.dataset.ident = part.ident; piece.title = `${part.prop}: ${part.value}. Not written yet. Click to write just this one.`;
          const name = G.host().createElement('span'); name.className = 'lk-sg-prop'; name.textContent = part.prop;
          const value = G.host().createElement('span'); value.className = 'lk-sg-value'; value.textContent = part.value; piece.append(name, value);
        } else if (part.tag) {
          piece.className = 'lk-sg'; piece.setAttribute('role', 'button'); piece.tabIndex = -1; piece.title = `${part.path}. Not written yet. Click to put it on the bullet.`;
          const name = G.host().createElement('span'); name.className = 'lk-sg-tag'; name.textContent = part.tag; piece.append(name);
        } else { piece.className = part.say ? 'lk-sg-say' : 'lk-sg-key'; piece.textContent = part.say || part.key; }
        el.append(piece);
      }
      const stop = event => { event.preventDefault(); event.stopPropagation(); };
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) el.addEventListener(type, stop, true);   // the words keep the keys
      el.addEventListener('click', event => { stop(event); const chip = event.target.closest('.lk-sg'); if (chip && now?.uuid === uuid && (now.tag || now.offers)) take(uuid, chip.dataset.ident || null); }, true);
      line.put(el);
    };
    const clear = () => { now = null; serial++; for (const el of G.host().querySelectorAll('.lk-sg-line')) el.remove(); };
    const say = (uuid, why, reason) => { if (now?.uuid === uuid) now.busy = false; put(uuid, [{ say: why === 'model' ? `Apple’s model is not ready on this Mac${reason ? `: ${reason}` : ''}.` : SAY[why] }]); };
    const same = (uuid, mine, words) => serial === mine && now?.uuid === uuid && (G.touch.writing()?.value ?? null) === words;   // still the same press, bullet and words
    async function ask(uuid) {
      const mine = ++serial, box = G.touch.writing(), words = box?.value ?? '';
      now = { uuid, words, busy: true };
      if (!words.trim()) { clear(); return; }
      put(uuid, [{ say: 'Asking Apple’s model…' }]);
      try {
        const node = await G.read.node(uuid);
        if (!node) { clear(); return; }
        const [held, tags, filed, where] = await Promise.all([G.read.tagsOf(node.id), G.read.tags(), G.read.filed(), G.read.where([node.id])]);
        if (!same(uuid, mine, words)) return;
        if (held.length || /(^|\s)#\S/.test(words)) { if (held.length && G.on('afmValues')) await askValues(uuid, mine, words, node, held, tags, filed, where); else say(uuid, 'tagged'); return; }
        if (!tags.size) { say(uuid, 'tags'); return; }
        const uses = new Map(); for (const one of filed) for (const id of one.tags) uses.set(id, (uses.get(id) || 0) + 1);
        const tree = G.tagChoice.fit(G.tagChoice.tree(tags, uses)), page = (where.get(node.id) || [])[0], question = G.tagChoice.question(tree, page && !page.day ? page.words : '', words, filed);
        const answer = await reply(uuid, mine, words, question);
        if (!answer || !same(uuid, mine, words)) return;
        const chosen = G.tagChoice.choose(tree, answer.text);
        if (!chosen || chosen.top) { say(uuid, 'none'); return; }
        now = { uuid, words, busy: false, tag: chosen.tag, path: chosen.path.map(one => one.name).join(' › ') };
        put(uuid, [{ tag: chosen.tag.name, path: now.path }, { key: `${KEYS} tag it` }]);
        console.info(`Logseq Plugin: a tag was suggested for bullet ${uuid} by the on-device model (${answer.ms} ms, ${question.examples} examples)`);
      } catch (error) { console.error('Logseq Plugin: a tag could not be suggested', error?.message); if (serial === mine) clear(); }
    }
    // What the model says, or why it said nothing (put on the line); null where there is no answer to use.
    async function reply(uuid, mine, words, question) {
      try { return await G.afm.ask(question.instructions, question.prompt); }
      catch (error) {
        if (!same(uuid, mine, words)) return null;
        if (error.cannot === 'off') { const st = await G.afm.status(); say(uuid, st.ready ? 'declined' : st.why, st.reason); } else say(uuid, SAY[error.cannot] ? error.cannot : 'declined');
        return null;
      }
    }
    // The names a property may take: the nodes of the tags its values must hold, else every page of the person's own.
    async function candidates(prop) {
      const nodes = prop.range?.length ? (await G.read.tagged(prop.range)).map(one => ({ id: one.id, title: one.words })) : (await G.read.pageNames()).map(one => ({ id: one.id, title: one.title }));
      return nodes.map(one => ({ id: one.id, title: String(one.title || '').split('\n')[0].trim() })).filter(one => one.title).slice(0, 3000);
    }
    async function askValues(uuid, mine, words, node, held, tags, filed, where) {
      const P = G.propChoice, [empties, choices, schema] = await Promise.all([G.read.emptiesOf([uuid]), G.read.choices(), G.read.schema()]);
      const gap = empties.get(uuid), all = [...(gap?.given || []), ...(gap?.seldom || [])];
      const props = all.map(prop => { const list = choices.get(prop.ident) || []; return { ident: prop.ident, title: prop.title, kind: P.kind(prop, list), choices: list.map(one => one.text), range: prop.range }; }).filter(prop => prop.kind);
      if (!same(uuid, mine, words)) return;
      if (!props.length) { say(uuid, all.length ? 'nofit' : 'full'); return; }
      const known = { names: {}, choices: {} };
      for (const prop of props) { if (prop.kind === 'choice') known.choices[prop.ident] = choices.get(prop.ident); else if (prop.kind === 'name') known.names[prop.ident] = await candidates(prop); }
      // four of the person's own bullets of these tags that read most like this one, with what they hold as their words say it
      const kinds = {}; for (const prop of schema.props.values()) { const k = P.kind(prop, choices.get(prop.ident)); if (k) kinds[prop.title] = k; }
      const note = G.tagChoice.clean(words), near = P.examples(note, filed.filter(one => one.id !== node.id && one.tags.some(id => held.includes(id))).map(one => ({ ...one, lines: [0] })), 8);
      const heldBy = near.length ? await G.read.held(near.map(one => one.id)) : new Map();
      const sample = near.map(one => ({ words: G.tagChoice.clean(one.words), lines: P.exampleLines(one.words, heldBy.get(one.id), kinds) })).filter(one => one.lines.length);
      const page = (where.get(node.id) || [])[0], question = P.question(held.map(id => tags.get(id)?.title).filter(Boolean), props, page && !page.day ? page.words : '', note, sample);
      const answer = await reply(uuid, mine, words, question);
      if (!answer || !same(uuid, mine, words)) return;
      const offers = P.settle(props, answer.text, note, page?.day || G.days.number(new Date()), known);
      if (!offers.length) { say(uuid, 'nofit'); return; }
      now = { uuid, words, busy: false, offers };
      showOffers(uuid, offers);
      console.info(`Logseq Plugin: ${offers.length} values were suggested for bullet ${uuid} by the on-device model (${answer.ms} ms, ${question.examples} examples)`);
    }
    const showOffers = (uuid, offers) => put(uuid, [...offers.map(one => ({ ident: one.ident, prop: one.title, value: one.label })), { key: `${KEYS} fill in` }]);
    // One value into its property, as the property takes it; only where the property is still empty. Answers the steps of Undo made.
    async function writeValue(uuid, offer) {
      if ((await G.read.under(uuid, offer.ident)).held.length) return 0;
      if (offer.kind === 'day') return G.write.setDay(uuid, offer.ident, offer.value);
      if (offer.kind === 'name' || offer.kind === 'choice') { await G.write.setNode(uuid, offer.ident, offer.value); return 1; }
      await G.write.setText(uuid, offer.ident, offer.value);
      return 1;
    }
    async function take(uuid, only = null) {
      const was = now;
      if (!was || was.uuid !== uuid || was.taking || !(was.tag || was.offers)) return;   // a second press while it is being written does nothing
      was.taking = true;
      let keep = false;
      try {
        // Only the bullet being written in, with the words the answer was for: read again right before the write.
        if ((await G.touch.writingIn()) !== uuid || (G.touch.writing()?.value ?? null) !== was.words) { clear(); return; }
        const node = await G.read.node(uuid);
        if (!node) { clear(); return; }
        if (was.tag) {
          if ((await G.read.tagsOf(node.id)).length) { clear(); return; }
          await G.undo.after(uuid, (async () => { await G.write.tag(uuid, was.tag.uuid); return 1; })());
          G.read.forget();
          console.info(`Logseq Plugin: the suggested tag was put on bullet ${uuid}`);
          return;
        }
        const chosen = was.offers.filter(one => !only || one.ident === only);
        if (!chosen.length) return;
        let wrote = 0;
        try { await G.undo.after(uuid, (async () => { let steps = 0; for (const one of chosen) { const made = await writeValue(uuid, one); if (made) wrote++; steps += made; } return steps; })()); }
        catch (error) { console.error('Logseq Plugin: a suggested value could not be written', error?.message); G.say(`A value was refused. ${wrote ? 'What was written stays; Undo takes it back.' : 'Nothing was written.'}`, 'warning'); return; }
        G.read.forget();
        console.info(`Logseq Plugin: ${wrote} suggested values were written on bullet ${uuid}`);
        const left = was.offers.filter(one => !chosen.includes(one));
        if (left.length) { now = { ...was, offers: left, taking: false }; keep = true; showOffers(uuid, left); }
      } catch (error) { console.error('Logseq Plugin: the suggestion could not be written', error?.message); G.say('That was refused. Nothing was written.', 'warning'); }
      finally { if (now === was && !keep) clear(); }
    }
    // Option-Return: the first press asks, the second takes. Where no bullet is written in, or one of Logseq's own menus is open, it is Logseq's.
    base.onStop(G.touch.key('alt+enter', () => {
      if (!G.touch.writing() || G.touch.busy()) return false;
      G.touch.writingIn().then(uuid => {
        if (!uuid) return;
        if (now?.uuid === uuid && (now.tag || now.offers)) take(uuid);
        else if (!(now?.uuid === uuid && now.busy)) ask(uuid);   // a press while it is asked is let go; one after "not running" asks again
      }).catch(() => {});
    }));
    // The line goes with the words: written on, or the bullet left (Escape, Return, a press elsewhere), and whatever stood is taken out of the page.
    base.onStop(G.touch.paused(uuid => { if (now && (uuid !== now.uuid || (G.touch.writing()?.value ?? null) !== now.words)) clear(); }));
    base.style('line', CSS);
    base.onStop(clear);
  },
});
})();
