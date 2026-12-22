const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
function setup() {
  let model, change;
  const calls = [];
  const door = {
    part: p => p.start({ onStop() {} }),
    touch: { graphChanged(fn) { change = fn; }, file: path => ({ path }) },
    days: { number: () => 20261220 },
    read: { fileTwin: f => f.path === '/old.pdf' ? { uuid: 'existing' } : null, pageNamed: name => ({uuid:name}) },
    write: {
      dayPage: () => ({uuid:'today'}),
      addFile(page, f) { calls.push([page, f.path]); return {uuid:'asset'}; },
      addBullet(page, text) { calls.push([page,text]); return 'reference'; }
    }
  };
  const ctx = vm.createContext({window:{PluginDoor:door},logseq:{provideModel(m){model=m;}},setTimeout,clearTimeout});
  for (const dir of ['ground','beside']) vm.runInContext(fs.readFileSync(dir+'/capture.js','utf8'),ctx);
  return {model, calls, door, change};
}
test('Files stay in selection order and existing assets are reused', async()=>{
  const {model,calls}=setup();
  const result=await model.add({files:['/old.pdf','/new.pdf'],where:'today'});
  assert.deepEqual([...result.made],['reference','asset']);
  assert.deepEqual(calls,[['today','[[existing]]'],['today','/new.pdf']]);
});
test('Capture to a named page and reject relative paths', async()=>{
  const {model,calls}=setup();
  assert.equal((await model.add({files:['bad'],where:'today'})).ok,false);
  await model.add({files:['/shot.png'],where:{page:'Plans'}});
  assert.deepEqual(calls,[['Plans','/shot.png']]);
});
test('A graph change while reading stops the import', async()=>{
  const {model,door,calls,change}=setup();
  door.touch.file=()=>{change();return {};};
  assert.equal((await model.add({files:['/doc.pdf'],where:'today'})).ok,false);
  assert.equal(calls.length,0);
});
test('Slow imports answer only their own poll and block overlapping writes',async()=>{
  const {model,door}=setup();
  let finish;
  door.touch.file=()=>new Promise(resolve=>{finish=resolve;});
  const input={files:['/slow.pdf'],where:'today'};
  const job=await model.add(input);
  assert.ok(job.pending);
  assert.equal((await model.add(input)).ok,false);
  assert.equal((await model.progress({id:'wrong'})).ok,false);
  finish({path:'/slow.pdf'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual([...(await model.progress({id:job.pending})).made],['asset']);
});
