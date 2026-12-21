// A field is identified by the graph property, a value by its stored identity.
// Build buckets once per redraw, before pagination. Never intersect display names.
(function () {
const G = window.PluginDoor;
function index(rows, facts, plain) {
  const fields = new Map(), activity = new Map();
  function add(key, title, type, row, value, label) {
    if (!fields.has(key)) fields.set(key, { key, title, type, buckets: new Map(), cells: new Map() });
    const f = fields.get(key);
    if (!f.buckets.has(value)) f.buckets.set(value, { value, label, ids: new Set() });
    const bucket = f.buckets.get(value);
    if (bucket.ids.has(row.uuid)) return;
    bucket.ids.add(row.uuid);
    if (!f.cells.has(row.uuid)) f.cells.set(row.uuid, []);
    f.cells.get(row.uuid).push(bucket);
  }
  const byId = new Map();
  for (const r of rows) {
    byId.set(r.id,r);
    for (const u of r.under || []) if (u.uuid) add('@via','Via','group',r,u.uuid,plain(u.words));
    for (const t of r.tags || []) add('@tag','Tag','tag',r,t.id,t.title);
    for (const [key, values] of facts?.held?.get(r.id)?.held || []) {
      const f = facts.fields.get(key);
      if (!f) continue;
      for (const {value,name} of values) {
        const label = name == null ? String(value) : plain(name);
        if (label.trim()) add(key,f.title,f.type,r,value,label);
      }
    }
    if (r.written) add('@journal','Journal','date',r,r.written,String(r.written));
  }
  for (const [id,key,target] of facts?.edges || []) {
    const r = byId.get(target), source = facts.sources.get(id);
    if (!r || !source) continue;
    const title = facts.fields.get(key).title;
    add('@in/'+key,'Incoming · '+title,'incoming',r,source.uuid,plain(source.words));
    const day = source.day || source.written;
    if (!day) continue;
    if (!activity.has(id)) activity.set(id,{source,day,links:new Map()});
    activity.get(id).links.set(JSON.stringify([key,target]),{title,r});
  }
  // Suppress a property only if its entire incidence matrix is the route itself.
  const via = fields.get('@via');
  if (via) for (const [key,f] of fields) {
    if (f.type !== 'node' || f.cells.size !== via.cells.size) continue;
    if (rows.every(r=>{
      const ids = new Set((r.under || []).map(u=>u.member));
      const cell = f.cells.get(r.uuid) || [];
      return ids.size === cell.length && cell.every(b=>ids.has(b.value));
    })) fields.delete(key);
  }
  const all = [...fields.values()];
  const dates = all.filter(f=>['date','datetime'].includes(f.type));
  const shared = f=>[...f.buckets.values()].some(b=>b.ids.size>1);
  const connections = all.filter(f=>['node','incoming'].includes(f.type) && shared(f));
  const categories = all.filter(f=>!dates.includes(f) && f.buckets.size>1 && (shared(f)||['tag','group','checkbox'].includes(f.type))).sort((a,b)=>Number(a===via)-Number(b===via));
  const missing = all.filter(f=>f.cells.size<rows.length && !['incoming','group'].includes(f.type));
  const overlap = rows.filter(r=>via?.cells.get(r.uuid)?.length>1);
  const views = ['Groups', ...(overlap.length ? ['Overlap']:[]), ...(rows.length>1 && all.length ? ['Compare']:[]),
    ...(connections.length ? ['Connections']:[]), ...(categories.length ? ['Distribution']:[]),
    ...(dates.length ? ['Timeline']:[]), ...(activity.size ? ['Activity']:[]), ...(missing.length ? ['Missing information']:[]),'Flat list'];
  return { fields,via,dates,connections,categories,missing,overlap,activity,views };
}
function matches(r, x, filters) {
  return filters.every(({key,value})=>{
    const f = x.fields.get(key);
    if (key==='@overlap') return x.via?.cells.get(r.uuid)?.length>1;
    return value===null ? f && !f.cells.has(r.uuid) : f?.buckets.get(value)?.ids.has(r.uuid);
  });
}
function build(state, route, made, facts, plain, today) {
  const store = state.view.exploring;
  if (!store.has(route)) store.set(route,{mode:'Flat list',filters:[],axes:new Map()});   // what is one step further opens as a flat list, each node with the node it came through (the owner, 21 December 2026)
  const s = store.get(route), rows = made.rows, x = index(rows,facts,plain);
  const mode = x.views.includes(s.mode) ? s.mode : 'Flat list';
  s.views = x.views;   // for the list's ⋯ menu: the ways to look at it
  const selected = rows.filter(r=>matches(r,x,s.filters));
  const keep = new Set(selected.map(r=>r.uuid));
  const actions = [], esc = G.esc, day = d=>G.days.short(d,today);
  const button = (label, fn, cls='') => '<button type="button" class="'+cls+'" data-action="'+(actions.push(fn)-1)+'">'+esc(String(label))+'</button>';
  const update = fn=>()=>{fn();state.redraw();};
  const choose = (values, current, set)=>button(current.title+' ▾',el=>G.menu(el,values.map(v=>({
    word:v.title,on:v===current,take:update(()=>set(v))
  }))), 'lk-axis');
  const filter = (f,b)=>update(()=>{
    const value=b?.value ?? null;
    if (!s.filters.some(t=>t.key===f.key && t.value===value))
      s.filters.push({key:f.key,value,label:f.title+' · '+(b && x.dates.includes(f) ? day(b.value) : b?.label ?? 'Missing')});
  });
  const open = (r,label=r.plain || plain(r.words))=>'<span data-lk-result="'+esc(r.uuid)+'">'+
    button(label||'Untitled',(_,e)=>G.touch.open(r.uuid,e.shiftKey),'lk-result')+'</span>';
  const options=x.views.map(title=>({title}));
  let html='<div class="lk-scope">'+selected.length+(s.filters.length?' of '+rows.length:'')+' results';
  if (x.overlap.length && !s.filters.length) {
    const two=x.via.buckets.size===2;
    html+=button(x.overlap.length+(two?' in both groups':' in multiple groups'),()=>{
      if (two) for (const b of x.via.buckets.values()) s.filters.push({key:x.via.key,value:b.value,label:b.label});
      else s.filters.push({key:'@overlap',label:'Multiple groups'});
      state.redraw();
    });
  }
  html+=choose(options,options.find(o=>o.title===mode),o=>s.mode=o.title)+'</div>';
  if (facts?.unavailable) html+='<small>Additional properties unavailable</small>';
  if (s.filters.length) html+='<div class="lk-scope">'+s.filters.map((t,i)=>button(t.label+' ×',update(()=>s.filters.splice(i,1)),'lk-chip')).join('')+'</div>';
  const axis = choices=>{
    const f=choices.find(c=>c.key===s.axes.get(mode)) || choices[0];
    html+=choose(choices,f,c=>s.axes.set(mode,c.key));
    return f;
  };
  const visible=b=>[...b.ids].filter(id=>keep.has(id));
  const names=new Map(selected.map(r=>[r.uuid,r]));
  const lines=ids=>ids.map(id=>'<div>'+open(names.get(id))+'</div>').join('');
  const section=(title,body)=>'<div class="lk-segment">'+title+body+'</div>';
  if (!selected.length) html+='<small>No matches. Remove a constraint to widen the results.</small>';
  else if (mode==='Overlap') {
    for (const b of x.via.buckets.values()) html+=button(b.label+' · '+visible(b).length,filter(x.via,b),'lk-chip');
    const sets=new Map();
    for(const r of selected){
      const key=x.via.cells.get(r.uuid).map(b=>b.value).sort().join(',');
      if(!sets.has(key)) sets.set(key,[]);
      sets.get(key).push(r.uuid);
    }
    for(const ids of sets.values()) html+=section(esc(x.via.cells.get(ids[0]).map(b=>b.label).join(' + ')),lines(ids));
  } else if (mode==='Compare') {
    const cols=[...x.fields.values()].filter(f=>f!==x.via && f.type!=='incoming');
    const groups=[...x.via?.buckets.values() || []];
    html+='<table><thead><tr><th>Result</th>'+groups.map(b=>'<th>'+button(b.label,filter(x.via,b))+'</th>').join('')+
      cols.map(f=>'<th>'+esc(f.title)+'</th>').join('')+'</tr></thead><tbody>';
    for(const r of selected) html+='<tr><td>'+open(r)+'</td>'+groups.map(b=>'<td>'+(b.ids.has(r.uuid)?'✓':'—')+'</td>').join('')+
      cols.map(f=>'<td>'+(f.cells.get(r.uuid)?.map(b=>button(x.dates.includes(f)?day(b.value):b.label,filter(f,b))).join(', ')||'—')+'</td>').join('')+'</tr>';
    html+='</tbody></table>';
  } else if (mode==='Missing information') {
    for(const f of x.missing){
      const ids=selected.filter(r=>!f.cells.has(r.uuid)).map(r=>r.uuid);
      if(ids.length) html+=section(button('Missing '+f.title+' · '+ids.length,filter(f)),lines(ids));
    }
  } else if (mode==='Activity') {
    for(const a of [...x.activity.values()].sort((a,b)=>b.day-a.day)){
      const links=[...a.links.values()].filter(l=>keep.has(l.r.uuid));
      if(links.length) html+=section(esc(day(a.day))+' · '+open(a.source),links.map(l=>'<div>'+esc(l.title)+' → '+open(l.r)+'</div>').join(''));
    }
  } else if (['Timeline','Connections','Distribution'].includes(mode)) {
    const timeline=mode==='Timeline', distribution=mode==='Distribution';
    const f=axis(timeline?x.dates:distribution?x.categories:x.connections);
    const buckets=[...f.buckets.values()].map(b=>({b,ids:visible(b)})).filter(item=>item.ids.length);
    buckets.sort((a,b)=>timeline?a.b.value-b.b.value:b.ids.length-a.ids.length);
    for(const {b,ids} of buckets){
      if(mode==='Connections' && ids.length<2) continue;
      const label=(timeline?day(b.value):b.label)+' · '+ids.length;
      html+=section(button(label,filter(f,b)),distribution?'<progress value="'+ids.length+'" max="'+selected.length+'"></progress>':lines(ids));
    }
    const absent=selected.filter(r=>!f.cells.has(r.uuid)).map(r=>r.uuid);
    if(absent.length && mode!=='Connections') html+=section(button('Unrecorded · '+absent.length,filter(f)),lines(absent));
  }
  if(['Activity','Missing information','Connections'].includes(mode) && !html.includes('lk-segment')) html+='<small> No matching records</small>';
  return {html,actions,selected,mode,filtered:s.filters.length>0};
}
G.perspectives={index,matches,build};
})();
