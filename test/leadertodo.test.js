const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
function setup(){
  let model,opens=0
  const writes=[],now=new Set()
  const G={part:p=>p.start({style(){},onStop(){}}),setting:()=>'',node:{follow(){}},
    touch:{kept(){},command(){},section:()=>({}),page:()=>({open(){opens++}}),actingBlocks:()=>['open','done','plain']},
    read:{byUuids:async()=>[{uuid:'open',id:1,status:5},{uuid:'done',id:2,status:6},{uuid:'plain',id:3}],
      statuses:async()=>[{id:5,name:'todo',title:'Todo'},{id:6,name:'done',title:'Done'}],plans:async()=>({now})},
    write:{setNow(uuid,on){writes.push([uuid,on]);now.add(1)}},undo:{after:async()=>{}}}
  const context=vm.createContext({window:{PluginDoor:G},logseq:{provideModel:m=>model=m}})
  for(const path of ['ground/capture.js','arrive/todo.js']) vm.runInContext(fs.readFileSync(path,'utf8'),context)
  return {model,writes,G,opens:()=>opens}
}
test('Leader adds open tasks once, preserving existing picks',async()=>{
  const {model,writes,G}=setup()
  assert.equal((await model.todoAddNow()).ok,true)
  assert.equal((await model.todoAddNow()).said,'Already in Now')
  G.touch.actingBlocks=()=>[]
  assert.equal((await model.todoAddNow()).ok,false)
  assert.deepEqual(writes,[['open',true]])
})
test('Focus opens the Todo page without writing a task',async()=>{
  const {model,opens,writes}=setup()
  assert.equal((await model.todoFocus()).ok,true)
  assert.equal(opens(),1)
  assert.equal(writes.length,0)
})
