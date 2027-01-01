import {STAGES,ticketTitle,ticketsForYear} from './exit-ticket-core.js?v=20261228-exit1';
import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
const key=(lesson,stage)=>JSON.stringify([lesson,stage]);
const pair=(student,task)=>JSON.stringify([student,task]);
const time=x=>x?Date.parse(x):NaN;
const validDate=x=>Number.isFinite(time(x));
const compareAttempts=(a,b)=>Number(a.attempt_number)-Number(b.attempt_number)||time(a.completed_at)-time(b.completed_at)||String(a.id).localeCompare(String(b.id));
async function pages(query){
 const rows=[];
 for(let i=0;;i+=500){
  const {data,error}=await query().order('id').range(i,i+499);
  if(error)throw error;
  if(!Array.isArray(data))throw Error('Incomplete heatmap data');
  rows.push(...data);
  if(data.length<500)return rows;
 }
}
// Server-graded percentage; allow standard rounding of thirds.
export function scoreOutOfThree(raw){
 if(raw===null||raw===undefined||typeof raw==='boolean'||String(raw).trim()==='')return null;
 const score=Number(raw);
 if(!Number.isFinite(score)||score<0||score>100)return null;
 const n=Math.round(score*3/100);
 return Math.abs(score-n*100/3)<=1?n:null;
}
export const levelLabel=n=>n===3?'Secure on this ticket':n===2?'Developing':'Needs support';
const stateFor=n=>n===3?'secure':n===2?'developing':'support';
export function identifyTasks(lessons,tasks,questions){
 const byTitle=new Map(),byAssessment=new Map(),slots=new Map(),warnings=[];
 for(const lesson of lessons)for(const stage of STAGES)byTitle.set(ticketTitle(lesson,stage.id),{lesson,stage});
 for(const q of questions){if(!byAssessment.has(q.assessment_id))byAssessment.set(q.assessment_id,[]);byAssessment.get(q.assessment_id).push(q);}
 for(const a of tasks){
  const hit=byTitle.get(a.title);
  if(!hit||a.topic_id!==hit.lesson.topic||a.is_published!==true)continue;
  const {lesson,stage}=hit,k=key(lesson.id,stage.id),q=(byAssessment.get(a.id)||[]).slice().sort((a,b)=>a.question_number-b.question_number);
  const valid=q.length===3&&new Set(q.map(x=>x.question_key)).size===3&&q.every((x,i)=>typeof x.question_key==='string'&&x.question_key.length>0&&Number(x.question_number)===i+1&&x.question_data?.exitTicket?.version===1&&x.question_data.exitTicket.lessonId===lesson.id&&x.question_data.exitTicket.stage===stage.id);
  if(!valid||slots.has(k)){
   slots.set(k,{invalid:true});warnings.push(lesson.title+' — '+stage.label);continue;
  }
  slots.set(k,{task:a});
 }
 return {slots,warnings:[...new Set(warnings)]};
}
export async function loadHeatmap(db,classroom,topicId){
 const year=advancedYear(classroom);
 const lessons=ticketsForYear(year).filter(l=>l.topic===topicId);
 if(!year||!lessons.length)throw Error('Choose a topic in the current Advanced class.');
 const [students,tasks]=await Promise.all([
  pages(()=>db.from('students').select('id,username').eq('class_id',classroom.id)),
  pages(()=>db.from('assigned_assessments').select('id,title,topic_id,is_published,due_date,created_at').eq('class_id',classroom.id).eq('topic_id',topicId).eq('is_published',true))
 ]);
 const taskNames=new Set(lessons.flatMap(l=>STAGES.map(s=>ticketTitle(l,s.id))));
 const candidates=tasks.filter(a=>taskNames.has(a.title)&&a.topic_id===topicId);
 const qs=[];
 for(let i=0;i<candidates.length;i+=30){
  const ids=candidates.slice(i,i+30).map(a=>a.id);
  qs.push(...await pages(()=>db.from('assessment_questions').select('id,assessment_id,question_number,question_key,question_data').in('assessment_id',ids)));
 }
 const identified=identifyTasks(lessons,candidates,qs);
 const usable=[...identified.slots.values()].filter(v=>v.task).map(v=>v.task.id);
 const attempts=[];
 for(let i=0;i<usable.length;i+=35){
  const ids=usable.slice(i,i+35);
  attempts.push(...await pages(()=>db.from('assessment_attempts').select('id,student_id,assessment_id,attempt_number,completed_at,score').in('assessment_id',ids)));
 }
 const members=new Set(students.map(s=>s.id)),allowed=new Set(usable),byPair=new Map();
 for(const a of attempts){
  if(!members.has(a.student_id)||!allowed.has(a.assessment_id))continue;
  const k=pair(a.student_id,a.assessment_id);if(!byPair.has(k))byPair.set(k,[]);byPair.get(k).push(a);
 }
 return {lessons,students:students.slice().sort((a,b)=>String(a.username).localeCompare(String(b.username),undefined,{numeric:true})||String(a.id).localeCompare(String(b.id))),...identified,byPair};
}
export function getCell(data,studentId,lessonId,stageId,mode='latest'){
 const slot=data.slots.get(key(lessonId,stageId));
 if(!slot)return {kind:'unassigned',label:'Not assigned'};
 if(slot.invalid)return {kind:'unavailable',label:'Check assessment'};
 const task=slot.task,attempts=data.byPair.get(pair(studentId,task.id))||[];
 const completed=attempts.filter(a=>validDate(a.completed_at)).sort(compareAttempts);
 const inProgress=attempts.some(a=>!a.completed_at);
 const selected=mode==='first'?completed.find(a=>Number(a.attempt_number)===1):completed[completed.length-1];
 const base={task,completed,inProgress,selected};
 if(!selected){
  if(completed.length)return {...base,kind:'unavailable',label:'First attempt unavailable'};
  if(attempts.some(a=>a.completed_at&&!validDate(a.completed_at)))return {...base,kind:'unavailable',label:'Result unavailable'};
  return {...base,kind:inProgress?'progress':'pending',label:inProgress?'In progress':'Not submitted'};
 }
 const n=scoreOutOfThree(selected.score);
 if(n===null)return {...base,kind:'unavailable',label:'Score unavailable'};
 return {...base,kind:stateFor(n),label:levelLabel(n),score:n};
}
export function heatmapModel(data,{group='all',stage='all',mode='latest',includeUnassigned=false}={}){
 const stages=STAGES.filter(s=>stage==='all'||s.id===stage);
 const columns=data.lessons.filter(l=>(group==='all'||l.group===group)&&(includeUnassigned||stages.some(s=>data.slots.has(key(l.id,s.id)))));
 const rows=data.students.map(student=>({student,cells:columns.map(l=>stages.map(s=>getCell(data,student.id,l.id,s.id,mode)))}));
 return {columns,stages,rows,group,stage,mode,includeUnassigned};
}
export function summarise(cells){
 const counts={secure:0,developing:0,support:0,pending:0,progress:0,unassigned:0,unavailable:0};
 let correct=0,scored=0;
 for(const c of cells){counts[c.kind]++;if(c.score!==undefined){correct+=c.score;scored++;}}
 return {...counts,correct,scored,average:scored?correct/scored:null};
}
