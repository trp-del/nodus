// Listens to every console message, page error and failed request of Logseq's page and every frame in it (the plugin's
// frame included), and to CDP's Log domain, for the whole review. Each line is tagged with the action named in action.txt.
const { chromium } = require('playwright'), fs = require('fs');
const OUT = process.argv[2], ACT = __dirname + '/action.txt';
const act = () => { try { return fs.readFileSync(ACT, 'utf8').trim(); } catch { return '?'; } };
const put = o => fs.appendFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), action: act(), ...o }) + '\n');
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const page = b.contexts().flatMap(c => c.pages()).find(p => /index\.html/.test(p.url()));
  const src = u => /nodus/.test(u || '') ? 'plugin' : (u ? 'logseq' : 'unknown');
  page.on('console', m => { const l = m.location() || {}; const fu = m.page() && m ? '' : ''; put({ kind: 'console.' + m.type(), from: src(l.url), url: l.url, line: l.lineNumber, text: m.text().slice(0, 2000) }); });
  page.on('pageerror', e => put({ kind: 'pageerror', from: /nodus/.test(String(e.stack)) ? 'plugin' : 'logseq', text: String(e).slice(0, 1000), stack: String(e.stack || '').split('\n').slice(0, 6).join(' | ') }));
  page.on('requestfailed', r => put({ kind: 'requestfailed', from: src(r.frame()?.url()), url: r.url().slice(0, 300), text: r.failure()?.errorText }));
  page.on('response', r => { if (r.status() >= 400) put({ kind: 'http' + r.status(), from: src(r.frame()?.url()), url: r.url().slice(0, 300) }); });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Log.enable');
  cdp.on('Log.entryAdded', ({ entry }) => put({ kind: 'log.' + entry.level, from: src(entry.url), url: entry.url, text: String(entry.text).slice(0, 1000), source: entry.source }));
  await cdp.send('Runtime.enable');
  cdp.on('Runtime.exceptionThrown', ({ exceptionDetails: d }) => put({ kind: 'exception', from: src(d.url || d.stackTrace?.callFrames?.[0]?.url), text: (d.exception?.description || d.text || '').slice(0, 1000) }));
  // the plugin's frame: also its own unhandled rejections, through a hook put into it (and again after each reload)
  const hook = async () => { for (const f of page.frames()) if (/nodus/.test(f.url())) await f.evaluate(() => { if (window.__rvHook) return; window.__rvHook = 1; window.addEventListener('unhandledrejection', e => console.error('[plugin frame: unhandledrejection]', String(e.reason && (e.reason.stack || e.reason)))); window.addEventListener('error', e => console.error('[plugin frame: window.error]', String(e.message), e.filename + ':' + e.lineno)); }).catch(() => {}); };
  await page.evaluate(() => { if (window.__rvHook) return; window.__rvHook = 1; window.addEventListener('unhandledrejection', e => console.error('[logseq page: unhandledrejection]', String(e.reason && (e.reason.stack || e.reason)))); });
  setInterval(hook, 2000); hook();
  put({ kind: 'listener', text: 'started; frames: ' + page.frames().map(f => f.url().slice(0, 80)).join(' ; ') });
})();
