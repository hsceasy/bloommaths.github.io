import {STAGES,ticketsForYear,ticketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {advancedYear,advancedTopicOrder} from './course-scope.js?v=20261228-advanced-final1';
import {scoreOutOfThree} from './exit-ticket-heatmap-model.js?v=20261228-heat1';

const key=(lesson,stage)=>JSON.stringify([lesson,stage]);
const finished=a=>a.completed_at&&Number.isFinite(Date.parse(a.completed_at));
const compare=(a,b)=>Number(a.attempt_number)-Number(b.attempt_number)||Date.parse(a.completed_at)-Date.parse(b.completed_at)||String(a.attempt_id).localeCompare(String(b.attempt_id));
const statuses={secure:'Secure on this ticket',developing:'Developing',support:'Needs practice',pending:'Not started',progress:'In progress',unassigned:'Not assigned',unavailable:'Result unavailable'};
function result(kind,extra={}){return {kind,label:statuses[kind],...extra};}
const count=n=>Number.isInteger(Number(n))&&n!==null&&n!==''&&Number(n)>=0?Number(n):null;

// Only accept the assigned-assessment list and attempt history from the existing
// student-membership RPCs. No teacher queries or complete class results.
export function buildStudentHeatmap(classroom,assessments,history,studentId){
 const year=advancedYear(classroom);
 if(!year||!Array.isArray(assessments))throw Error('Student exit tickets unavailable.');
 const lessons=ticketsForYear(year).sort((a,b)=>advancedTopicOrder(a.topic)-advancedTopicOrder(b.topic));
 const byTitle=new Map(lessons.flatMap(l=>STAGES.map(s=>[ticketTitle(l,s.id),{lesson:l,stage:s}])));
 const tasks=new Map(),byId=new Map(),ambiguousIds=new Set();
 for(const a of assessments){
  const hit=byTitle.get(a.title);
  if(!hit||a.is_published===false||(a.student_id!=null&&String(a.student_id)!==String(studentId))||(a.class_id!=null&&classroom.id!=null&&String(a.class_id)!==String(classroom.id)))continue;
  if(a.topic_id&&a.topic_id!==hit.lesson.topic)continue;
  const k=key(hit.lesson.id,hit.stage.id);
  const id=a.assessment_id,validId=typeof id==='string'&&id.length>0;
  if(!validId||Number(a.question_count)!==3||tasks.has(k)||byId.has(id)){
   tasks.set(k,{invalid:true});
   if(byId.has(id)){ambiguousIds.add(id);tasks.set(byId.get(id),{invalid:true});}
   continue;
  }
  tasks.set(k,{task:a});byId.set(id,k);
 }
 const byTask=new Map(),seen=new Set();
 for(const a of Array.isArray(history)?history:[]){
  if(!byId.has(a.assessment_id)||ambiguousIds.has(a.assessment_id)||!finished(a)||(a.student_id!=null&&String(a.student_id)!==String(studentId))||(a.class_id!=null&&classroom.id!=null&&String(a.class_id)!==String(classroom.id)))continue;
  if(!a.attempt_id||seen.has(a.attempt_id))continue;
  seen.add(a.attempt_id);
  if(!byTask.has(a.assessment_id))byTask.set(a.assessment_id,[]);
  byTask.get(a.assessment_id).push(a);
 }
 for(const a of byTask.values())a.sort(compare);
 return {year,lessons,tasks,byTask,historyAvailable:Array.isArray(history),studentId,activeClass:classroom.is_active!==false};
}
export function studentCell(data,lesson,stage,mode='latest'){
 const entry=data.tasks.get(key(lesson.id,stage.id));
 if(!entry)return result('unassigned');
 if(entry.invalid)return result('unavailable',{reason:'This exit ticket needs checking.'});
 const a=entry.task,attempts=data.byTask.get(a.assessment_id)||[],completed=count(a.completed_attempts),total=count(a.attempt_count);
 const active=total!==null&&completed!==null&&total>completed,canStart=data.activeClass&&(active||(total!==null&&total<10));
 const base={task:a,attempts,active,canStart,completed};
 if(completed===null||total===null||completed>total)return result('unavailable',{...base,reason:'Attempt counts could not be confirmed.'});
 if(!completed&&!attempts.length)return result(active?'progress':'pending',base);
 // Do not display a stale score if the history call failed, was truncated, or
 // a submission arrived between the two RPC calls.
 if(!data.historyAvailable||attempts.length!==completed)return result('unavailable',{...base,reason:'Your completed attempt history is not fully available. Refresh to try again.'});
 const selected=mode==='first'?attempts.find(t=>Number(t.attempt_number)===1):attempts[attempts.length-1];
 const n=scoreOutOfThree(selected?.score);
 if(n===null)return result('unavailable',{...base,reason:'This attempt score could not be confirmed.'});
 return result(n===3?'secure':n===2?'developing':'support',{...base,score:n,selected});
}
export function studentHeatmapView(data,{topic,group='all',mode='latest',includeUnassigned=false}){
 const rows=data.lessons.filter(l=>l.topic===topic&&(group==='all'||l.group===group)).map(lesson=>({lesson,cells:STAGES.map(stage=>studentCell(data,lesson,stage,mode))})).filter(r=>includeUnassigned||r.cells.some(c=>c.kind!=='unassigned'));
 return {rows,stages:STAGES,mode};
}
export function progressCounts(view){
 const cells=view.rows.flatMap(r=>r.cells),assigned=cells.filter(c=>c.task),completed=assigned.filter(c=>c.completed>0),scored=assigned.filter(c=>c.score!==undefined);
 return {assigned:assigned.length,completed:completed.length,scored:scored.length,secure:scored.filter(c=>c.score===3).length,practice:scored.filter(c=>c.score<3).length};
}
export function topicChoices(data){
 return [...new Map(data.lessons.map(l=>[l.topic,l.topicTitle]))].map(([id,label])=>({id,label,assigned:data.lessons.filter(l=>l.topic===id).reduce((n,l)=>n+STAGES.filter(s=>data.tasks.has(key(l.id,s.id))).length,0)}));
}
export function learningLinks(lesson,studentId,stage){
 const notes=new URL('../'+lesson.href,'https://example.invalid/classroom/student.html');
 notes.searchParams.set('classroom',studentId);
 const skill=lesson.year===11?
  new URL('../'+lesson.topic+'_practice.html','https://example.invalid/classroom/student.html'):
  new URL('../'+lesson.topic+'_hub.html','https://example.invalid/classroom/student.html');
 skill.searchParams.set('classroom',studentId);
 if(lesson.year===11)skill.searchParams.set('skill',lesson.group==='Introduction to functions and relations'?'Functions and relations':lesson.group);
 else {skill.searchParams.set('practice',lesson.sublesson);skill.hash='p2';}
 const independent=new URL('../advanced-exit-tickets.html','https://example.invalid/classroom/student.html');
 independent.searchParams.set('lesson',lesson.id);independent.searchParams.set('stage',stage.id);independent.searchParams.set('classroom',studentId);independent.searchParams.set('return','heatmap');
 const path=u=>'..'+u.pathname+u.search+u.hash;
 return {notes:path(notes),skill:path(skill),independent:path(independent)};
}
