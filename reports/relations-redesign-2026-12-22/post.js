const {open}=require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');
(async()=>{const L=await open();
 const p=L.page.evaluate(async()=>{const a=window.logseq.api,q=q=>a.datascript_query(q),out=[];
  const one=async t=>{const r=(await q(`[:find ?u :where [?b :block/title "${t}"] [?b :block/uuid ?u]]`))[0]?.[0];return r&&(r.uuid||r)};
  const task=(await q('[:find ?u :where [?t :db/ident :logseq.class/Task] [?t :block/uuid ?u]]'))[0][0];
  for(const t of ['Measure the worktop','Choose the tap','Order the sink','Book the electrician','Ask the landlord about the wall']){const u=await one(t);out.push(t+':'+u);if(u)await a.add_block_tag(u,task.uuid||task)}
  for(const[t,d]of[['Order the sink',Date.UTC(2026,11,15,12)],['Book the electrician',Date.UTC(2026,11,29,12)],['Choose the tap',Date.UTC(2027,0,8,12)]]){const u=await one(t);if(u)await a.upsert_block_property(u,'logseq.property/deadline',d)}
  return out});
 console.log(JSON.stringify(await p));
 console.log('reg',await L.page.evaluate(async url=>{const c=window.LSPluginCore;if(!c.registeredPlugins?.get?.('nodus'))await c.register({url},true);return [...c.registeredPlugins.keys()]},'file:///home/user/nodus'));
 for(let i=0;i<60&&!(await L.frame()?.evaluate(()=>window.PluginDoor?.started?.length).catch(()=>0));i++)await L.sleep(500);
 console.log(await L.frame().evaluate(()=>window.PluginDoor.started.length));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})
