import {lessonMap,canonicalLessonId} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
import {PREFIX,parseFollowupId,followupTitle} from './followup-core.js?v=20261229-revision1';
import {STAGES,parseTicketTitle,ticketsForYear,ticketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {buildStudentHeatmap,studentCell,learningLinks} from './student-heatmap-model.js?v=20261228-studentheat1';
const time=v=>typeof v==='string'&&v?Date.parse(v):NaN;
const count=v=>v!==null&&v!==undefined&&v!==''&&Number.isInteger(Number(v))&&Number(v)>=0?Number(v):null;
const matches=(x,m)=>(x.student_id==null||String(x.student_id)===String(m.id))&&(x.class_id==null||String(x.class_id)===String(m.class_id));
const score=v=>v!==null&&v!==undefined&&v!==''&&typeof v!=='boolean'&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=100?Number(v):null;
const assessURL=(m,a,hash='')=>'assessment.html?'+new URLSearchParams({student:m.id,assessment:a.assessment_id})+hash;
const dueTime=a=>Number.isFinite(time(a.due))?time(a.due):Infinity;
const sortTasks=(a,b)=>Number(b.overdue)-Number(a.overdue)||Number(b.active)-Number(a.active)||dueTime(a)-dueTime(b)||a.kind.localeCompare(b.kind)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);
function lessonURL(m,id){
 const lesson=lessonMap.get(canonicalLessonId(id))||lessonMap.get(id);
 if(!lesson)return '#work';
 const url=new URL('../'+(lesson.href||lesson.id||id),'https://example.invalid/classroom/student.html');
 url.searchParams.set('classroom',m.id);
 return '..'+url.pathname+url.search+url.hash;
}
function uniqueBy(list,getKey){const counts=new Map();for(const x of list){const k=getKey(x);counts.set(k,(counts.get(k)||0)+1);}return list.filter(x=>counts.get(getKey(x))===1);}
function validAssessments(payload,member){
 if(!Array.isArray(payload?.assessments))return null;
 return uniqueBy(payload.assessments.filter(a=>a&&matches(a,member)&&a.is_published!==false&&typeof a.assessment_id==='string'&&a.assessment_id&&typeof a.title==='string'),a=>a.assessment_id);
}
export function buildLearningPathway(member,taskPayload,testPayload,now=Date.now()){
 if(!member?.id||!member.classroom||member.classroom.id!==member.class_id)return {available:false};
 const classroom=member.classroom,active=classroom.is_active!==false,year=advancedYear(classroom);
 const taskAvailable=Array.isArray(taskPayload?.assignments)&&Array.isArray(taskPayload?.assignedProgress);
 const tests=validAssessments(testPayload,member),testAvailable=tests!==null,historyAvailable=Array.isArray(testPayload?.history);
 const tasks=[],revisionLessons=new Set(),completedRevisionByLesson=new Set();
 let completedLessons=0,completedTests=0,started=0,uncertain=0;
 if(taskAvailable){
  const done=new Set(taskPayload.assignedProgress.filter(p=>p&&matches(p,member)&&p.completed===true&&typeof p.lesson_id==='string').map(p=>canonicalLessonId(p.lesson_id)));
  const owned=taskPayload.assignments.filter(a=>a&&matches(a,member)),assignments=uniqueBy(owned.filter(a=>typeof a.id==='string'&&typeof a.title==='string'&&typeof a.lesson_id==='string'),a=>a.id);uncertain+=owned.length-assignments.length;
  for(const a of assignments){
   const revision=parseFollowupId(a.lesson_id),isRevision=a.lesson_id.startsWith(PREFIX);
   // The caller provides assignments already scoped to this recipient. Refuse
   // malformed revision IDs/titles rather than manufacture a practice link.
   if(isRevision&&(!revision||revision.lesson.year!==year||a.audience!=='selected_students'||a.title!==followupTitle(revision.lesson,revision.stage))){uncertain++;continue;}
   const completed=done.has(canonicalLessonId(a.lesson_id));
   if(completed){completedLessons++;if(revision)completedRevisionByLesson.add(revision.lesson.id);continue;}
   if(revision)revisionLessons.add(revision.lesson.id);
   const due=a.due_date,overdue=Number.isFinite(time(due))&&time(due)<now;
   tasks.push({id:a.id,kind:revision?'revision':'lesson',title:revision?revision.lesson.title:a.title,due,overdue,active:false,detail:revision?revision.stage.label+' revision practice':'Teacher-assigned lesson',href:active?(revision?'followup.html?'+new URLSearchParams({membership:member.id,assignment:a.id}):lessonURL(member,a.lesson_id)):null,action:revision?'Open revision practice':'Open lesson',lesson:revision?.lesson.id});
  }
 }
 const ticketByTitle=year?new Map(ticketsForYear(year).flatMap(l=>STAGES.map((s,i)=>[ticketTitle(l,s.id),{lesson:l,stage:s,index:i}]))):new Map();
 const pendingStages=new Map();
 if(testAvailable){
  uncertain+=testPayload.assessments.filter(a=>a&&matches(a,member)&&a.is_published!==false).length-tests.length;
  for(const a of tests){
   const completed=count(a.completed_attempts),attempts=count(a.attempt_count);
   if(completed===null||attempts===null||attempts<completed){uncertain++;continue;}
   const inProgress=attempts>completed;
   if(completed>0)completedTests++;
   if(completed&&!inProgress)continue;
   if(inProgress)started++;
   const hit=ticketByTitle.get(a.title),ticket=hit&&Number(a.question_count)===3&&(!a.topic_id||a.topic_id===hit.lesson.topic)?hit:null;
   const due=a.due_date,overdue=Number.isFinite(time(due))&&time(due)<now;
   const item={id:a.assessment_id,kind:ticket?'ticket':'assessment',title:ticket?ticket.lesson.title:a.title,due,overdue,active:inProgress,detail:ticket?ticket.stage.label+' exit ticket':(a.assessment_type==='diagnostic'?'Diagnostic assessment':'Teacher-assigned assessment'),href:active&&(inProgress||attempts<10)?assessURL(member,a):null,action:inProgress?'Resume assessment':ticket?'Start exit ticket':'Start assessment',lesson:ticket?.lesson.id,stageIndex:ticket?.index};
   tasks.push(item);
   if(ticket&&!completed){const prior=pendingStages.get(ticket.lesson.id);pendingStages.set(ticket.lesson.id,prior==null?ticket.index:Math.min(prior,ticket.index));}
  }
 }
 tasks.sort(sortTasks);
 // Keep live retries resumable; otherwise show the earliest unfinished assigned
 // stage per mini-lesson. All other tasks are still available under My Tasks.
 const focus=[],seenTicket=new Set();
 for(const task of tasks){
  if(task.kind==='ticket'&&!task.active&&pendingStages.has(task.lesson)&&task.stageIndex>pendingStages.get(task.lesson))continue;
  if(task.kind==='ticket'&&seenTicket.has(task.lesson))continue;
  if(task.kind==='ticket')seenTicket.add(task.lesson);
  focus.push(task);if(focus.length===3)break;
 }
 const recommendations=[],nextStages=[];
 let verifiedGapsAvailable=false,unavailableEvidence=0;
 // Only the current authorised membership's completed, graded exit tickets
 // support skill-level guidance. No student-reported practice score is used.
 if(year&&tests&&historyAvailable){
  const hm=buildStudentHeatmap(classroom,tests,testPayload.history,member.id);verifiedGapsAvailable=true;
  for(const lesson of hm.lessons){
   const cells=STAGES.map(s=>studentCell(hm,lesson,s));
   unavailableEvidence+=cells.filter(c=>c.kind==='unavailable').length;
   if(revisionLessons.has(lesson.id)||!taskAvailable)continue; // avoid duplicate work or guessing when assignments unavailable
   const weak=cells.findIndex(c=>c.score!==undefined&&c.score<3);
   if(weak>=0){
    const stage=STAGES[weak],c=cells[weak],links=learningLinks(lesson,member.id,stage);
    recommendations.push({id:lesson.id,title:lesson.title,topic:lesson.topicTitle,stage:stage.label,stageIndex:weak,score:c.score,date:c.selected?.completed_at,detail:completedRevisionByLesson.has(lesson.id)?'Revisit this skill and check your understanding again.':'Review the notes, then practise this skill.',links,href:active&&c.canStart&&!c.active?assessURL(member,c.task):null,activeRetry:c.active});
    continue;
   }
   // Suggest an independent next stage only after an actually observed secure
   // result at the preceding stage, not because an unattempted ticket is zero.
   for(let i=0;i<2;i++){
    if(cells[i].score===3&&cells[i+1].kind==='unassigned'&&!cells.slice(0,i).some(c=>c.kind==='unavailable'||c.score!==undefined&&c.score<3)){
     const stage=STAGES[i+1],links=learningLinks(lesson,member.id,stage);
     nextStages.push({id:lesson.id,title:lesson.title,stage:stage.label,previous:STAGES[i].label,href:links.independent});
     break;
    }
   }
  }
 }
 recommendations.sort((a,b)=>a.score-b.score||a.stageIndex-b.stageIndex||(time(b.date)||0)-(time(a.date)||0)||a.title.localeCompare(b.title));
 // Recent completed graded assessments are useful even without skill-level
 // evidence. Check history belongs to this membership and matches totals.
 const reviews=[];
 if(testAvailable&&historyAvailable){
  const byId=new Map(tests.map(a=>[a.assessment_id,a]));
  const histories=new Map(),seen=new Set();
  for(const h of testPayload.history){if(!h||!matches(h,member)||!byId.has(h.assessment_id)||!h.attempt_id||seen.has(h.attempt_id)||!Number.isFinite(time(h.completed_at)))continue;seen.add(h.attempt_id);if(!histories.has(h.assessment_id))histories.set(h.assessment_id,[]);histories.get(h.assessment_id).push(h);}
  for(const [id,list] of histories){const a=byId.get(id);if(list.length!==count(a.completed_attempts)||ticketByTitle.has(a.title))continue;
   list.sort((a,b)=>Number(a.attempt_number)-Number(b.attempt_number)||time(a.completed_at)-time(b.completed_at));const latest=list.at(-1),n=score(latest.score);
   if(n===null||n===100)continue;
   reviews.push({id,title:a.title,score:n,date:latest.completed_at,href:assessURL(member,a,'#attempt-history')});
  }
  reviews.sort((a,b)=>time(b.date)-time(a.date)||a.title.localeCompare(b.title));
 }
 return {available:true,active,year,taskAvailable,testAvailable,historyAvailable,verifiedGapsAvailable,unavailableEvidence,uncertain,
  summary:{pending:tasks.length,overdue:tasks.filter(a=>a.overdue).length,started,completed:completedLessons+completedTests},
  focus,remaining:Math.max(0,tasks.length-focus.length),recommendations:recommendations.slice(0,3),moreRecommendations:Math.max(0,recommendations.length-3),nextStages:nextStages.slice(0,2),reviews:reviews.slice(0,2)};
}
