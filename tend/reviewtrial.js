/* TEND: the review trial, run once from the command palette on the owner's Mac (the owner, 19 December 2026: "perhaps we need a
   bigger model for this", then "yes build the test for my mac but try Inkling 2 Mini"). "Ontology: Compare Nemotron and Inkling 2
   Mini on made-up notes" asks both models the questions of the review on made-up trees with mistakes planted
   (core/reviewtrial.js): first in small steps (core/stagedreview.js; the owner, 20 December 2026, after the research: "yes build
   those changes into the test") on every tree, the harder one first; then the plain way of the review as it is
   (core/tagreview.js) on the harder tree, to hold against it and against the run before. Nemotron runs inside Logseq
   (ground/nemotron.js, the model Auto-fill uses); Inkling 2 Mini runs in Ollama, the free app (ground/ollama.js), downloaded by
   it once, about 20 GB. One model at a time: Inkling is asked first (its counts are the ones waited for, and a fault with it
   shows in the first minute) and let go before Nemotron is made ready, so the two never share the Mac's 32 GB.
   Reads nothing of the person's notes and writes nothing. The counts, with each miss and false alarm (made-up names only), go to
   the clipboard once Logseq is in front, or else to a file the person picks. Run again while it runs, it stops after the question
   being asked and gives the counts so far.
     reviewRun.run()    the trial
     reviewRun.limits   { answer, front, model }: the longest an answer of Nemotron, and the wait for Logseq to be in front, may
                        take; the model Ollama is asked for (a small one in the real check) */
(function () {
const G = window.PluginDoor, T = G.reviewTrial, R = G.tagReview, S = G.stagedReview, N = G.nemotron, O = G.ollama;
const KEY = 'review-trial', limits = { answer: 180000, front: 600000, model: 'inkling-2-mini' };
const say = (words, status = 'info', stays = false) => G.say(`Review trial: ${words}`, status, stays, KEY);
const within = (promise, ms, what) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error(what), { late: what })), ms))]);
const run_ = { on: false, stop: false };
async function run() {
  if (run_.on) { run_.stop = true; say('stopping after this question; the counts so far follow.', 'info', true); return; }
  Object.assign(run_, { on: true, stop: false });
  const MODEL = limits.model, began = Date.now(), rows = [], lines = [], plan = T.plan(), n = plan.length;
  try {
    say('checking Ollama… Your notes are not read, and nothing is written.', 'info', true);
    let have;
    try { have = await O.models(); } catch (error) {
      say(error?.cannot === 'net' ? 'this Logseq cannot reach Ollama. Nothing was changed.' : 'Ollama is not open. Install it from ollama.com (free), open it, then run this again. Nothing was changed.', 'warning', true);
      return;
    }
    // the name Ollama holds it under: a copy fetched by hand may carry another ending than Ollama's usual one, and asked for by
    // the bare name Ollama then says it has no such model (the owner's run of 0.115.0: "status 404 Not Found" at question 1)
    let model = T.held(have, MODEL);
    if (!model) {
      say('Ollama is downloading Inkling 2 Mini, about 20 GB, once. This can take an hour; leave Logseq and Ollama open.', 'info', true);
      const t = Date.now();
      try { await O.pull(MODEL); } catch (error) {
        console.error('Logseq Plugin: Ollama could not download Inkling 2 Mini', error?.message);
        say('Ollama could not download Inkling 2 Mini. Check the connection and run this again; what came in is kept.', 'warning', true);
        return;
      }
      model = MODEL;
      lines.push(`Inkling 2 Mini was downloaded in ${Math.round((Date.now() - t) / 60000)} min.`);
    }
    // one model: in small steps on every tree, the harder first, then the plain way on the harder tree. -> true where its
    // first question got no answer
    const sets = Object.keys(T.SETS).sort((a, b) => !!T.SETS[b].hard - !!T.SETS[a].hard);
    async function all(name, ask) {
      let asked = 0; const count = (text, names) => { asked++; return ask(text, names); };
      for (const set of sets) {
        if (run_.stop) return false;
        const t = Date.now(), label = T.SETS[set].hard ? 'harder notes' : `simple notes (${set})`;
        const got = await S.staged(T.built(set), count, { each: (i, of) => say(`${name}, in small steps, ${label}: ${i} of ${of}…`, 'info', true), stopped: () => run_.stop });
        const mine = T.rowsOf(set, got, name); for (const row of mine) row.ms = (Date.now() - t) / Math.max(1, mine.length);
        rows.push(...mine);
        if (got.error) { lines.push(`${name} stopped at question ${asked}: ${got.error}.`); return asked === 1; }
        lines.push(`${name}, in small steps, ${label}: ${got.calls} small questions in ${Math.round((Date.now() - t) / 1000)} s, never more than ${got.most} choices.`);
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
    // Inkling 2 Mini first, in Ollama: its counts are the ones waited for, and a fault with it shows in the first minute, not
    // after Nemotron's 45 (the owner's run of 0.115.0). Then let go, so that Nemotron has the memory
    say('Leave Logseq be while this runs: an hour or more. The new way of asking comes first; run this command again to stop early and keep the counts so far.', 'info', true);
    // Nemotron let go first where Auto-fill holds it (about 5 GB): Inkling needs nearly all of a 32 GB Mac (the owner, 20 December
    // 2026, of 0.115.1, which asked Inkling first and forgot this: "my ram goes into red with inkling when it started")
    G.formalise.nemoOff();
    let first = true;
    const failed = await all('Inkling 2 Mini', async (text, names) => {
      const got = await O.ask(model, text + R.REPLY, names);
      if (first) { first = false; lines.push(`Inkling 2 Mini (${model}): its first answer, with getting it ready, took ${Math.round(got.ms / 1000)} s.`); }
      return got.said;
    });
    if (failed) lines[lines.length - 1] += ` Ollama has: ${have.join(', ') || 'no model'}. Nemotron was not asked.`;
    await O.unload(model);
    // Nemotron, inside Logseq; not where Inkling never answered: its counts alone are known
    const ready = !failed && !run_.stop && await (async () => {
      say('getting Nemotron ready…', 'info', true);
      const t = Date.now(), ok = await G.formalise.nemoReady().catch(() => false);
      lines.push(ok ? `Nemotron was ready in ${Math.round((Date.now() - t) / 1000)} s.` : 'Nemotron could not be made ready; only Inkling 2 Mini was asked.');
      return ok;
    })();
    if (ready) await all('Nemotron', async (text, names) => {
      const choices = R.choices(names);
      await within(N.fix(text, 'trial'), limits.answer, 'Nemotron gave no answer');
      const got = await within(N.ask(R.REPLY, choices, 'trial'), limits.answer, 'Nemotron gave no answer');
      return names[choices.indexOf(got.said)] ?? null;
    });
    if (!failed) G.formalise.nemoOff();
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
