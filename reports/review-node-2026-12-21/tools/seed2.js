const { open } = require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');
const crypto = require('crypto');
const uid = t => { const h = crypto.createHash('sha1').update('rv:' + t).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
(async () => {
  const L = await open({ width: 1280, height: 820, scale: 1 });
  const r = await L.frame().evaluate(async ({ taskof, shed, dana, tag1 }) => {
    const G = window.PluginDoor, api = logseq.Editor, out = [];
    out.push(Object.keys(G.write).join(' '));
    const schema = await G.read.schema(); const props = [...schema.props.values()];
    let tOf = props.find(p => p.title === 'Task of'), note = props.find(p => p.title === 'Note');
    if (!tOf) tOf = await G.write.newProperty('Task of', 'node', false, []);
    if (!note) note = await G.write.newProperty('Note', 'default', false, []);
    out.push('taskOf ' + JSON.stringify(tOf && tOf.ident) + ' note ' + JSON.stringify(note && note.ident));
    const shedPage = await api.getPage(shed); const danaPage = await api.getPage(dana);
    await api.upsertBlockProperty(taskof, tOf.ident, shedPage.id);
    await api.upsertBlockProperty(danaPage.uuid, note.ident, 'Landlord of the flat on Mill Lane; prefers mornings');
    await api.upsertBlockProperty(tag1, note.ident, 'They said Thursday at the earliest');
    return out;
  }, { taskof: uid('taskof'), shed: uid('page:Review: Garden shed'), dana: uid('page:Review: Dana Okafor'), tag1: uid('tag1') });
  console.log(r.join('\n')); await L.tidy(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
