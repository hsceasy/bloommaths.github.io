import {assessmentStatus,dueLabel} from './assessment-status.js?v=20261228-advanced-final1';
const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
async function allPages(query){
 const rows=[];for(let offset=0;;offset+=500){const {data,error}=await query().order('id').range(offset,offset+499);if(error)throw error;if(!Array.isArray(data))throw Error('Missing rows');rows.push(...data);if(data.length<500)return rows;}
}
export function checklistModel(students,assessments,attempts,now=Date.now()){
 const pairs=new Map(),studentIds=new Set(students.map(s=>s.id)),assessmentIds=new Set(assessments.map(a=>a.id));
 for(const row of attempts){
  if(!studentIds.has(row.student_id)||!assessmentIds.has(row.assessment_id))continue;
  const key=row.student_id+'|'+row.assessment_id;if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(row);
 }
 const tasks=assessments.map(a=>({...a,done:0,late:0}));
 const rows=[...students].sort((a,b)=>a.username.localeCompare(b.username,undefined,{numeric:true})).map(s=>{
  const statuses=tasks.map(a=>{const v=assessmentStatus(a.due_date,pairs.get(s.id+'|'+a.id)||[],now);if(v.count)a.done++;if(v.kind==='late')a.late++;return v;});
  return {...s,statuses,done:statuses.filter(v=>v.count>0).length};
 });
 return {tasks,rows};
}
export async function getChecklist(db,classroom){
 // Query only the current class's published work. Existing teacher RLS still applies.
 const [students,tasks]=await Promise.all([
  allPages(()=>db.from('students').select('id,username').eq('class_id',classroom.id)),
  allPages(()=>db.from('assigned_assessments').select('id,title,due_date,created_at').eq('class_id',classroom.id).eq('is_published',true))
 ]);
 tasks.sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||a.id.localeCompare(b.id));
 const attempts=[];
 for(let i=0;i<tasks.length;i+=35){
  const ids=tasks.slice(i,i+35).map(a=>a.id);
  attempts.push(...await allPages(()=>db.from('assessment_attempts').select('id,assessment_id,student_id,attempt_number,completed_at').in('assessment_id',ids)));
 }
 return checklistModel(students,tasks,attempts);
}
export function renderChecklist(out,model){
 out.replaceChildren();
 const {tasks,rows}=model;
 if(!tasks.length){out.append(el('p','No published assessments yet. Publish an assessment to add it to the checklist.'));return;}
 if(!rows.length){out.append(el('p','No students have joined yet.'));return;}
 const wrap=el('div');wrap.className='assessment-checklist-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Assessment completion table — scroll horizontally for more assessments');
 const table=el('table');table.className='assessment-checklist-table';
 const caption=el('caption','Completed assessments by student');caption.className='checklist-sr-only';table.append(caption);
 const heads=el('thead'),hr=el('tr'),student=el('th','Student');student.scope='col';hr.append(student);
 for(const t of tasks){
  const th=el('th');th.scope='col';th.append(el('strong',t.title),el('small',dueLabel(t.due_date)),el('small',t.done+' / '+rows.length+' complete'+(t.late?' · '+t.late+' late':'')));hr.append(th);
 }
 const total=el('th','Total');total.scope='col';hr.append(total);heads.append(hr);table.append(heads);
 const body=el('tbody');
 for(const row of rows){
  const tr=el('tr'),name=el('th',row.username);name.scope='row';tr.append(name);
  for(const v of row.statuses){
   const td=el('td');td.className='checklist-cell checklist-'+v.kind;
   const icon=el('span',v.count?'✓':v.inProgress?'◷':'–');icon.className='checklist-symbol';icon.setAttribute('aria-hidden','true');
   const title=el('span',v.label);title.className='checklist-label';td.append(icon,title);
   if(v.completedAt){const date=new Date(v.completedAt);td.title='First completion: '+date.toLocaleString('en-GB')+(v.count>1?' · '+v.count+' completed attempts':'');td.append(el('small',date.toLocaleDateString('en-GB',{day:'numeric',month:'short'})));}
   tr.append(td);
  }
  tr.append(el('td',row.done+'/'+tasks.length));body.append(tr);
 }
 table.append(body);wrap.append(table);
 out.append(wrap);
}
export function initAssessmentChecklist(db,classroom){
 const out=document.getElementById('assessment-checklist-output'),refresh=document.getElementById('assessment-checklist-refresh');
 if(!out||!refresh)return;
 let seq=0;
 async function load(){
  const token=++seq;refresh.disabled=true;out.textContent='Loading assessment completion…';
  try{const model=await getChecklist(db,classroom);if(token===seq)renderChecklist(out,model);}
  catch(e){if(token===seq){out.textContent='Could not load assessment completion. Refresh to try again. No completion status has been confirmed.';console.error('Assessment checklist',e);}}
  finally{if(token===seq)refresh.disabled=false;}
 }
 refresh.onclick=load;
 const nav=document.querySelector('a[href="#assessment-checklist"]');
 // Refresh when the panel is selected or a browser back/forward navigation returns to it.
 if(nav)nav.onclick=load;
 const navHandler=()=>{if(location.hash==='#assessment-checklist')load();};
 if(window.vmAssessmentChecklistNav)window.removeEventListener('hashchange',window.vmAssessmentChecklistNav);
 window.vmAssessmentChecklistNav=navHandler;window.addEventListener('hashchange',navHandler);
 if(location.hash==='#assessment-checklist')load();
}
