/* GROUND: LM Studio, the app that runs a language model on this Mac, reached at its own address on this computer (for the review
   trial, tend/reviewtrial.js; the owner, 20 December 2026, after Ollama could not read a model they wanted: "i am going to switch
   to lm studio"). The person downloads and loads the model in LM Studio itself, which shows the download as it comes, and
   switches its server on (Developer, Start server); this file only lists what is loaded and asks it. Logseq's own request
   (logseq.Net, run by Logseq itself) carries each call. Nothing leaves this computer.
   Tried against LM Studio's headless server 0.1.6 with a small model, 20 December 2026: the list at /api/v1/models, where a model
   in memory has `loaded_instances`; the answer held to the names by `response_format` on /v1/chat/completions. A name it does
   not know is answered by whatever model is loaded, without complaint, so only a loaded model's own name is asked for.
     lmstudio.loaded()               (a promise) the language models in memory, [{ id, name, format, thinks }]: the name to ask
                                     by, the name to show, 'gguf' or 'mlx', and whether it thinks before answering unless told
                                     not to; an Error whose `cannot` is 'server' where LM Studio does not answer (not open, or
                                     its server off), 'net' where this Logseq lends no request
     lmstudio.ask(id, text, names)   (a promise) { said, ms }: its answer to `text`, which can only be one of `names` */
(function () {
const G = window.PluginDoor, AT = 'http://127.0.0.1:1234', JSON_ = { headers: { 'Content-Type': 'application/json' } };
const net = () => { if (!logseq.Net?.post) throw Object.assign(new Error('this Logseq lends no request'), { cannot: 'net' }); return logseq.Net; };
async function loaded() {
  const N = net();
  let got;
  try { got = await N.get(`${AT}/api/v1/models`, { timeout: 10000 }); }
  catch (error) { throw Object.assign(new Error(`LM Studio does not answer: ${error?.message || error}`), { cannot: 'server' }); }
  return (got?.models || []).filter(m => m.type === 'llm' && m.loaded_instances?.length).map(m => ({
    id: String(m.loaded_instances[0].id || m.key), name: String(m.display_name || m.key), format: m.format || '',
    thinks: !!m.capabilities?.reasoning && m.capabilities.reasoning.default !== 'off' }));
}
async function ask(id, text, names) {
  // max_tokens leaves room for a model that thinks first; the answer itself is a dozen tokens
  const t = Date.now(), got = await net().post(`${AT}/v1/chat/completions`, {
    model: id, stream: false, temperature: 0, max_tokens: 1500, messages: [{ role: 'user', content: text }],
    response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema: { type: 'object', properties: { answer: { type: 'string', enum: names } }, required: ['answer'] } } },
  }, { ...JSON_, timeout: 600000 });
  let said = null;
  try { said = JSON.parse(String(got?.choices?.[0]?.message?.content || '').trim()).answer ?? null; } catch (error) { said = null; }
  return { said: names.includes(said) ? said : null, ms: Date.now() - t };
}
G.lmstudio = { loaded, ask };
})();
