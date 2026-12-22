// Injected into the real test Logseq's page. A drawing, not the plugin's code. window.PROTO.draw(wrap, title, 'A'|'B'|'C')
(()=>{
const q=s=>window.logseq.api.datascript_query(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TODAY=20261222, MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const ymd=ms=>{const d=new Date(ms);return d.getUTCFullYear()*1e4+(d.getUTCMonth()+1)*100+d.getUTCDate()};
const dt=d=>`${MN[Math.floor(d/100)%100-1].slice(0,3)} ${d%100}${Math.floor(d/1e4)===2026?'':', '+Math.floor(d/1e4)}`;
const month=m=>MN[m%100-1]+(Math.floor(m/100)===2026?'':' '+Math.floor(m/100));
const money=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const pull=async ids=>ids.length?(await q(`[:find (pull ?b [*]) :where [?b :block/uuid] [(contains? #{${ids.join(' ')}} ?b)]]`)).map(r=>r[0]):[];
async function model(title){
 const t0=performance.now();
 const id=(await q(`[:find ?b :where [?b :block/title "${title}"] [?b :block/tags ?t] [?t :db/ident ?i] [(not= ?i :logseq.class/Tag)] [(not= ?i :logseq.class/Property)]]`))[0]?.[0]??(await q(`[:find ?b :where [?b :block/title "${title}"]]`))[0][0];
 const props=new Map((await q('[:find ?i ?t ?y :where [?p :db/ident ?i] [?p :block/title ?t] [?p :logseq.property/type ?y]]')).filter(p=>/^:(user\.property|logseq\.property\/(status|deadline|scheduled))/.test(p[0])).map(p=>[p[0],{name:p[1],type:String(p[2]).replace(/^:/,'')}]));
 const into=async ids=>(await q(`[:find ?b ?a ?p :where [?b ?a ?p] [(contains? #{${ids.join(' ')}} ?p)]]`)).filter(e=>/user\.property/.test(e[1])&&props.has(e[1]));
 const d1=await into([id]), dir=[...new Set(d1.map(e=>e[0]))];
 const d2=dir.length?(await into(dir)).filter(e=>e[0]!==id&&!dir.includes(e[0])):[], der=[...new Set(d2.map(e=>e[0]))];
 const raw=await pull([...dir,...der]);
 const refs=new Set();for(const r of raw){for(const[k,v]of Object.entries(r))if((props.has(k)||k==='tags')&&v)for(const x of [].concat(v))if(x&&x.id)refs.add(x.id)}
 const by=new Map((await pull([...refs])).map(r=>[r.id,r]));
 const items=new Map();
 for(const r of raw){const it={id:r.id,uuid:r.uuid,title:r.title,held:[],kids:[]};
  const tags=(r.tags||[]).map(t=>by.get(t.id)).filter(t=>t&&!/logseq\.class\/Page/.test(t.ident||''));it.kind=tags[0]?.title||'Bullets';
  for(const[k,v]of Object.entries(r)){const p=props.get(k);if(!p||v==null)continue;let val;
   if(p.type==='date'){const j=by.get([].concat(v)[0].id);val={day:j?.['journal-day']}}
   else if(p.type==='datetime')val={day:ymd(v)};
   else if(p.type==='number'){const n=by.get(v.id);val={num:Number(n?.[':logseq.property/value']??n?.title)}}
   else if(v&&v.id){const n=by.get(v.id);val={text:n?.title??n?.[':logseq.property/value'],node:p.type==='node'}}
   else val={text:String(v)};
   if(p.name==='Status')it.status=val.text;else it.held.push({name:p.name,type:p.type,...val})}
  items.set(r.id,it)}
 for(const[b,a]of d1)items.get(b).link=props.get(a).name;
 for(const[b,a,m]of d2){const it=items.get(b);it.derived=true;it.link=props.get(a).name;it.mid=items.get(m);it.mid.kids.push(it)}
 const kinds=[];for(const it of items.values()){let k=kinds.find(x=>x.name===it.kind&&x.derived===!!it.derived);if(!k)kinds.push(k={name:it.kind,derived:!!it.derived,link:it.link,via:it.mid?.kind,rows:[]});k.rows.push(it)}
 for(const k of kinds){const n=k.rows.length,fill={};for(const r of k.rows)for(const h of r.held)(fill[h.name]||={n:0,type:h.type}).n++;
  const best=ty=>Object.entries(fill).filter(([,f])=>ty.includes(f.type)&&(f.n>=n*.5||k.name==='Task')).sort((a,b)=>b[1].n-a[1].n)[0]?.[0];
  k.day=best(['date','datetime']);k.num=best(['number']);
  for(const r of k.rows){r.day=r.held.find(h=>h.name===k.day)?.day;r.num=r.held.find(h=>h.name===k.num)?.num;
   r.done=/done|cancel/i.test(r.status||'');
   r.missing=n<3?[]:Object.entries(fill).filter(([nm,f])=>f.n>=n*.6&&f.n<n&&!r.held.some(h=>h.name===nm)&&!(r.day>=TODAY&&f.type==='date')).filter(()=>k.name!=='Task').map(([nm,f])=>({name:nm,date:f.type==='date'}));
   r.late=r.day<TODAY&&((r.status&&!r.done)||r.missing.some(m=>m.date));r.next=r.day>=TODAY&&!r.done}
  k.rows.sort((a,b)=>(b.day||0)-(a.day||0)||a.title.localeCompare(b.title));if(!k.day)k.rows.sort((a,b)=>a.title.localeCompare(b.title));
  if(k.name==='Task')k.rows.sort((a,b)=>a.done-b.done||(a.day||9e9)-(b.day||9e9));
  const ms=[...new Set(k.rows.filter(r=>r.day).map(r=>Math.floor(r.day/100)))];k.months=ms;}
 kinds.sort((a,b)=>a.derived-b.derived);
 for(const it of items.values()){it.kids.sort((a,b)=>(b.day||0)-(a.day||0))}
 const said=(await q(`[:find ?b ?t ?u :where [?b :block/title ?t] [?b :block/page ?p] [?b :block/uuid ?u] [(clojure.string/includes? ?t "${title}")]]`)).filter(r=>r[0]!==id&&!items.has(r[0])).map(r=>({title:r[1],uuid:r[2],kind:'said',held:[],kids:[]}));
 return {title,kinds,said,items:[...items.values()],ms:Math.round(performance.now()-t0)};
}
const CH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6l-6 6"/></svg>';
const circle=s=>!s?'':`<i class="st ${/done/i.test(s)?'dn':/doing/i.test(s)?'dg':''}"></i>`;
const nm=(r,txt)=>`<a class="nm">${esc(txt||r.title)}</a>`;
const words=r=>`${circle(r.status)}${nm(r)}`;
const val=h=>h.day?dt(h.day):h.num!=null?money(h.num):h.node?`<a class="nm">${esc(h.text)}</a>`:esc(h.text);
const tag=t=>`<span class="tg">${esc(t)}</span>`, prop=t=>`<span class="pk">${esc(t)}</span>`, cnt=n=>`<span class="ct">${n}</span>`;
const missing=r=>r.missing.map(m=>` <span class="ms">no ${prop(m.name)}</span>`).join('');
// the shared row: lead | name | number | day ; its detail rolls out beneath it
function detail(r){const g={};for(const k of r.kids)(g[k.kind]||=[]).push(k);
 return `<div class="dt"><div class="di">${r.held.filter(h=>h.text!==window.PROTO.title).map(h=>`<div class="pl">${prop(h.name)}<span>${val(h)}</span></div>`).join('')}${r.missing.map(m=>`<div class="pl">${prop(m.name)}<span class="ms">–</span></div>`).join('')}${Object.entries(g).map(([k,l])=>`<div class="pl">${tag(k)}<span>${l.slice(0,3).map(x=>nm(x)).join('<b class="gap"></b>')}${l.length>3?`<b class="gap"></b><a class="mo">${l.length-3} more</a>`:''}</span></div>`).join('')}</div></div>`}
const row=(r,o={})=>`<div class="rw${r.late?' late':''}" data-u="${esc(r.uuid)}"><div class="ln"><span class="ld">${o.lead||''}</span><span class="nw"><button class="ar" aria-label="Open">${CH}</button><span class="tx">${words(r)}${o.tag?' '+tag(r.kind):''}${o.noMiss?'':missing(r)}</span></span><span class="nu">${r.num!=null&&!o.noNum?money(r.num):''}</span><span class="dy">${o.noDay?'':r.day?dt(r.day):''}</span></div>${detail(r)}</div>`;
const fold=(head,body,open,cls='')=>`<div class="kd ${cls}${open?' op':''}"><div class="kh" role="button">${head}</div><div class="kb"><div>${body}</div></div></div>`;
const link=k=>`${prop(k.link)}${k.derived&&k.via?` <span class="of">one of the</span> ${tag(k.via)}`:''}`;
const sum=l=>l.reduce((a,r)=>a+(r.num||0),0);
function work(m){ // what the connections add up to: [{label, rows|names|text, num}]
 const all=m.items,out=[],dated=all.filter(r=>r.day),late=dated.filter(r=>r.late),next=dated.filter(r=>r.next).sort((a,b)=>a.day-b.day);
 late.sort((a,b)=>a.day-b.day).slice(0,3).forEach((r,i)=>out.push({label:i?'':'Late',row:r}));
 if(next[0])out.push({label:'Next',row:next[0]});
 for(const k of m.kinds){const past=k.rows.filter(r=>r.day&&r.day<TODAY&&!r.late);
  if(k.num&&k.months.length>2){const l=past.filter(r=>Math.floor(r.day/100)===202612);if(l.length)out.push({label:'December so far',text:`${l.length} ${tag(k.name)}`,num:sum(l)});
   const ms=k.months.filter(x=>x<=202612).sort().slice(-6,-1);if(ms.length>1)out.push({label:'Months before',series:ms.map(x=>[MN[x%100-1].slice(0,3),sum(k.rows.filter(r=>r.day&&Math.floor(r.day/100)===x))])})}
  else if(k.num)out.push({label:'Total',text:`${k.rows.filter(r=>r.num!=null).length} ${tag(k.name)}`,num:sum(k.rows)});
  else if(k.day&&past.length&&k.name!=='Task')out.push({label:`Latest ${tag(k.name)}`,row:past[0]});
  if(k.name==='Task'){const o=k.rows.filter(r=>!r.done).length;out.push({label:'Still open',text:`${o} of ${k.rows.length} ${tag('Task')}`})}}
 const yr=m.kinds.filter(k=>k.day&&!k.num&&k.name!=='Task').map(k=>[k.rows.filter(r=>r.day>20260000&&r.day<=TODAY).length,k.name]).filter(x=>x[0]);
 if(yr.length)out.push({label:'2026 so far',text:yr.map(([n,k])=>`${n} ${tag(k)}`).join('<b class="gap"></b>')});
 for(const k of m.kinds){const miss={};for(const r of k.rows)if(!r.late)for(const x of r.missing)(miss[x.name]||=[]).push(r);
  for(const[n,l]of Object.entries(miss))out.push({label:`No ${prop(n)}`,names:l});
  if(!k.derived){const ks=[...new Set(k.rows.flatMap(r=>r.kids.map(x=>x.kind)))];for(const c of ks){const none=k.rows.filter(r=>!r.kids.some(x=>x.kind===c));if(none.length&&k.rows.length-none.length>=k.rows.length*.6)out.push({label:`No ${tag(c)}`,names:none})}}}
 return out}
const line=o=>o.row?row(o.row,{lead:o.label,noMiss:!o.row.late}):`<div class="rw fx"><div class="ln"><span class="ld">${o.label}</span><span class="nw"><span class="tx">${o.names?o.names.slice(0,3).map(r=>nm(r)).join('<b class="gap"></b>')+(o.names.length>3?`<b class="gap"></b><a class="mo">${o.names.length-3} more</a>`:''):o.series?o.series.map(([a,n])=>`<span class="sr"><i>${a}</i>${Math.round(n).toLocaleString('en-US')}</span>`).join(''):o.text}</span></span><span class="nu">${o.num!=null?money(o.num):''}</span><span class="dy"></span></div></div>`;
const said=m=>m.said.map((r,i)=>`<div class="rw fx"><div class="ln"><span class="ld">${i?'':'Mentioned in'}</span><span class="nw wd"><span class="tx">${nm(r)}</span></span></div></div>`).join('');
const byMonth=(rows,o={},open=1,keep=3)=>{const ms=[...new Set(rows.map(r=>Math.floor(r.day/100)))].sort((a,b)=>b-a);
 return ms.map((x,i)=>{const l=rows.filter(r=>Math.floor(r.day/100)===x);const has=l.some(r=>r.num!=null);return fold(`<button class="ar">${CH}</button><span class="ld">${month(x)} ${cnt(l.length)}</span><span class="nw"></span><span class="nu">${has?money(sum(l)):''}</span><span class="dy"></span>`,l.map(r=>row(r,o)).join(''),i<open,'mo')}).join('')};
const D={
 A(m){return `<div class="wk">${work(m).map(line).join('')}</div>`+`<div class="ks">${m.kinds.map(k=>fold(`<button class="ar">${CH}</button><span class="ld">${tag(k.name)} ${cnt(k.rows.length)}</span><span class="nw">${link(k)}</span>`,k.rows.length>24&&k.day?byMonth(k.rows,{},1):k.rows.map(r=>row(r)).join(''),(!k.day||k.name==='Task')&&k.rows.length<8)).join('')}</div>`+(m.said.length?`<div class="ks">${said(m)}</div>`:'')},
 B(m){const all=m.items,un=all.filter(r=>!r.day),d=all.filter(r=>r.day),many=m.kinds.filter(k=>k.rows.some(r=>r.day)).length>1;
  const lead=r=>({lead:`<span class="d2">${dt(r.day)}</span>`,noDay:1,tag:many});
  const late=d.filter(r=>r.late).sort((a,b)=>a.day-b.day),next=d.filter(r=>r.next).sort((a,b)=>a.day-b.day),past=d.filter(r=>!r.late&&!r.next).sort((a,b)=>b.day-a.day);
  const grp=(t,l,has)=>l.length?`<div class="tg0"><div class="gh"><span class="ld">${t}</span><span class="nw"></span><span class="nu"></span></div>${l.map(r=>row(r,r.day?lead(r):{tag:1})).join('')}</div>`:'';
  const ms=[...new Set(past.map(r=>Math.floor(r.day/100)))].sort((a,b)=>b-a);
  const mon=ms.map((x,i)=>{const l=past.filter(r=>Math.floor(r.day/100)===x),has=l.some(r=>r.num!=null);return fold(`<button class="ar">${CH}</button><span class="ld">${month(x)}</span><span class="nw">${cnt(l.length)}</span><span class="nu">${has?money(sum(l)):''}</span><span class="dy"></span>`,l.map(r=>row(r,lead(r))).join(''),i<(l.length>9?1:2),'mo')}).join('');
  return `<div class="lg">${m.kinds.map(k=>`<span>${tag(k.name)} ${cnt(k.rows.length)} ${link(k)}</span>`).join('')}</div>`+grp('Late',late)+grp('Coming up',next)+`<div class="tg0">${mon}</div>`+grp('No day',un)+(m.said.length?`<div class="ks">${said(m)}</div>`:'')},
 C(m){return m.kinds.filter(k=>!k.derived).map(k=>{const cs=[...new Set(k.rows.flatMap(r=>r.kids.map(x=>x.kind)))],c=cs[0],anyN=c&&k.rows.some(r=>r.kids.some(x=>x.next)),cn=c&&m.kinds.find(x=>x.derived&&x.name===c);
  const cols=[...(k.num?[['nu',prop(k.num),r=>r.num!=null?money(r.num):'<span class="ms">–</span>']]:[]),...(k.day?[['dy',prop(k.day),r=>r.day?`<span class="${r.late?'lt':''}">${dt(r.day)}</span>`:'<span class="ms">–</span>']]:[]),
   ...(c?[...(cn.num?[['nu','December',r=>{const l=r.kids.filter(x=>x.day<=TODAY&&!x.late&&Math.floor(x.day/100)===202612);return l.length?money(sum(l)):''}]]:[]),...(cn.num?[c]:cs.slice(0,2)).map(c=>['dy',cn.num?'Latest':tag(c),r=>{const x=r.kids.find(x=>x.kind===c&&x.day<=TODAY);return x?`<a class="nm ${x.late?'lt':''}">${dt(x.day)}</a>`:'<span class="ms">–</span>'}]),...(anyN?[['dy','Next',r=>{const x=[...r.kids].reverse().find(x=>x.next);return x?`<a class="nm">${dt(x.day)}</a>`:''}]]:[])]:[])];
  const st=`--cols:minmax(0,1fr) ${cols.map(([w])=>w==='nu'?'var(--n)':'var(--d)').join(' ')}`;
  const big=k.rows.length>24&&k.day;
  const cr=r=>`<div class="rw" data-u="${esc(r.uuid)}"><div class="ln"><span class="nw"><button class="ar">${CH}</button><span class="tx">${words(r)}${missing(r)}${r.kids.filter(x=>x.late).map(missing).join('')}</span></span>${cols.map(([w,,f])=>`<span class="${w}">${f(r)}</span>`).join('')}</div>${detail(r)}</div>`;
  if(!k.day)k.rows.sort((a,b)=>b.kids.some(x=>x.late)-a.kids.some(x=>x.late));
  const ty=k.rows.filter(r=>r.day>20260000&&r.day<=TODAY).length,ftx=k.name==='Task'?`${k.rows.filter(r=>!r.done).length} of ${k.rows.length} still open`:k.day&&!k.num?`${ty} so far in 2026`:'';
  const kr=k.rows.flatMap(r=>r.kids),pool=cn?.num?cn.rows:k.num?k.rows:[],over=!!cn?.num&&cn.months.length>2,cur=pool.filter(r=>r.day&&r.day<=TODAY&&!r.late&&(!over||Math.floor(r.day/100)===202612)||(!over&&r.num!=null));
  const foot=pool.length?`<div class="ln ft"><span class="nw"><span class="tx">${over?'December so far':'Total'}</span></span>${cols.map(([w],i)=>`<span class="${w}">${w==='nu'?money(sum(cur)):''}</span>`).join('')}</div>`:ftx?`<div class="ln ft"><span class="nw"><span class="tx">${ftx}</span></span></div>`:'';
  const body=big?(()=>{const ms=[...new Set(k.rows.map(r=>Math.floor(r.day/100)))].sort((a,b)=>b-a);return ms.map((x,i)=>{const l=k.rows.filter(r=>Math.floor(r.day/100)===x);return fold(`<span class="nw"><button class="ar">${CH}</button><span class="tx">${month(x)} ${cnt(l.length)}</span></span>${cols.map(([w])=>`<span class="${w}">${w==='nu'?money(sum(l)):''}</span>`).join('')}`,l.map(cr).join(''),i<1,'mo')}).join('')})():k.rows.map(cr).join('');
  return `<div class="tb" style="${st}"><div class="ln hd"><span class="nw">${tag(k.name)} ${cnt(k.rows.length)}&ensp;${link(k)}${cs.map(x=>{const y=m.kinds.find(y=>y.derived&&y.name===x);return `<br>${tag(x)} ${cnt(y.rows.length)}&ensp;${prop(y.link)}`}).join('')}</span>${cols.map(([w,h])=>`<span class="${w}">${h}</span>`).join('')}</div>${body}${big?'':foot}</div>`}).join('')+(m.said.length?`<div class="tb" style="--cols:minmax(0,1fr)"><div class="ln hd"><span class="nw">Mentioned in ${cnt(m.said.length)}</span></div>${m.said.map(r=>`<div class="rw fx"><div class="ln"><span class="nw"><span class="tx">${nm(r)}</span></span></div></div>`).join('')}</div>`:'')}
};
const CSS=`
.PR{--e:160px;max-width:660px;margin:22px 0 0 -8px;font-size:16px;line-height:24px;color:var(--lk-text);font-variant-numeric:tabular-nums;container-type:inline-size}
.PR button{all:unset;cursor:pointer}.PR *{box-sizing:border-box}
.PR .ln,.PR .kh,.PR .gh{display:grid;grid-template-columns:var(--e) minmax(0,1fr) auto 84px;align-items:baseline;min-height:30px;padding:3px 0}
.PR .ld,.PR .dy,.PR .of,.PR .ct,.PR .mo>a,.PR .tg,.PR .pk,.PR .ms,.PR a.mo,.PR .hd{font-size:13px;color:var(--lk-quiet)}
.PR .kh{cursor:pointer}.PR .ld{white-space:nowrap}
.PR .tg{font-family:var(--lk-tag-face)}.PR .pk{font-family:var(--lk-prop-face)}
.PR .nw{min-width:0;position:relative}.PR .tx{display:block;min-width:0}
.PR .nm{color:inherit;text-decoration:underline;text-decoration-color:var(--lk-link);text-decoration-thickness:.5px;text-underline-offset:3px;cursor:pointer}
.PR .nu{text-align:right;padding-left:14px}.PR .dy{text-align:right;white-space:nowrap}
.PR .ar{position:absolute;left:-19px;top:0;width:16px;height:24px;display:flex;align-items:center;justify-content:center;color:var(--lk-line)}
.PR .ar svg{width:12px;height:12px;transition:transform .12s ease}.PR .rw.on>.ln .ar svg,.PR .kd.op>.kh .ar svg{transform:rotate(90deg)}
.PR :is(.ln,.kh):hover .ar{color:var(--lk-text)}
.PR .kh{position:relative}.PR .kh>.ar{top:3px}
.PR .tx .ms{margin-left:10px;white-space:nowrap}.PR .tx{padding-right:4px}.PR .pl .ms{margin:0}.PR .ms .pk{color:inherit}
.PR .late .dy,.PR .late .d2,.PR .lt{color:var(--lk-going)}
.PR .gap{display:inline-block;width:16px}
.PR .sr{display:inline-block;margin-right:16px}.PR .sr i{font-style:normal;font-size:13px;color:var(--lk-quiet);margin-right:5px}
.PR .st{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.5px solid var(--lk-quiet);margin-right:7px;vertical-align:-2px}.PR .st.dn{background:#4fb286;border-color:#4fb286}.PR .st.dg{border-color:#e0b400;background:linear-gradient(90deg,transparent 50%,#e0b400 50%)}
.PR .rw{position:relative;z-index:0}.PR .rw.on::before{content:"";position:absolute;z-index:-1;inset:0 -10px 0 calc(var(--e) - 26px);background:var(--lk-wash);border-radius:10px;opacity:.6}
.PR .dt,.PR .kb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .16s ease-out}.PR .dt>div,.PR .kb>div{overflow:hidden;min-height:0}
.PR .rw.on>.dt,.PR .kd.op>.kb{grid-template-rows:1fr}
.PR .kb>div{margin:0 -12px 0 -30px;padding:0 12px 0 30px}
.PR .di{padding-left:var(--e)}.PR .pl{display:grid;grid-template-columns:136px minmax(0,1fr);align-items:baseline;min-height:26px}.PR .pl:last-child{margin-bottom:10px}
.PR .ks,.PR .tg0{margin-top:24px}
.PR .wd{grid-column:2/-1}
.PR .lg{display:flex;flex-wrap:wrap;gap:2px 24px;padding:3px 0;font-size:13px}.PR .lg .tg{color:var(--lk-text)}
.PR .gh .ld,.PR.B .kh .ld{font-weight:600}
.PR.B{--e:104px}.PR.B .ln,.PR.B .kh,.PR.B .gh{grid-template-columns:var(--e) minmax(0,1fr) auto}.PR.B .dy{display:none}.PR.B .d2{font-size:13px}.PR.B .rw .tx>.tg{margin-left:8px}.PR .kd.op+.kd{margin-top:14px}.PR.B .kd.op+.kd{margin-top:0}
.PR.B .kh .nu{color:var(--lk-quiet)}
.PR.C{max-width:600px;--e:0px;--n:92px;--d:98px}.PR.C.sd{--n:76px;--d:82px}.PR.C .ln,.PR.C .kh{grid-template-columns:var(--cols)}.PR.C .tb+.tb{margin-top:24px}.PR.C .hd{border-bottom:1px solid var(--lk-hair)}.PR.C .hd{align-items:end}.PR.C .hd .nw{line-height:18px;padding:3px 0}.PR.C .hd .nu{font-size:13px;white-space:nowrap}.PR.C .ft .tx{font-size:13px;color:var(--lk-quiet);line-height:24px}.PR.C .rw.on::before{left:-26px}
.PR.C .dy .nm,.PR.C .dy .lt{font-size:13px}.PR.C .kh>.nw>.ar{top:0}
@container (max-width:520px){.PR .ln,.PR .kh,.PR .gh{}.PR .pl{grid-template-columns:120px minmax(0,1fr)}}
.PR.sd{--e:146px;margin-left:8px}.PR.sd .pl{grid-template-columns:120px minmax(0,1fr)}.PR.sd .ln,.PR.sd .kh{grid-template-columns:var(--e) minmax(0,1fr) auto 74px}.PR.B.sd{--e:98px}.PR.B.sd .ln,.PR.B.sd .kh,.PR.B.sd .gh{grid-template-columns:var(--e) minmax(0,1fr) auto}.PR.C.sd{--e:0px;max-width:none}.PR.C.sd .ln,.PR.C.sd .kh{grid-template-columns:var(--cols)}
[data-proto-off]{display:none!important}`;
window.PROTO={model,async draw(wrap,title,which,side){this.title=title;
  this.clear(wrap);if(which==='now')return null;
  if(!document.getElementById('pr-css')){const s=document.createElement('style');s.id='pr-css';document.head.append(s)}document.getElementById('pr-css').textContent=CSS;
  const m=await model(title);for(const c of wrap.querySelectorAll(':scope > .lk-relpage, .lk-relfind'))c.setAttribute('data-proto-off','');
  const el=document.createElement('div');el.className='PR '+which+(side?' sd':'');el.innerHTML=D[which](m);
  wrap.querySelector(':scope > .lk-relpage').after(el);
  el.addEventListener('click',e=>{e.stopPropagation();const h=e.target.closest('.kh');if(h){h.parentElement.classList.toggle('op');return}const r=e.target.closest('.rw:not(.fx)');if(r&&e.target.closest('.ln'))r.classList.toggle('on')});
  return {ms:m.ms,kinds:m.kinds.map(k=>[k.name,k.derived,k.rows.length,k.day,k.num])}},
 clear(wrap){wrap.querySelectorAll('.PR').forEach(e=>e.remove());wrap.querySelectorAll('[data-proto-off]').forEach(e=>e.removeAttribute('data-proto-off'))}};
})();
