// Co-teachers use explicit, pilot-gated SQL RPCs. Never fall back to unrestricted reads
// or to owner-only RPCs when shared access is missing.
const allowedTables=new Set(['classes','students','assignments','assignment_recipients','progress','assessment_results','assigned_assessments','assessment_questions','assessment_attempts','assessment_responses']);
const allowedRPCs=new Set(['create_assessment','add_assessment_question','publish_assessment','create_targeted_assignment','daily_bloom_class_completion']);
const denied=(message='Shared classroom access unavailable.')=>({data:null,error:{message,code:'42501'}});
export async function sharedClassrooms(db,classId=null){
 const r=await db.rpc('viorosa_co_workspace',{p_class_id:classId});
 if(r.error||!Array.isArray(r.data))return {rows:[],error:r.error||Error('Shared workspace unavailable')};
 return {rows:r.data,error:null};
}
export async function classroomContext(db,userId,classId){
 const own=await db.from('classes').select('id,class_name,class_code,country,curriculum,grade,is_active').eq('id',classId).eq('teacher_id',userId).maybeSingle();
 if(own.error)throw own.error;
 if(own.data)return {classroom:own.data,owner:true,client:db};
 const shared=await sharedClassrooms(db,classId);
 if(shared.error||shared.rows.length!==1||shared.rows[0].id!==classId)throw Error('Classroom unavailable.');
 return {classroom:shared.rows[0],owner:false,client:coTeacherClient(db,classId)};
}
export function coTeacherClient(raw,classId){
 const call=(name,args)=>raw.rpc('viorosa_co_'+name,args);
 const rpc=(name,args={})=>{
  if(!allowedRPCs.has(name)||('p_class_id'in args&&args.p_class_id!==classId))return Promise.resolve(denied());
  return call(name,args);
 };
 class Query{
  constructor(table){this.table=table;this.filters=[];this.orders=[];this.start=0;this.count=1000;this.kind='select';this.cardinality='many';this.columns=[];}
  select(columns){this.columns=String(columns).split(',').map(s=>s.trim());return this;}
  eq(key,value){this.filters.push({key,op:'eq',value});return this;}
  in(key,value){this.filters.push({key,op:'in',value});return this;}
  like(key,value){this.filters.push({key,op:'like',value});return this;}
  order(key,opts={}){this.orders.push({key,asc:opts.ascending!==false});return this;}
  range(start,end){this.start=start;this.count=end-start+1;return this;}
  limit(count){this.count=count;return this;}
  single(){this.cardinality='single';return this;}
  maybeSingle(){this.cardinality='maybe';return this;}
  insert(rows){this.kind='insert';this.rows=Array.isArray(rows)?rows:[rows];return this;}
  delete(){this.kind='delete';return this;}
  update(){this.kind='denied';return this;}
  async run(){
   if(!allowedTables.has(this.table))return denied('Table not available to co-teachers.');
   if(this.kind==='insert'){
    if(this.table!=='assignments'||this.rows.some(r=>r.class_id!==classId))return denied();
    return call('assign',{p_class_id:classId,p_rows:this.rows});
   }
   if(this.kind==='delete'){
    const id=this.filters.find(f=>f.key==='id'&&f.op==='eq')?.value;
    if(this.table!=='assignments'||!id||this.filters.length!==2||!this.filters.some(f=>f.key==='class_id'&&f.op==='eq'&&f.value===classId))return denied();
    return call('remove_assignment',{p_class_id:classId,p_assignment_id:id});
   }
   if(this.kind!=='select')return denied();
   const r=await call('read',{p_class_id:classId,p_table:this.table,p_filters:this.filters,p_orders:this.orders,p_offset:this.start,p_limit:this.count});
   if(r.error)return r;
   if(!Array.isArray(r.data))return denied('Invalid shared classroom response.');
   // Keep existing Supabase return shape, including its embedded assignment relation.
   const rows=r.data.map(row=>Object.fromEntries(this.columns.map(key=>{
    const name=key==='assignments!inner(class_id)'?'assignments':key;
    return [name,row[name]];
   })));
   if(this.cardinality==='single'||this.cardinality==='maybe'){
    if(rows.length===1)return {data:rows[0],error:null};
    if(!rows.length&&this.cardinality==='maybe')return {data:null,error:null};
    return denied('Expected one classroom record.');
   }
   return {data:rows,error:null};
  }
  then(resolve,reject){return this.run().then(resolve,reject);}
 }
 return {from:table=>new Query(table),rpc};
}
export async function renderHandover(raw,root,classroom,owner){
 const api=async (action,payload)=>{const r=await raw.rpc('viorosa_collab_action',{p_action:action,p_payload:{class_id:classroom.id,...payload}});if(r.error)throw r.error;return r.data;};
 const make=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;};
 const status=root.querySelector('[data-handover-status]'),list=root.querySelector('[data-handover-list]'),form=root.querySelector('form'),input=form.querySelector('textarea'),manage=root.querySelector('[data-manage-co]');
 const refresh=async()=>{
  status.textContent='Loading…';
  try{
   const d=await api('class_detail',{});
   root.hidden=false;form.hidden=!classroom.is_active;
   manage.hidden=!owner;manage.href='linked-classrooms.html?class='+encodeURIComponent(classroom.id);
   root.querySelector('[data-handover-team]').textContent=d.teachers.filter(t=>t.approved).map(t=>t.name).join(' · ');
   list.replaceChildren();
   for(const note of d.notes){
    const card=make('div','');card.className='assignment-row';card.append(make('strong',note.author),make('p',new Date(note.created_at).toLocaleString('en-AU')),make('p',note.body));
    if(note.can_delete){const del=make('button','Delete note');del.type='button';del.onclick=async()=>{if(!confirm('Delete this handover note?'))return;del.disabled=true;try{await api('delete_note',{note_id:note.id});await refresh();}catch{status.textContent='Unable to delete note.';del.disabled=false;}};card.append(del);}
    list.append(card);
   }
   if(!d.notes.length)list.append(make('p','No handover notes yet.'));
   status.textContent='';
  }catch{list.replaceChildren();status.textContent='Shared classroom access unavailable.';}
 };
 form.onsubmit=async e=>{e.preventDefault();if(!input.value.trim())return;const b=form.querySelector('button');b.disabled=true;try{await api('add_note',{body:input.value.trim()});input.value='';await refresh();}catch{status.textContent='Could not save note.';}finally{b.disabled=false;}};
 root.ontoggle=()=>{if(root.open)void refresh();};
 // Visibility for owner class depends on pilot status; no names fetched until opened.
 root.hidden=false;
}
