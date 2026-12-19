const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../core/through');
const options={
  first:'p', members:[2,3], titles:new Map([['p','Group'],['q','Place']]),
  ranges:new Map(), skip:new Set([1,2,3,9]),
  incoming:[[1,'p',2],[4,'p',2],[4,'p',3],[4,'p',3],[5,'q',2],[9,'q',2]],
  outgoing:[[2,'p',6],[3,'q',7],[3,'p',1],[8,'q',10]]
};
test('without a root, both second directions work for both starting directions',()=>{
  for(const outward of [true,false]){
    const all=T.routes({...options,outward});
    assert.equal(all.length,4);
    assert.deepEqual(all.map(c=>c.pairs[0][0]).sort(),[4,5,6,7]);
    assert.equal(new Set(all.map(c=>c.ident)).size,4);
    const shared=all.find(c=>c.title===(outward?'Shared value of Group':'Listed together'));
    assert.equal(shared.descriptive,true);
    assert.equal(shared.via,'Group');
    assert.equal(shared.forward,!outward);
    assert.equal(all.find(c=>c.pairs[0][0]===7).title,'Place');
    assert.deepEqual(shared.pairs,outward?[[4,2],[4,3]]:[[6,2]]);
    assert.deepEqual(T.rowsFor(all.find(c=>c.pairs[0][0]===4)),[{id:4,under:[{member:2},{member:3}]}]);
    if(!outward)assert.equal(all.find(c=>c.pairs[0][0]===5).ident,'q');
  }
});
test('a root changes priority only, and crowded rootless lists retain singleton routes',()=>{
  const args={...options,outward:true,outgoing:[],incoming:Array.from({length:20},(_,i)=>[i+20,'r'+i,2])};
  const all=T.routes(args);
  assert.equal(all.length,20);
  const ranked=T.routes({...args,happen:new Set([8]),tagsOf:new Map([[39,[8]]])});
  assert.equal(ranked.length,20);
  assert.equal(ranked[0].pairs[0][0],39);
});

test('shared value names the property and isolates its exact display text',()=>{
  for(const name of ['Contributors','Part of','A & B']){
    const titles=new Map([['p',name]]);
    const shared=T.routes({...options,titles,outward:true}).find(r=>r.descriptive);
    assert.equal(shared.title,'Shared value of '+name);
    assert.equal(shared.propertySuffix,name);
  }
});

test('group by the intermediate node, keeping flat results and all their source links intact',()=>{
  const first={uuid:'a',words:'Shared name'}, second={uuid:'b',words:'Shared name'};
  const rows=[{uuid:'1',under:[first,first,second]},{uuid:'2',under:[second]}];
  const groups=T.byIntermediate(rows,'r');
  assert.deepEqual(groups.map(g=>[g.source,g.rows.map(r=>r.uuid)]),[['b',['1','2']],['a',['1']]]);
  assert(groups.every(g=>g.rows.every(r=>!r.under.length)));
  assert.equal(rows[0].under.length,3);
  assert.notEqual(groups[0].key,T.byIntermediate(rows,'other')[0].key);
  assert.deepEqual(T.byIntermediate(rows.slice(1),'r').map(g=>g.source),['b']);
  assert.deepEqual(T.byIntermediate([],'r'),[]);
});

test('an unavailable intermediary does not hide the result',()=>{
  const [group]=T.byIntermediate([{uuid:'one',under:[]}],'r');
  assert.equal(group.source,null);
  assert.equal(group.rows[0].uuid,'one');
});
