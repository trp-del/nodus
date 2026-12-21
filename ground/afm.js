/* GROUND: Apple's on-device language model (AFM 3 Core, or Core Advanced), reached through `fm serve`, the server macOS 27's own
   command `fm` starts on this Mac (the owner, 21 December 2026: "build plugin feature to nodus to use AFM 3 Core via fm serve").
   The person (or a login item, tools/afm-at-login.sh) starts it; this file only asks whether it is there and asks it. Logseq's
   own request (logseq.Net, run by Logseq itself) carries each call: `fm serve` refuses a request that carries a web page's
   origin ("Cross-site requests are not allowed", 403, seen 21 December 2026), which is what the plugin's own page would send.
   It listens on 127.0.0.1 only; nothing leaves this computer. Only the model called `system`, on this Mac, is ever asked: never
   `pcc`, Apple's cloud, which sends the words to Apple.
   Seen with `fm serve` on macOS 27.3: /health answers { models: [{ name, available, reason? }] }; /v1/chat/completions answers
   plain text in choices[0].message.content, streamed unless stream is false; it holds 4,096 tokens in all (8,000 on some Macs),
   and past that, or where its guardrails refuse, answers HTTP 500, of which Logseq's request hands back the status and not the
   words. A first answer after a pause takes about two seconds, a later one under one.
     afm.status()        (a promise) { ready: true } or { ready: false, why } where why is 'off' (nothing answers on the port),
                         'net' (this Logseq lends no request), 'port' (the port set is not a port) or 'model' (the server runs but
                         the model is not available, reason in words)
     afm.ask(instructions, prompt)   (a promise) { text, ms }: the model's plain answer. An Error whose `cannot` is 'off', 'net',
                         'port' or 'declined' (HTTP 500: refused, or too long for it) */
(function () {
const G = window.PluginDoor, JSON_ = { headers: { 'Content-Type': 'application/json' } };
const port = () => { const n = Number(String(G.setting('afmPort') ?? '').trim() || 1976); if (!Number.isInteger(n) || n < 1 || n > 65535) throw Object.assign(new Error('the port is not a port'), { cannot: 'port' }); return n; };
const net = () => { if (!logseq.Net?.post) throw Object.assign(new Error('this Logseq lends no request'), { cannot: 'net' }); return logseq.Net; };
const at = () => `http://127.0.0.1:${port()}`;
async function status() {
  try {
    const N = net(), where = at();
    let got;
    try { got = await N.get(`${where}/health`, { timeout: 5000 }); } catch (error) { return { ready: false, why: 'off' }; }
    if (typeof got === 'string') { try { got = JSON.parse(got); } catch (error) { got = null; } }
    const model = (got?.models || []).find(one => one.name === 'system');
    return model?.available ? { ready: true } : { ready: false, why: 'model', reason: String(model?.reason || 'it is not ready on this Mac') };
  } catch (error) { return { ready: false, why: error.cannot || 'off' }; }
}
async function ask(instructions, prompt) {
  const N = net(), where = at(), t = Date.now();
  let got;
  try {
    got = await N.post(`${where}/v1/chat/completions`, { model: 'system', stream: false, temperature: 0,
      messages: [{ role: 'system', content: String(instructions) }, { role: 'user', content: String(prompt) }] }, { ...JSON_, timeout: 60000 });
  } catch (error) {
    // Logseq's request throws "HTTP request failed with status 500 ..." where the server answered but would not; anything else: nothing answers
    const words = String(error?.message || error);
    throw Object.assign(new Error(words), { cannot: /status [45]\d\d/.test(words) ? 'declined' : 'off' });
  }
  if (typeof got === 'string') { try { got = JSON.parse(got); } catch (error) { got = null; } }
  const text = String(got?.choices?.[0]?.message?.content ?? '').trim();
  if (!text) throw Object.assign(new Error('the model answered nothing'), { cannot: 'declined' });
  return { text, ms: Date.now() - t };
}
G.afm = { status, ask };
})();
