// Tables from data/links-<mode>.json: each heading's edges, base line, type, ink; gaps down the section.
const fs = require('fs'), path = require('path'); const mode = process.argv[2] || 'light';
const D = path.join(__dirname, '..', 'data'), data = JSON.parse(fs.readFileSync(path.join(D, `links-${mode}.json`), 'utf8'));
const r1 = v => v == null ? '' : Math.round(v * 10) / 10;
const out = [`# Links sections at rest (${mode})`, '', 'left = first letter (ink) left, or box left for marks; base = base line; top/bottom = box. Gap = this item\'s box top minus the previous item\'s box bottom (in order down the page). depth = how many opened rows it is inside.', ''];
for (const [label, items] of Object.entries(data)) {
  if (!Array.isArray(items)) continue;
  out.push(`## ${label}`, '', '| part | depth | words | left | right | top | base | bottom | gap | face size weight | ink | contrast | hairline |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  let prevBottom = null;
  for (const it of items) {
    if (!it.part) continue;
    const gap = it.top != null && prevBottom != null ? r1(it.top - prevBottom) : '';
    out.push(`| ${it.part} | ${it.depth ?? ''} | ${(it.text || '').slice(0, 24)} | ${r1(it.inkLeft ?? it.left)} | ${r1(it.right)} | ${r1(it.top)} | ${r1(it.base)} | ${r1(it.bottom)} | ${gap} | ${it.font ? `${it.font} ${it.size} ${it.weight}` : ''} | ${it.ink || ''} | ${it.contrast ?? ''} | ${it.hair ? `${it.hair.left}→${it.hair.right} at ${it.hair.top} (${it.hair.how})` : ''} |`);
    if (it.bottom != null && /heading|row words|show more|page title|first bullet/.test(it.part)) prevBottom = it.bottom;
  }
  out.push('');
}
fs.writeFileSync(path.join(D, `links-${mode}.md`), out.join('\n')); console.log('ok');
