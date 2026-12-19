/* GROUND: Ollama, the app that runs a language model on this Mac, reached at its own address on this computer (for the review
   trial, beside/reviewtrial.js; the owner, 19 December 2026: "yes build the test for my mac but try Inkling 2 Mini"). Logseq's own
   request (logseq.Net, run by Logseq itself) carries each call: Ollama refuses a call from a plugin's page, whose address it does
   not know (tried in Logseq 2.0.4). Nothing leaves this computer.
     ollama.models()                (a promise) the names of the models Ollama has; an Error whose `cannot` is 'ollama' where
                                    Ollama does not answer (not installed, or not open), 'net' where this Logseq lends no request
     ollama.pull(model)             (a promise) the model downloaded by Ollama, once; it waits as long as the download takes
     ollama.ask(model, text, names) (a promise) { said, ms }: its answer to `text`, which can only be one of `names` (Ollama's
                                    answers held to a shape), with its own thinking off
     ollama.unload(model)           (a promise) the model let go from memory at once */
(function () {
const G = window.PluginDoor, AT = 'http://127.0.0.1:11434', JSON_ = { headers: { 'Content-Type': 'application/json' } };
const net = () => { if (!logseq.Net?.post) throw Object.assign(new Error('this Logseq lends no request'), { cannot: 'net' }); return logseq.Net; };
async function models() {
  const N = net();
  try { const got = await N.get(`${AT}/api/tags`, { timeout: 10000 }); return (got?.models || []).map(m => String(m.name || m.model || '')); }
  catch (error) { throw Object.assign(new Error(`Ollama does not answer: ${error?.message || error}`), { cannot: 'ollama' }); }
}
const pull = model => net().post(`${AT}/api/pull`, { model, stream: false }, { ...JSON_, timeout: 6 * 3600 * 1000 });
async function ask(model, text, names) {
  const t = Date.now(), got = await net().post(`${AT}/api/chat`, {
    model, stream: false, think: false, keep_alive: '10m', options: { temperature: 0, num_ctx: 8192 },
    format: { type: 'object', properties: { answer: { type: 'string', enum: names } }, required: ['answer'] },
    messages: [{ role: 'user', content: text }],
  }, { ...JSON_, timeout: 600000 });
  let said = null;
  try { said = JSON.parse(String(got?.message?.content || '').trim()).answer ?? null; } catch (error) { said = null; }
  return { said: names.includes(said) ? said : null, ms: Date.now() - t };
}
const unload = model => net().post(`${AT}/api/generate`, { model, keep_alive: 0 }, { ...JSON_, timeout: 60000 }).catch(() => null);
G.ollama = { models, pull, ask, unload };
})();
