import {canonicalLessonId} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {assessmentInterventionEvidence,planInterventions} from './intervention-model.js?v=20261229-intervention1';
import {timestamp} from './assessment-status.js?v=20261228-advanced-final1';
const validId=x=>typeof x==='string'&&x.length>0;
const scoped=(x,cls)=>x&&(x.class_id==null||x.class_id===cls.id);
function unique(items,key){
 const counts=new Map();for(const row of items)counts.set(key(row),(counts.get(key(row))||0)+1);
 return items.filter(row=>counts.get(key(row))===1);
}
const byName=(a,b)=>a.username.localeCompare(b.username,undefined,{numeric:true})||a.id.localeCompare(b.id);
const deadline=(a,now,until)=>{const t=timestamp(a.due_date);return t===null?'undated':t<now?'overdue':t<=until?'upcoming':'later';};
function nextWeek(now){const d=new Date(now);d.setDate(d.getDate()+7);return d.getTime();}
export function overviewSummary(classroom,snapshot,checklist,now=Date.now()){
 if(!classroom?.id||!Number.isFinite(now))throw Error('No classroom selected.');
 const lessonAvailable=!!snapshot&&snapshot.classId===classroom.id&&Array.isArray(snapshot.roster)&&Array.isArray(snapshot.assignments)&&snapshot.recipients instanceof Map;
 const assessmentAvailable=!!checklist&&Array.isArray(checklist.tasks)&&Array.isArray(checklist.rows);
 const until=nextWeek(now),tasks=[],people=new Map();
 let invalid=0;
 const use=(s)=>{if(!people.has(s.id))people.set(s.id,{id:s.id,username:s.username,lessons:[],assessments:[]});return people.get(s.id);};
 if(lessonAvailable){
  const roster=unique(snapshot.roster.filter(x=>scoped(x,classroom)&&validId(x.id)&&typeof x.username==='string'&&x.completed instanceof Set),s=>s.id);
  const lessons=unique(snapshot.assignments.filter(a=>scoped(a,classroom)&&validId(a.id)&&typeof a.title==='string'&&typeof a.lesson_id==='string'&&['whole_class','selected_students'].includes(a.audience)),a=>a.id);
  invalid+=snapshot.roster.length-roster.length+snapshot.assignments.length-lessons.length;
  for(const a of lessons){
   // Use the existing completion definition and explicit audience. A selected
   // task with no available recipients is never treated as assigned to everyone.
   const applies=roster.filter(s=>a.audience==='whole_class'||snapshot.recipients.get(a.id)?.has(s.id));
   const state=deadline(a,now,until),pending=applies.filter(s=>!s.completed.has(canonicalLessonId(a.lesson_id)));
   tasks.push({id:a.id,title:a.title,kind:'lesson',due:a.due_date,state,total:applies.length,pending:pending.length,completed:applies.length-pending.length});
   if(state==='overdue')for(const s of pending)use(s).lessons.push(a.title);
  }
 }
 if(assessmentAvailable){
  const rows=unique(checklist.rows.filter(s=>scoped(s,classroom)&&validId(s.id)&&typeof s.username==='string'&&Array.isArray(s.statuses)&&s.statuses.length===checklist.tasks.length),s=>s.id);
  const assessments=unique(checklist.tasks.map((a,i)=>({...a,index:i})).filter(a=>scoped(a,classroom)&&a.is_published!==false&&validId(a.id)&&typeof a.title==='string'),a=>a.id);
  invalid+=checklist.rows.length-rows.length+checklist.tasks.length-assessments.length;
  for(const a of assessments){
   const state=deadline(a,now,until),pending=[],complete=[];
   for(const s of rows){
    const result=s.statuses[a.index];
    if(!result||typeof result.count!=='number'||!Number.isFinite(result.count)||result.count<0){invalid++;continue;}
    if(result.count>0)complete.push(s);else pending.push(s);
   }
   tasks.push({id:a.id,title:a.title,kind:'assessment',due:a.due_date,state,total:pending.length+complete.length,pending:pending.length,completed:complete.length,createdAt:a.created_at});
   if(state==='overdue')for(const s of pending)use(s).assessments.push(a.title);
  }
 }
 const byDue=(a,b)=>(timestamp(a.due)??Infinity)-(timestamp(b.due)??Infinity)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);
 const pending=tasks.filter(a=>a.pending>0);
 return {lessonAvailable,assessmentAvailable,invalid,tasks,overdue:pending.filter(a=>a.state==='overdue').sort(byDue),upcoming:pending.filter(a=>a.state==='upcoming').sort(byDue),
  laterCount:pending.filter(a=>a.state==='later'||a.state==='undated').length,
  people:[...people.values()].sort((a,b)=>(b.lessons.length+b.assessments.length)-(a.lessons.length+a.assessments.length)||byName(a,b)),
  evidenceChoices:tasks.filter(a=>a.kind==='assessment'&&a.completed>0).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))||a.title.localeCompare(b.title))};
}
export function classSkillSignals(context){
 // Reuse the conservative response checks in Intervention Groups. Do not use
 // student-reported practice scores, or convert missing responses to zero.
 const e=assessmentInterventionEvidence(context),plan=planInterventions(e,{threshold:70,minAnswers:2,maxSize:5});
 const completed=e.rows.filter(r=>r.status==='completed').length,summary=[];
 for(const focus of e.focus){
  const records=e.rows.filter(r=>r.status==='completed').map(r=>r.evidence.get(focus.id)).filter(t=>t&&t.answered>=2&&t.total&&t.answered/t.total>=.5);
  const weak=records.filter(t=>100*t.correct/t.answered<70);
  // At least two students with a confirmed gap on this skill before reporting
  // a class-wide signal; individual support stays in the detailed analysis.
  if(weak.length<2)continue;
  summary.push({label:focus.title,checked:records.length,needsReview:weak.length,
   correct:records.reduce((n,t)=>n+t.correct,0),answered:records.reduce((n,t)=>n+t.answered,0)});
 }
 summary.sort((a,b)=>b.needsReview-a.needsReview||b.needsReview/b.checked-a.needsReview/a.checked||a.label.localeCompare(b.label));
 return {completed,total:e.rows.length,summary,limited:[...plan.details.values()].filter(d=>d.suggested==='check').length,none:e.rows.filter(r=>r.status==='none').length,warnings:e.warnings};
}
async function pages(query){
 const rows=[];
 for(let start=0;;start+=500){
  const {data,error}=await query().order('id').range(start,start+499);
  if(error)throw error;if(!Array.isArray(data))throw Error('Incomplete assessment records.');
  rows.push(...data);if(data.length<500)return rows;
 }
}
export async function loadClassSkillSignals(db,classroom,id,students){
 const matches=await pages(()=>db.from('assigned_assessments').select('id,title,topic_id,class_id,is_published').eq('class_id',classroom.id).eq('id',id).eq('is_published',true));
 if(matches.length!==1||matches[0].class_id!==classroom.id||matches[0].is_published!==true)throw Error('Selected published assessment not found.');
 const [questions,attempts,responses]=await Promise.all([
  pages(()=>db.from('assessment_questions').select('id,question_number,question_data,correct_answer,worked_solution,skill').eq('assessment_id',id)),
  pages(()=>db.from('assessment_attempts').select('id,student_id,attempt_number,completed_at,score').eq('assessment_id',id)),
  pages(()=>db.from('assessment_responses').select('id,attempt_id,question_id,selected_answer,is_correct').eq('assessment_id',id))
 ]);
 return classSkillSignals({classroom,assessment:matches[0],questions,attempts,responses,students,mode:'first'});
}
