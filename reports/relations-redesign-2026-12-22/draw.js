const {open}=require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');const fs=require('fs');
(async()=>{const L=await open({width:1000,height:1250,scale:1}),P=L.page;await P.evaluate(fs.readFileSync(__dirname+'/proto.js','utf8'));
fs.mkdirSync('d',{recursive:true});
for(const n of (process.argv[2]||'Household Account|Dr. Ines Marlow|Kitchen refit|Joint Card').split('|')){await L.go(n);
 for(const w of ['A','B','C']){const r=await P.evaluate(([n,w])=>window.PROTO.draw(document.querySelector('#main-content-container .lk-relwrap'),n,w),[n,w]);if(w==='A')console.log(n,JSON.stringify(r));if(process.argv[3])await P.evaluate(t=>{const r=[...document.querySelectorAll('.PR .rw:not(.fx)')].find(r=>r.querySelector('.nm').textContent===t);r?.closest('.kd')?.classList.add('op');r?.classList.add('on')},process.argv[3]);await L.sleep(400);await L.shot(`d/${process.argv[3]?'o-':''}${n.replace(/\W+/g,'-')}-${w}.png`)}
 await P.evaluate(()=>window.PROTO.clear(document.querySelector('#main-content-container .lk-relwrap')))}
await L.tidy();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})
