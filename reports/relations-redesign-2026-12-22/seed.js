// made-up notes for the Relations study. All invented.
const { transit, K, U } = require('/home/user/nodus/tools/ontology-graph.js');
const crypto=require('crypto');
const uuid=t=>{const h=crypto.createHash('sha1').update('rel-study '+t).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`};
const {open}=require('/home/user/nodus/.claude/skills/logseq-plugin-work/scripts/look.js');
(async()=>{
 const L=await open();L.page.on('console',async m=>{if(m.type()==='error'){for(const a of m.args())console.log('CON',String(await a.jsonValue().catch(()=>a)).slice(0,1500))}});
 const ids=await L.page.evaluate(async()=>{const a=window.logseq.api;const m={};for(const p of await a.get_all_properties())if(/user\.property/.test(p.ident))m['p:'+p.title]=p.ident.slice(1);for(const t of await a.get_all_tags())m['t:'+t.title]=t.ident.slice(1);return m});
 const newP={ 'Performed by':['node'],'Seen by':['node'],'Date':['date'],'Scan of':['default'],'Report on':['node'],'For project':['node'],'Cost':['number'],'Due':['date'],'Works at':['node'],'Paid from':['node'],'Amount':['number'],'Category':['default'] };
 const newT={ 'Doctor':'Person','Scan':'Occurent','Visit':'Occurent','Report':'Information','Purchase':'Occurent','Quote for work':'Information'};
 const pk=n=>K(ids['p:'+n]||n.replace(/ /g,'-')), tk=n=>K(ids['t:'+n]||n.replace(/ /g,'-'));
 const properties={},classes={};
 for(const[n,[t]]of Object.entries(newP))if(!ids['p:'+n])properties[pk(n).kw]={'block/title':n,'logseq.property/type':K(t),'db/cardinality':K('db.cardinality/one')};
 for(const[n,par]of Object.entries(newT))if(!ids['t:'+n])classes[tk(n).kw]={'block/title':n,'build/class-extends':[tk(par)]};
 for(const[n,t]of Object.entries({'Payment Source':'node','Charged by':'node','Bill Occurence of':'node','Dollar Amount':'number','Completed':'date','Frequency Paid':'default'}))properties[pk(n).kw]={'block/title':n,'logseq.property/type':K(t),'db/cardinality':K('db.cardinality/one')};
 for(const n of ['Bills','Bill payment','Bank Account','Company','Organization','Project','Person','Occurent','Information'])classes[tk(n).kw]={'block/title':n};
 const N=t=>({n:t}),D=d=>({d});const P=[];
 const add=(t,tag,v={},blocks)=>P.push([t,tag,v,blocks]);
 const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
 add('Household Account','Bank Account',{},['Joint account for the house. Keep at least one month of bills in it.']);
 add('Harbour Energy','Company',{},['Switched to them in January. Meter is in the hall cupboard.']);
 add('Lakeside Lettings','Company');add('Fernway Broadband','Company');add('Brightcall','Company');add('Kiln Street Gym','Company');
 const bills=[['Rent','Lakeside Lettings',950,1],['Gas and power','Harbour Energy',88,12],['Broadband','Fernway Broadband',32,18],['Mobile phone','Brightcall',15,28],['Gym membership','Kiln Street Gym',27,5]];
 for(const[b,c,a,d]of bills)add(b,'Bills',{'Charged by':N(c),...(b!=='Gym membership'?{'Payment Source':N('Household Account')}:{'Payment Source':N('Household Account')}),...(b!=='Mobile phone'?{'Frequency Paid':'Monthly'}:{}) });
 const gas=[112.4,108.15,96.2,81.75,64.3,52.1,48.9,49.35,58.6,77.25,94.8,103.5];
 for(const[b,c,a,d]of bills)for(let m=8;m<=12;m++){ if(b==='Gym membership')continue; // no payment written
   const late=b==='Gas and power'&&m===12, next=b==='Mobile phone'&&m===12, day=20260000+m*100+d;
   add(`${b}, ${M[m-1]}`,'Bill payment',{'Bill Occurence of':N(b),'Charged by':N(c),'Dollar Amount':b==='Gas and power'?gas[m-1]:a,Due:D(day),...(late||next?{}:{Completed:D(day)})}); }
 add('Rent, January 2027','Bill payment',{'Bill Occurence of':N('Rent'),'Charged by':N('Lakeside Lettings'),'Dollar Amount':950,Due:D(20270101)});
 add('Oakfield Clinic','Organization');
 add('Dr. Ines Marlow','Doctor',{'Works at':N('Oakfield Clinic')},['Prefers email. Ask for the late appointments.']);
 add('Dr. Paul Adeyemi','Doctor',{'Works at':N('Oakfield Clinic')});
 for(const[t,d]of[['Knee scan, left',20260211],['Knee scan, follow-up',20260520],['Shoulder scan',20260903],['Wrist scan',20261119],['Ankle scan',20251014]])add(t,'Scan',{'Performed by':N('Dr. Ines Marlow'),Date:D(d)});
 for(const[t,d]of[['First appointment',20251002],['Results talk, knee',20260218],['Shoulder check',20260828],['Yearly check',20270114]])add(t,'Visit',{'Seen by':N('Dr. Ines Marlow'),...(d?{Date:D(d)}:{})});
 add('Report: left knee','Report',{'Report on':N('Knee scan, left'),Date:D(20260215)});add('Report: shoulder','Report',{'Report on':N('Shoulder scan'),Date:D(20260910)});add('Report: ankle','Report',{'Report on':N('Ankle scan'),Date:D(20251020)});
 add('Kitchen refit','Project',{},['New worktop, sink under the window, keep the old tiles.']);
 for(const[t,c,d]of[['Quote: worktop',640,20261120],['Quote: plumbing',410,20261127],['Quote: tiling',285,20261203],['Quote: electrics',null,20261215]])add(t,'Quote for work',{'For project':N('Kitchen refit'),...(c?{Cost:c}:{}),Date:D(d)});
 add('Joint Card','Bank Account',{},['For groceries and small things.']);
 const shops=[['Greengrocer','Food'],['Corner bakery','Food'],['Train ticket','Travel'],['Hardware shop','House'],['Bookshop','Books'],['Pharmacy','Health'],['Market stall','Food'],['Petrol','Travel']];
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<200;i++){const[a,c]=shops[Math.floor(rnd()*8)],day=new Date(Date.UTC(2026,11,21-Math.floor(i*1.75)));const y=day.getUTCFullYear()*10000+(day.getUTCMonth()+1)*100+day.getUTCDate();
  add(`${a}, ${day.getUTCDate()} ${M[day.getUTCMonth()].slice(0,3)}${i%7===3?' ('+i+')':''} no. ${200-i}`,'Purchase',{'Paid from':N('Joint Card'),Amount:Math.round((3+rnd()*60)*100)/100,...(i%23===5?{}:{Category:c}),Date:D(y)});}
 const val=(p,v)=>{if(v&&v.n)return[K('block/uuid'),U(uuid(v.n))];if(v&&v.d)return[K('build/page'),{'build/journal':v.d}];return v};
 const fid='0a000004-0000-4000-8000-000000000001';
 const pages=P.map(([t,tag,v,bl])=>({page:{'block/title':t,'block/uuid':U(uuid(t)),'build/keep-uuid?':true,'build/tags':[tk(tag)],...(Object.keys(v).length&&{'build/properties':Object.fromEntries(Object.entries(v).filter(([p])=>p!=='Frequency Paid'||fid).map(([p,x])=>[pk(p).kw,p==='Frequency Paid'?[K('block/uuid'),U(fid)]:val(p,x)]))})},...(bl?{blocks:bl.map(b=>({'block/title':b}))}:{})}));
 // bullets: tasks for the project, a day's notes, plain-word mentions
 const T=(t,st,v={})=>({'block/title':t,'build/properties':{'logseq.property/status':K('logseq.property/status.'+st),...v}});
 const fp={[pk('For project').kw]:[K('block/uuid'),U(uuid('Kitchen refit'))]};
 pages.push({page:{'block/title':'House jobs','block/uuid':U(uuid('House jobs')),'build/keep-uuid?':true},blocks:[
  T('Measure the worktop','done',fp),T('Choose the tap','doing',fp),T('Order the sink','todo',fp),T('Book the electrician','todo',fp),T('Ask the landlord about the wall','todo',fp),
  {'block/title':'Dr. Ines Marlow said to rest the wrist for two weeks'},{'block/title':'Move the savings top-up to Household Account'},{'block/title':'Kitchen refit has to wait until the damp is gone'}]});
 const said=await L.page.evaluate(async t=>{try{return JSON.stringify(await window.logseq.api.import_edn(t))}catch(e){return 'ERR '+(e.message||e)}},transit({properties,classes,'pages-and-blocks':pages}));
 console.log(said,pages.length);await L.sleep(800);if(/ERR/.test(said))process.exit(1);
 const r=await L.page.evaluate(async()=>{const q=q=>window.logseq.api.datascript_query(q),a=window.logseq.api;
  const one=async t=>(await q(`[:find ?u :where [?b :block/title "${t}"] [?b :block/uuid ?u]]`))[0]?.[0];
  for(const[t,d]of[['Order the sink',Date.UTC(2026,11,15,12)],['Book the electrician',Date.UTC(2026,11,29,12)],['Choose the tap',Date.UTC(2027,0,8,12)]]){const u=await one(t);await a.upsert_block_property(u.uuid||u,'logseq.property/deadline',d)}
  return {dupBills:await q('[:find ?i ?t :where [?t :block/title "Bills"] [?t :db/ident ?i]]'),n:await q('[:find (count ?b) :where [?b :block/tags ?t] [?t :block/title "Purchase"]]')}});
 console.log(JSON.stringify(r));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
