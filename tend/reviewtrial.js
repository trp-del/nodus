/* TEND: the review trial, run once from the command palette on the owner's Mac (the owner, 19 December 2026: "perhaps we need a
   bigger model for this"). "Ontology: Test the model loaded in LM Studio on made-up notes" asks the model the person has
   loaded in LM Studio, the free app (ground/lmstudio.js), the questions of the review on made-up trees with mistakes planted
   (core/reviewtrial.js): first in small steps (core/stagedreview.js; the owner, 20 December 2026, after the research: "yes build
   those changes into the test") on every tree, the harder one first; then the plain way of the review as it is
   (core/tagreview.js) on the harder tree, to hold against it and against the run before.
   How it came to this, all the owner, 20 December 2026: Inkling 2 Mini in Ollama took 21 of the Mac's 32 GB ("that is too
   mich"); Ternary Bonsai 2.5 27B, their pick, could not be read by Ollama ("unsupported tensor ... size overflow"); then "i am
   going to switch to lm studio". So no model is named here: which one is tried is whichever they load, and LM Studio shows
   its download (they had asked for "a download indicator in the corner like past models").
   Nemotron is not asked ("yes release it but only test inkling"); where Auto-fill holds it in Logseq (ground/nemotron.js) it
   is let go before the model is asked, so that the memory holds one less ("my ram goes into red with inkling when it
   started"), and made ready again afterwards. The model in LM Studio is left loaded: it is theirs.
   Reads nothing of the person's notes and writes nothing. The counts, with each miss and false alarm (made-up names only), go to
   the clipboard once Logseq is in front, or else to a file the person picks. Run again while it runs, it stops after the question
   being asked and gives the counts so far.
     reviewRun.run()    the trial
     reviewRun.limits   { front }: the wait for Logseq to be in front */
(function () {
const G = window.PluginDoor, T = G.reviewTrial, R = G.tagReview, S = G.stagedReview, M = G.lmstudio;
const KEY = 'review-trial', limits = { front: 600000 };
const say = (words, status = 'info', stays = false) => G.say(`Review trial: ${words}`, status, stays, KEY);
const within = (promise, ms, what) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error(what), { late: what })), ms))]);
// the small questions of core/stagedreview.js in plain words, and its fixed answers, for the counts
const STEPS = { kind: 'lasts or happens', group: 'which group', weigh: 'move or stay', double: 'a double of which tag', both: 'every one also the other', fit: 'which property does not belong', own: 'about the tag itself', propDouble: 'a double of which property', sameFact: 'the same fact', rangeKind: 'points to what lasts or happens', rangeGroup: 'which tag for its pages', rangeWeigh: 'that tag or the one now' };
const FIXED = new Set([S.LAST, S.HAPPEN, S.YES, S.NO, S.NONE, S.EITHER]);
const run_ = { on: false, stop: false };
async function run() {
  if (run_.on) { run_.stop = true; say('stopping after this question; the counts so far follow.', 'info', true); return; }
  Object.assign(run_, { on: true, stop: false });
  const began = Date.now(), rows = [], lines = [], plan = T.plan(), n = plan.length;
  try {
    say('checking LM Studio… Your notes are not read, and nothing is written.', 'info', true);
    let have;
    try { have = await M.loaded(); } catch (error) {
      say(error?.cannot === 'net' ? 'this Logseq cannot reach LM Studio. Nothing was changed.' : 'LM Studio does not answer. Open LM Studio, go to Developer and switch on “Start server”, then run this again. Nothing was changed.', 'warning', true);
      return;
    }
    if (!have.length) { say('no model is loaded in LM Studio. Load the one to test there, then run this again. Nothing was changed.', 'warning', true); return; }
    const model = have[0], NAME = model.name;
    lines.push(`Model: ${NAME} (${model.id}${model.format ? `, ${model.format}` : ''}), in LM Studio.${have.length > 1 ? ` ${have.length} models were loaded; the first was asked.` : ''}${model.thinks ? ' It thinks before answering unless that is switched off in LM Studio: slower.' : ''}`);
    // one model: in small steps on every tree, the harder first, then the plain way on the harder tree. -> true where its
    // first question got no answer
    const sets = Object.keys(T.SETS).sort((a, b) => !!T.SETS[b].hard - !!T.SETS[a].hard);
    async function all(name, ask) {
      // what was answered to each kind of small question, for the counts: a way that finds nothing does not say whether the
      // model said "none" at the first question or was turned down at the second look (the owner's counts of 0.120.0: Gemma 4
      // E4B caught 1 of 31 in small steps and 18 the plain way)
      let asked = 0, told = new Map(), tags = null;
      const count = async (text, names, about) => {
        asked++;
        const said = await ask(text, names), by = told.get(about?.step) || told.set(about?.step, new Map()).get(about?.step);
        const to = about?.to != null ? tags?.get(about.to)?.title : null;
        const what = !names.includes(said) ? 'no answer' : FIXED.has(said) ? said.toLowerCase()
          : about?.step === 'weigh' ? (said === `Under "${to}"` ? 'move' : 'stay') : about?.step === 'rangeWeigh' ? (said === `"${to}"` ? 'the new tag' : 'the one now')
          : about?.step === 'own' ? (/another thing$/.test(said) ? 'another thing' : 'the tag itself') : /^(Directly under|Any) "/.test(said) ? 'stays there' : 'a name';
        by.set(what, (by.get(what) || 0) + 1);
        return said;
      };
      const tellOf = () => [...told].map(([step, by]) => `${STEPS[step] || step} ${[...by.values()].reduce((a, b) => a + b, 0)} (${[...by].map(([what, k]) => `${what} ${k}`).join(', ')})`).join('; ');
      for (const set of sets) {
        if (run_.stop) return false;
        const t = Date.now(), label = T.SETS[set].hard ? 'harder notes' : `simple notes (${set})`;
        const built = T.built(set); tags = built.tags;
        const got = await S.staged(built, count, { each: (i, of) => say(`${name}, in small steps, ${label}: ${i} of ${of}…`, 'info', true), stopped: () => run_.stop });
        const mine = T.rowsOf(set, got, name); for (const row of mine) row.ms = (Date.now() - t) / Math.max(1, mine.length);
        rows.push(...mine);
        if (got.error) { lines.push(`${name} stopped at question ${asked}: ${got.error}.`); return asked === 1; }
        lines.push(`${name}, in small steps, ${label}: ${got.calls} small questions in ${Math.round((Date.now() - t) / 1000)} s, never more than ${got.most} choices.`);
        lines.push(`  answered: ${tellOf()}.`); told = new Map();
      }
      let i = 0;
      for (const { way, one } of plan) {
        if (run_.stop) return false;
        say(`${name}, the plain way: question ${++i} of ${n}…`, 'info', true);
        const t = Date.now();
        try { const said = await ask(one.q.text, one.q.names); rows.push({ model: name, way, hard: one.hard, kind: one.kind, about: `${one.set}/${one.about}`, said, score: T.score(one, said), ms: Date.now() - t }); }
        catch (error) { lines.push(`${name} stopped at question ${i} of the plain way: ${error?.message || error}.`); return false; }
      }
      return false;
    }
    say(`${NAME}: leave Logseq be while this runs. The new way of asking comes first; run this command again to stop early and keep the counts so far.`, 'info', true);
    // Nemotron let go first where Auto-fill holds it (about 5 GB), so that the memory holds one model less (the owner, 20
    // December 2026, of 0.115.1, which had dropped this: "my ram goes into red with inkling when it started")
    G.formalise.nemoOff();
    let first = true;
    await all(NAME, async (text, names) => {
      const got = await M.ask(model.id, text + R.REPLY, names);
      if (first) { first = false; lines.push(`Its first answer took ${Math.round(got.ms / 1000)} s.`); }
      return got.said;
    });
    // Nemotron is not asked (the owner, 20 December 2026: "yes release it but only test inkling"; its counts the plain way are
    // in hand from 0.115.0). Where Auto-fill wants it, it is made ready again, not waited for
    if (G.formalise.nemoWanted()) G.formalise.nemoReady().catch(() => false);
    lines.push(`${rows.length} answers in ${Math.round((Date.now() - began) / 60000)} min.`);
    const text = T.report(rows, { version: G.touch.ownVersion() || '?', when: new Date().toISOString().slice(0, 10), lines });
    const given = await give(text);
    say(`${rows.length} answers. ${given.where}`, given.status, true);
  } catch (error) {
    console.error('Logseq Plugin: the review trial stopped', error);
    say(`it stopped: ${error?.message || error}. Nothing was changed.`, 'error', true);
  } finally { run_.on = false; }
}
// the counts to the clipboard once Logseq is in front, or else to a file: { where, status }
async function give(text) {
  const copied = () => within(G.touch.copy(text), 10000, 'clipboard').catch(() => false);
  if (await copied()) return { where: 'The counts are on the clipboard: paste them to me.', status: 'success' };
  say('done. Click anywhere in Logseq to copy the counts.', 'info', true);
  if (await G.touch.front(limits.front) && await copied()) return { where: 'The counts are on the clipboard: paste them to me.', status: 'success' };
  say('the clipboard could not be reached: choose a folder for the counts in the window that opens.', 'info', true);
  const saved = await G.touch.save(`nodus-review-trial-${new Date().toISOString().slice(0, 10)}.md`, text, '').catch(() => null);
  return saved ? { where: `The counts are saved in ${saved.path}`, status: 'success' } : { where: 'The clipboard could not be reached, and the counts were not saved.', status: 'warning' };
}
G.reviewRun = { run, limits };
})();
