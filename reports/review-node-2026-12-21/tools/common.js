// Shared by the review's scripts: open the test Logseq, load the measuring code, name the action for the console record.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { open, sleep } = require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');
const SCRATCH = '/tmp/claude-0/s/095729314375/scratchpad';
const DATA = path.join(__dirname, '..', 'data');
const uid = t => { const h = crypto.createHash('sha1').update('rv:' + t).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const action = name => fs.writeFileSync(path.join(SCRATCH, 'action.txt'), name);
const LIB = fs.readFileSync(path.join(__dirname, 'rv-lib.js'), 'utf8');
const start = async (opts = {}) => { const L = await open({ width: 1280, height: 820, scale: 1, ...opts }); await L.page.evaluate(LIB); L.lib = () => L.page.evaluate(LIB); return L; };
const theme = async (L, mode) => { await L.page.evaluate(m => window.logseq.api.set_theme_mode(m), mode); await sleep(700); };
module.exports = { fs, path, sleep, start, uid, action, DATA, SCRATCH, theme };
