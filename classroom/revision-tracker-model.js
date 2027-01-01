import {PREFIX,PATHS,parseFollowupId,followupTitle} from './followup-core.js?v=20261229-revision1';
import {STAGES} from './exit-ticket-core.js?v=20261228-exit1';
import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
import {loadHeatmap,scoreOutOfThree} from './exit-ticket-heatmap-model.js?v=20261228-heat1';

// Read-only teacher report. Always restrict data to the selected class and its
// actual recipients; do not infer completion from a ticket score or vice versa.
const t=s=>typeof s==='string'&&s?Date.parse(s):NaN;
const valid=s=>Number.isFinite(t(s));
const pair=(a,b)=>JSON.stringify([a,b]);
const key=(student,lesson,stage)=>JSON.stringify([student,lesson,stage]);
const check=r=>{if(r.error)throw r.error;if(!Array.isArray(r.data))throw Error('Incomplete tracker data.');return r.data;};
async function pages(query){let rows=[];for(let i=0;;i+=500){const data=check(await query().range(i,i+499));rows.push(...data);if(data.length<500)return rows;}}
function chunks(a,n){const out=[];for(let i=0;i<a.length;i+=n)out.push(a.slice(i,i+n));return out;}

export function validRevision(a,year){
 const task=parseFollowupId(a?.lesson_id);
 return task&&task.lesson.year===year&&a.audience==='selected_students'&&a.title===followupTitle(task.lesson,task.stage)?task:null;
}

export async function loadRevisionTracker(db,classroom,{heatmapLoader=loadHeatmap}={}){
 const year=advancedYear(classroom);if(!year)throw Error('This tracker is available for NSW Advanced classes.');
 const [students,allAssignments]=await Promise.all([
  pages(()=>db.from('students').select('id,username,class_id').eq('class_id',classroom.id).order('id')),
  pages(()=>db.from('assignments').select('id,class_id,title,lesson_id,audience,created_at,due_date').eq('class_id',classroom.id).like('lesson_id',PREFIX+'%').order('id'))
 ]);
 const members=students.filter(s=>s.class_id===classroom.id);
 const assignments=allAssignments.filter(a=>a.class_id===classroom.id&&validRevision(a,year));
 const invalid=allAssignments.length-assignments.length;
 const ids=assignments.map(a=>a.id),recipients=[];
 for(const batch of chunks(ids,50)){
  recipients.push(...await pages(()=>db.from('assignment_recipients').select('assignment_id,student_id,created_at').in('assignment_id',batch).order('assignment_id').order('student_id')));
 }
 const memberSet=new Set(members.map(s=>s.id)),byAssignment=new Map(assignments.map(a=>[a.id,a]));
 const ownRecipients=recipients.filter(r=>memberSet.has(r.student_id)&&byAssignment.has(r.assignment_id));
 // Query only relevant lesson identifiers and their actual recipients. RLS
 // additionally limits progress to the authenticated teacher's own classes.
 const studentsByActivity=new Map();
 for(const r of ownRecipients){const a=byAssignment.get(r.assignment_id);if(!studentsByActivity.has(a.lesson_id))studentsByActivity.set(a.lesson_id,new Set());studentsByActivity.get(a.lesson_id).add(r.student_id);}
 const records=[];
 for(const activityBatch of chunks([...studentsByActivity.keys()],35)){
  const relevantStudents=[...new Set(activityBatch.flatMap(id=>[...studentsByActivity.get(id)]))];
  for(const studentBatch of chunks(relevantStudents,50)){
   records.push(...await pages(()=>db.from('progress').select('id,student_id,lesson_id,completed,updated_at,topic_id').in('lesson_id',activityBatch).in('student_id',studentBatch).eq('topic_id','vm-followup-v1').order('id')));
  }
 }
 const topics=[...new Set(ownRecipients.map(r=>validRevision(byAssignment.get(r.assignment_id),year).lesson.topic))];
 const heatmaps=new Map(),failedTopics=new Set();
 // Avoid a burst of parallel requests when a class has a long revision history.
 for(const topic of topics){try{heatmaps.set(topic,await heatmapLoader(db,classroom,topic));}catch{failedTopics.add(topic);}}
 return buildRevisionTracker({year,classId:classroom.id,students:members,assignments,recipients:ownRecipients,progress:records,heatmaps,failedTopics,invalid});
}

function sortedAttempts(data,student,lesson,stage){
 const slot=data?.slots?.get(pair(lesson,stage));
 if(!slot)return {state:'unassigned',attempts:[]};
 if(slot.invalid||!slot.task)return {state:'unavailable',attempts:[]};
 const all=data.byPair?.get(pair(student,slot.task.id))||[];
 const completed=all.filter(a=>a.student_id===student&&a.assessment_id===slot.task.id&&valid(a.completed_at)).sort((a,b)=>t(a.completed_at)-t(b.completed_at)||Number(a.attempt_number)-Number(b.attempt_number)||String(a.id).localeCompare(String(b.id)));
 // A malformed completed timestamp can place a result on the wrong side of
 // the intervention; refuse that comparison rather than guessing.
 if(all.some(a=>a.completed_at&&!valid(a.completed_at)))return {state:'unavailable',attempts:[]};
 return {state:'ready',attempts:completed};
}
const result=a=>a?{score:scoreOutOfThree(a.score),date:a.completed_at,attempt:a.attempt_number,id:a.id}:null;

export function buildRevisionTracker({year,classId,students=[],assignments=[],recipients=[],progress=[],heatmaps=new Map(),failedTopics=new Set(),invalid=0},now=Date.now()){
 const members=new Map(students.filter(s=>s.class_id===classId).map(s=>[s.id,s]));
 const tasks=new Map();
 for(const a of assignments){const parsed=validRevision(a,year);if(parsed&&a.class_id===classId)tasks.set(a.id,{a,parsed});}
 const pmap=new Map(),conflicts=new Set();
 for(const p of progress){if(!members.has(p.student_id)||p.topic_id!=='vm-followup-v1'||!parseFollowupId(p.lesson_id))continue;const k=pair(p.student_id,p.lesson_id);if(pmap.has(k))conflicts.add(k);pmap.set(k,p);}
 const rows=[],seen=new Set();
 for(const r of recipients){
  const task=tasks.get(r.assignment_id),student=members.get(r.student_id);if(!task||!student)continue;
  const {a,parsed}=task,pk=pair(student.id,a.lesson_id);
  if(seen.has(pk)){conflicts.add(pk);continue;}seen.add(pk);
  const assignedAt=valid(r.created_at)&&valid(a.created_at)?new Date(Math.max(t(r.created_at),t(a.created_at))).toISOString():null;
  rows.push({student,assignment:a,task:parsed,pk,assignedAt,progress:pmap.get(pk)});
 }
 const windows=new Map();
 for(const row of rows){const k=key(row.student.id,row.task.lesson.id,row.task.source);if(!windows.has(k))windows.set(k,[]);windows.get(k).push(row);}
 for(const group of windows.values()){
  group.sort((a,b)=>(t(a.assignedAt)||0)-(t(b.assignedAt)||0)||String(a.assignment.id).localeCompare(String(b.assignment.id)));
  const ambiguousDates=group.some(g=>!valid(g.assignedAt));
  for(let i=0;i<group.length;i++){
   const row=group[i],start=t(row.assignedAt),end=i+1<group.length?t(group[i+1].assignedAt):Infinity;
   const due=t(row.assignment.due_date),p=row.progress,complete=p?.completed===true,doneAt=complete?t(p.updated_at):NaN;
   row.sourceLabel=STAGES.find(s=>s.id===row.task.source)?.label;
   row.pathLabel=PATHS.find(p=>p.id===row.task.path)?.label;
   row.completion=conflicts.has(row.pk)?'unavailable':complete?(Number.isFinite(doneAt)&&Number.isFinite(start)&&doneAt>=start?'complete':'unavailable'):(Number.isFinite(due)&&now>due?'overdue':'pending');
   row.completedAt=row.completion==='complete'?p.updated_at:null;
   row.late=row.completion==='complete'&&Number.isFinite(due)&&doneAt>due;
   row.before=null;row.after=null;row.extension=null;row.change=null;row.evidence='unavailable';
   if(conflicts.has(row.pk)||!Number.isFinite(start)||Number.isNaN(end)||end<=start||(i>0&&t(group[i-1].assignedAt)===start)||ambiguousDates||failedTopics.has(row.task.lesson.topic))continue;
   const heat=heatmaps.get(row.task.lesson.topic);
   // Stretch assignments can lead to a harder graded ticket. Show that as
   // separate evidence, never subtract its score from the original stage.
   if(row.task.path==='extend'&&row.task.stage.id!==row.task.source&&row.completion==='complete'&&doneAt<end){
    const ext=sortedAttempts(heat,row.student.id,row.task.lesson.id,row.task.stage.id);
    if(ext.state==='ready'){
     const candidate=result(ext.attempts.filter(a=>t(a.completed_at)>doneAt&&t(a.completed_at)<end).at(-1));
     if(candidate?.score!=null)row.extension={...candidate,label:row.task.stage.label};
    }
   }
   const info=sortedAttempts(heat,row.student.id,row.task.lesson.id,row.task.source);
   if(info.state==='unavailable')continue;
   if(info.state==='unassigned'){row.evidence='no-ticket';continue;}
   row.before=result(info.attempts.filter(a=>t(a.completed_at)<start).at(-1));
   if(row.completion==='unavailable')continue;
   if(row.completion!=='complete'){row.evidence='awaiting-practice';continue;}
   if(doneAt>=end){row.evidence='next-round';continue;}
   row.after=result(info.attempts.filter(a=>t(a.completed_at)>doneAt&&t(a.completed_at)<end).at(-1));
   if(!row.after){row.evidence=Number.isFinite(end)?'next-round':'awaiting-ticket';continue;}
   if(row.after.score===null){row.evidence='unavailable';continue;}
   if(row.before?.score===null){row.evidence='unavailable';continue;}
   if(!row.before){row.evidence='no-baseline';continue;}
   row.change=row.after.score-row.before.score;
   row.evidence=row.change>0?'improved':row.change===0?'unchanged':'lower';
  }
 }
 rows.sort((a,b)=>(t(b.assignedAt)||0)-(t(a.assignedAt)||0)||String(a.task.lesson.title).localeCompare(String(b.task.lesson.title))||String(a.student.username).localeCompare(String(b.student.username),undefined,{numeric:true})||String(a.assignment.id).localeCompare(String(b.assignment.id)));
 return {rows,failedTopics:[...failedTopics],invalid};
}
export function filterRevisionRows(rows,{topic='all',student='',completion='all',evidence='all'}={}){
 const q=student.trim().toLocaleLowerCase();
 return rows.filter(r=>(topic==='all'||r.task.lesson.topic===topic)&&(!q||String(r.student.username).toLocaleLowerCase().includes(q))&&(completion==='all'||r.completion===completion)&&(evidence==='all'||(evidence==='needs-support'?r.after?.score!=null&&r.after.score<=1:evidence==='extension-completed'?!!r.extension:r.evidence===evidence)));
}
export function revisionSummary(rows){
 const compared=rows.filter(r=>r.change!==null);
 return {assigned:rows.length,students:new Set(rows.map(r=>r.student.id)).size,completed:rows.filter(r=>r.completion==='complete').length,overdue:rows.filter(r=>r.completion==='overdue').length,compared:compared.length,improved:compared.filter(r=>r.change>0).length,needsSupport:rows.filter(r=>r.after?.score!=null&&r.after.score<=1).length,awaitingTicket:rows.filter(r=>r.evidence==='awaiting-ticket').length};
}
