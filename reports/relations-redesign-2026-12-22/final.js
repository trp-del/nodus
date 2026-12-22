const {open}=require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');const fs=require('fs');fs.mkdirSync('f',{recursive:true});
const SC=process.argv[2], S={full:['Household Account',1000],rest:['Household Account',800],open:['Dr. Ines Marlow',800],many:['Joint Card',800],side:['Household Account',1400],proj:['Kitchen refit',800],narrow:['Household Account',640]}[SC];
(async()=>{const L=await open({width:S[1],height:1700,scale:2}),P=L.page;await P.evaluate(fs.readFileSync(__dirname+'/proto.js','utf8'));await P.keyboard.press('Escape');
 const side=SC==='side',root=side?'#right-sidebar':'#main-content-container';
 if(side){await L.go('House jobs');const u=await P.evaluate(async()=>{const r=await window.logseq.api.datascript_query('[:find ?u :where [?b :block/title "Household Account"] [?b :block/uuid ?u]]');return r[0][0].uuid||r[0][0]});await P.evaluate(u=>{const a=window.logseq.api;a.clear_right_sidebar_blocks();a.set_right_sidebar_visible(true);a.open_in_right_sidebar(u)},u);await L.sleep(2500)}else await L.go(S[0]);
 for(const w of ['now','A','B','C']){
  const info=await P.evaluate(([root,t,w,side])=>window.PROTO.draw(document.querySelector(root+' .lk-relwrap'),t,w,side),[root,S[0],w,side]);await L.sleep(300);
  if(SC==='open'){const m=await P.evaluate(async([root,w])=>{const W=document.querySelector(root+' .lk-relwrap');let rows,r,hit;
    if(w==='now'){rows=[...W.querySelectorAll('.lk-row')];r=rows.find(r=>r.querySelector('.lk-words').textContent==='Shoulder scan');hit=r.querySelector(':scope > .lk-fold')}
    else{rows=[...W.querySelectorAll('.PR .rw:not(.fx)')];r=rows.find(r=>r.querySelector('.nm').textContent==='Shoulder scan'&&r.closest('.wk')==null);r.closest('.kd')?.classList.add('op');await new Promise(k=>setTimeout(k,400));hit=r.querySelector('.ar')}
    const all=[...W.querySelectorAll('.lk-row,.rw,.kh')].filter(x=>x.getClientRects().length&&x!==r&&!r.contains(x));const next=all.find(x=>r.compareDocumentPosition(x)&4);
    const y0=next.getBoundingClientRect().top,own0=r.getBoundingClientRect().top;let last=y0,own=0,log=[];const t0=performance.now();hit.click();
    while(performance.now()-t0<1800){await new Promise(requestAnimationFrame);const y=next.getBoundingClientRect().top;own=Math.max(own,Math.abs(r.getBoundingClientRect().top-own0));if(Math.abs(y-last)>.3){log.push([Math.round(performance.now()-t0),Math.round(y-y0)]);last=y}}
    let big=0,p=0;for(const[,y]of log){big=Math.max(big,Math.abs(y-p));p=y}
    return{first:log.find(l=>l[1]>4)?.[0],end:log.at(-1)?.[0],moved:log.at(-1)?.[1],biggest:big,own:Math.round(own),inside:r.querySelectorAll('.lk-relwrap,.lk-rel').length}},[root,w]);console.log(w,'motion',JSON.stringify(m))}
  const g=await P.evaluate(([root,w])=>{const W=document.querySelector(root+' .lk-relwrap'),title=window.PROTO.title||'Household Account',o=W.getBoundingClientRect(),tw=document.createTreeWalker(W,4);let n;const sz=new Set,fc=new Set,ed={},lines={};let pieces=0,own=0,note=0,lab=0,over=0;
   while(n=tw.nextNode()){const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(e.closest('style,[data-proto-off]'))continue;const rg=document.createRange();rg.selectNodeContents(n);const b=rg.getBoundingClientRect();if(b.width<1||b.height<4)continue;const kb=e.closest('.kd:not(.op)>.kb,.rw:not(.on)>.dt');if(kb)continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;
    pieces++;sz.add(+parseFloat(c.fontSize).toFixed(1));fc.add(c.fontFamily.split(',')[0]);if(t===title)own++;
    const big=parseFloat(c.fontSize)>=15&&!e.closest('.lk-relhead,[class*=type]')&&!/Quattro|Fragment/.test(c.fontFamily)||e.closest('.nm');if(big)note+=t.length;else lab+=t.length;
    const y=Math.round((b.top+b.height/2)/8);let k=[y,y-1,y+1].find(k=>lines[k])??y;(lines[k]||=[]).push([b.left,b.right,t]);if(b.right>o.right+2)over++}
   for(const l of Object.values(lines)){const x=Math.round(Math.min(...l.map(a=>a[0]))/3)*3;ed[x]=(ed[x]||0)+1}
   let gap=0;for(const l of Object.values(lines)){l.sort((a,b)=>a[0]-b[0]);for(let i=1;i<l.length;i++)gap=Math.max(gap,l[i][0]-l[i-1][1])}
   return{lines:Object.keys(lines).length,pieces,sizes:[...sz].sort((a,b)=>a-b),faces:fc.size,edges:Object.keys(ed).length,own,notePct:Math.round(100*note/(note+lab)),gap:Math.round(gap),over,h:Math.round(o.height),box:[o.x,o.y,o.width,o.height],doc:W.scrollWidth-W.clientWidth}},[root,w]);
  console.log(w,JSON.stringify(g),info?.ms||'');
  const [x,y,wd,h]=g.box,cx=side?x-8:Math.max(0,x-26);await L.shot(`f/${SC}-${w}.png`,{x:cx,y:Math.max(0,y-4),width:side?wd+16:Math.min(SC==='narrow'?620:wd+44,S[1]-cx),height:Math.min(h+4,1690-y)});
 }
 if(side)await P.evaluate(()=>{window.logseq.api.clear_right_sidebar_blocks();window.logseq.api.set_right_sidebar_visible(false)});
 await P.evaluate(r=>{const w=document.querySelector(r+' .lk-relwrap');w&&window.PROTO.clear(w)},root);await L.tidy();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})
