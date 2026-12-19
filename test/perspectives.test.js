const {test}=require('node:test');
const assert=require('node:assert/strict');
const G={esc:s=>String(s).replaceAll('<','&lt;'),days:{short:String}};
require('node:vm').runInNewContext(require('node:fs').readFileSync('node/perspectives.js','utf8'),{window:{PluginDoor:G}});
const {index,matches,build}=G.perspectives;
const via=(...ids)=>ids.map(member=>({uuid:'u'+member,member,words:'Duplicate'}));
const rows=[{id:1,uuid:'a',under:via(4,5,5)},{id:2,uuid:'b',under:via(4)},{id:3,uuid:'c',under:via(5,6)}];
test('identity, duplicate edges, multi-group intersections and unsupported views',()=>{
  const x=index(rows,null,String);
  assert.equal(x.via.buckets.size,3);
  assert.equal(x.overlap.length,2);
  assert.equal(x.views.includes('Timeline'),false);
  const filters=[4,5].map(i=>({key:'@via',value:'u'+i}));
  assert.deepEqual(rows.filter(r=>matches(r,x,filters)),[rows[0]]);
});
test('unrelated ontology, multi-valued link, date, false, missing and dated incoming source',()=>{
  const fields=new Map([['author',{type:'node',title:'Composer'}],['live',{type:'checkbox',title:'Live'}],['date',{type:'date',title:'Premiere'}]]);
  const held=new Map(rows.map(r=>[r.id,{held:new Map([['author',[{value:7,name:'<artist>'},{value:8,name:'B'}]],['live',[{value:false}]]])}]));
  held.get(1).held.set('date',[{value:20260710}]);
  const facts={fields,held,edges:[[9,'author',1],[9,'author',2]],sources:new Map([[9,{uuid:'z',day:20260710,words:'Concert'}]])};
  const x=index(rows,facts,String);
  assert.equal(x.activity.size,1);
  assert.equal(x.views.length,9);
  assert.equal(matches(rows[1],x,[{key:'live',value:false},{key:'date',value:null}]),true);
  const state={view:{exploring:new Map()},redraw(){}};
  const draw=route=>build(state,route,{rows},facts,String,20260711);
  draw('a').actions[0]();
  const s=state.view.exploring.get('a');
  s.filters.push({key:'date',value:20260710});
  for (const mode of x.views) {
    s.mode=mode;
    const result=draw('a');
    assert.deepEqual(result.selected,[rows[0]]);
    assert.ok(!result.html.includes('<artist>'));
  }
  assert.equal(draw('b').selected.length,3);
});
