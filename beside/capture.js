// Use the same graph assets as a file dropped into Logseq. Keep the order of
// the selection so Alfred attaches each annotation to the right bullet.
(function () {
const G = window.PluginDoor;
const refused = said => ({ ok: false, said });
async function put(job, files, where, active) {
  try {
    const check = () => {
      if (!active()) throw new Error('Graph changed');
    };
    let page;
    for (const path of files) {
      check();
      const file = await G.touch.file(path);
      const twin = await G.read.fileTwin(file);
      check();
      if (twin?.gone) throw new Error('File in Recycle');
      if (!page) {
        if (where === 'today') page = (await G.write.dayPage(G.days.number(new Date()))).uuid;
        else {
          const name = where.page.trim(), found = await G.read.pageNamed(name);
          check();
          if (found?.gone) throw new Error('Page in Recycle');
          page = found?.uuid || await G.write.newPage(name);
        }
      }
      check();
      if (!page) throw new Error('Missing page');
      const uuid = twin ? await G.write.addBullet(page, '[[' + twin.uuid + ']]', { page: true })
                        : (await G.write.addFile(page, file)).uuid;
      if (!uuid) throw new Error('Missing asset');
      job.made.push(uuid);
      check();
    }
    return { ok: true, made: job.made };
  } catch (error) {
    console.warn('Nodus: file capture stopped', error);
    return refused('Check Logseq · ' + job.made.length + ' of ' + files.length + ' confirmed');
  }
}
G.part({
  key: 'capture', title: 'Files from Alfred',
  about: 'Copy files and clipboard pictures into this graph with Save to Today. Requires the Logseq HTTP API.',
  start(base) {
    let current, stopped = false, graph = 0;
    base.onStop(G.touch.graphChanged(() => { graph++; }));
    const status = job => job.result || { ok: true, pending: job.id };
    async function add({ files, where } = {}) {
      if (stopped || current && !current.result) return refused('File importer busy or off');
      if (!Array.isArray(files) || !files.length || !files.every(p => typeof p === 'string' && p.startsWith('/') && !p.includes('\\0')))
        return refused('Choose a file');
      if (where !== 'today' && !(typeof where?.page === 'string' && where.page.trim())) return refused('Choose a page');
      const job = current = { id: Date.now() + '-' + Math.random(), made: [] }, started = graph;
      const done = put(job, files, where, () => !stopped && started === graph).then(result => { job.result = result; });
      // Return before Logseq's external call timeout. The same request can be polled without writing twice.
      let timer;
      await Promise.race([done, new Promise(resolve => { timer = setTimeout(resolve, 4000); })]);
      clearTimeout(timer);
      return status(job);
    }
    async function progress(request) {
      return !stopped && current && request?.id === current.id ? status(current) : refused('Check Logseq for this import');
    }
    G.captureModel(add, progress);
    base.onStop(() => { stopped = true; });
  },
});
})();
