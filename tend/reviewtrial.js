/* TEND: the review trial, run once from the command palette on the owner's Mac (the owner, 19 December 2026: "perhaps we need a
   bigger model for this", then "yes build the test for my mac but try Inkling 2 Mini"). "Ontology: Compare Nemotron and Inkling 2
   Mini on made-up notes" asks both models the questions of the review (core/tagreview.js) on made-up trees with mistakes
   planted (core/reviewtrial.js `plan`): a harder tree of the size of the owner's first ("these could be too simple"), then two
   simple ones; each question as the review asks it, again with a line first that says what Continuant and Occurrent hold, and
   on the harder tree, where a tag is placed or a property fitted, a third time with the rules of a tag tree said too. Nemotron
   runs inside Logseq (ground/nemotron.js, the model Auto-fill uses); Inkling 2 Mini runs in Ollama, the free app
   (ground/ollama.js), downloaded by it once, about 20 GB. One model at a time: Nemotron is let go before Inkling is asked, and
   Inkling let go at the end, so the two never share the Mac's 32 GB.
   Reads nothing of the person's notes and writes nothing. The counts, with each miss and false alarm (made-up names only), go to
   the clipboard once Logseq is in front, or else to a file the person picks. Run again while it runs, it stops after the question
   being asked and gives the counts so far.
     reviewRun.run()    the trial
     reviewRun.limits   { answer, front, model }: the longest an answer of Nemotron, and the wait for Logseq to be in front, may
                        take; the model Ollama is asked for (a small one in the real check) */
(function () {
const G = window.PluginDoor, T = G.reviewTrial, R = G.tagReview, N = G.nemotron, O = G.ollama;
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
    if (!have.some(name => name === MODEL || name.startsWith(`${MODEL}:`))) {
      say('Ollama is downloading Inkling 2 Mini, about 20 GB, once. This can take an hour; leave Logseq and Ollama open.', 'info', true);
      const t = Date.now();
      try { await O.pull(MODEL); } catch (error) {
        console.error('Logseq Plugin: Ollama could not download Inkling 2 Mini', error?.message);
        say('Ollama could not download Inkling 2 Mini. Check the connection and run this again; what came in is kept.', 'warning', true);
        return;
      }
      lines.push(`Inkling 2 Mini was downloaded in ${Math.round((Date.now() - t) / 60000)} min.`);
    }
    // Nemotron first, inside Logseq; then let go, so that Inkling has the memory
    say('getting Nemotron ready… Leave Logseq be while this runs: an hour or more. The harder questions come first; run this command again to stop early and keep the counts so far.', 'info', true);
    let t = Date.now();
    const ready = await G.formalise.nemoReady().catch(() => false);
    if (ready) {
      lines.push(`Nemotron was ready in ${Math.round((Date.now() - t) / 1000)} s.`);
      let i = 0;
      for (const { way, one } of plan) {
        if (run_.stop) break;
        say(`Nemotron: question ${++i} of ${n}…`, 'info', true);
        t = Date.now();
        try {
          const choices = R.choices(one.q.names);
          await within(N.fix(T.lead(way) + one.q.text, 'trial'), limits.answer, 'Nemotron gave no answer');
          const got = await within(N.ask(R.REPLY, choices, 'trial'), limits.answer, 'Nemotron gave no answer'), said = one.q.names[choices.indexOf(got.said)] ?? null;
          rows.push({ model: 'Nemotron', way, hard: one.hard, kind: one.kind, about: `${one.set}/${one.about}`, said, score: T.score(one, said), ms: Date.now() - t });
        } catch (error) { lines.push(`Nemotron stopped at question ${i}: ${error?.message || error}.`); break; }
      }
    } else lines.push('Nemotron could not be made ready; only Inkling 2 Mini was asked.');
    G.formalise.nemoOff();
    // Inkling 2 Mini, in Ollama
    let i = 0;
    for (const { way, one } of plan) {
      if (run_.stop) break;
      say(`Inkling 2 Mini: question ${++i} of ${n}${i === 1 ? ' (getting it ready takes a minute)' : ''}…`, 'info', true);
      try {
        const got = await O.ask(MODEL, T.lead(way) + one.q.text + R.REPLY, one.q.names);
        if (i === 1) { lines.push(`Inkling 2 Mini's first answer, with getting it ready, took ${Math.round(got.ms / 1000)} s.`); got.ms = 0; }
        rows.push({ model: 'Inkling 2 Mini', way, hard: one.hard, kind: one.kind, about: `${one.set}/${one.about}`, said: got.said, score: T.score(one, got.said), ms: got.ms });
      } catch (error) { lines.push(`Inkling 2 Mini stopped at question ${i}: ${error?.message || error}.`); break; }
    }
    await O.unload(MODEL);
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
