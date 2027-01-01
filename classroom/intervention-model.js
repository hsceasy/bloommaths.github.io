// Read-only planning: groups use verified completed response evidence, not
// overall marks, assumed learning gaps, names, or missing answers.
import {isNotLearned} from './assessment-diagnostic.js?v=20261228-unit1';
import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {topicsForClass,gradeValue} from './course-scope.js?v=20261228-advanced-final1';
import {STAGES} from './exit-ticket-core.js?v=20261228-exit1';
const validId=x=>typeof x==='string'&&x.length>0;
const normal=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en'):'';
const validDate=x=>typeof x==='string'&&x&&Number.isFinite(Date.parse(x));
const validNumber=x=>x!==null&&x!==undefined&&x!==''&&typeof x!=='boolean'&&Number.isInteger(Number(x))&&Number(x)>0;
const scoped=(r,classroom,assessment)=>r&&(r.class_id==null||String(r.class_id)===String(classroom?.id))&&(assessment==null||r.assessment_id==null||String(r.assessment_id)===String(assessment.id));
const compareNames=(a,b)=>String(a.username).localeCompare(String(b.username),undefined,{numeric:true})||String(a.id).localeCompare(String(b.id));
const tally=()=>({correct:0,incorrect:0,unsure:0,missing:0,invalid:0,total:0,answered:0});
const addQuestion=(t,kind)=>{t.total++;t[kind]++;if(['correct','incorrect','unsure'].includes(kind))t.answered++;};
const special=[
 {id:'check',title:'Check understanding',kind:'check',description:'Review missing, limited or ambiguous evidence with a brief conversation or a fresh question.'},
 {id:'continue',title:'Consolidate / extend',kind:'continue',description:'Use independent retrieval or a further challenge for the checked skills. This is not a mastery judgement.'},
 {id:'none',title:'No completed evidence in this view',kind:'none',description:'Check whether students have completed the selected assessment or ticket. Do not assume a learning gap.'}
];
function resourceLinks(classroom,assessment,skill){
 const key=assessment?.topic_id;if(!key)return [];
 const candidates=topicsForClass(catalog,classroom?.curriculum,gradeValue(classroom)).filter(t=>(t.assessmentTopic===key||t.file===key+'_hub.html'||t.file===key+'.html'));
 if(candidates.length!==1)return [];
 const t=candidates[0],exact=t.lessons.filter(l=>[l.title,l.group,l.sublesson].some(x=>normal(x)===normal(skill)));
 // Related course material is linked only via the existing trusted catalogue.
 const links=exact.slice(0,3).map(l=>({label:'Preview '+l.title,href:'../'+(l.href||l.id)}));
 if(t.file)links.push({label:'Open topic resources'+(exact.length?'':' (choose a lesson)'),href:'../'+t.file});
 return links;
}
function roster(students,classroom){
 const counts=new Map();for(const s of students||[])if(scoped(s,classroom)&&validId(s.id)&&typeof s.username==='string')counts.set(s.id,(counts.get(s.id)||0)+1);
 const list=(students||[]).filter(s=>scoped(s,classroom)&&counts.get(s?.id)===1&&typeof s.username==='string').sort(compareNames);
 return {list,issues:counts.size-list.length};
}
function chooseAttempts(attempts,students,classroom,assessment,mode){
 const byStudent=new Map(),ids=new Set(students.map(s=>s.id)),idCounts=new Map(),candidates=new Map(),ambiguous=new Set();
 for(const a of attempts||[]){
  if(!scoped(a,classroom,assessment)||!ids.has(a.student_id)||!a.completed_at)continue;
  if(!validDate(a.completed_at)||!validNumber(a.attempt_number)||!validId(a.id)){ambiguous.add(a.student_id);continue;}
  const n=Number(a.attempt_number);
  if(mode==='first'?n!==1:n<=1)continue;
  idCounts.set(a.id,(idCounts.get(a.id)||0)+1);
  if(!candidates.has(a.student_id))candidates.set(a.student_id,[]);candidates.get(a.student_id).push(a);
 }
 for(const [id,list] of candidates){
  list.sort((a,b)=>Number(b.attempt_number)-Number(a.attempt_number)||Date.parse(b.completed_at)-Date.parse(a.completed_at));
  const selected=list[0];
  if(idCounts.get(selected.id)!==1||list.filter(a=>Number(a.attempt_number)===Number(selected.attempt_number)).length!==1){ambiguous.add(id);continue;}
  if(!ambiguous.has(id))byStudent.set(id,selected);
 }
 return {byStudent,ambiguous};
}
export function assessmentInterventionEvidence({classroom,assessment,questions,attempts,responses,students,mode='first'}){
 if(!classroom?.id||!assessment?.id||!['first','retry'].includes(mode))throw Error('Choose a published assessment and results view.');
 if(assessment.class_id!=null&&String(assessment.class_id)!==String(classroom.id))throw Error('Assessment does not belong to this class.');
 if(assessment.is_published===false)throw Error('Use a published assessment.');
 if(![questions,attempts,responses,students].every(Array.isArray))throw Error('Complete assessment evidence is unavailable.');
 const {list,issues}=roster(students,classroom),{byStudent,ambiguous}=chooseAttempts(attempts,list,classroom,assessment,mode);
 const questionCounts=new Map();
 for(const q of questions)if(scoped(q,classroom,assessment)&&validId(q.id))questionCounts.set(q.id,(questionCounts.get(q.id)||0)+1);
 const byQuestion=new Map(),focusMap=new Map();
 let excludedQuestions=0,invalidResponses=0;
 for(const q of questions){
  if(!scoped(q,classroom,assessment)||!validId(q.id)||questionCounts.get(q.id)!==1||!normal(q.skill)||/^(unclassified|unknown|other|unclassified skill)$/i.test(q.skill.trim())){excludedQuestions++;continue;}
  const key='skill:'+normal(q.skill);
  let focus=focusMap.get(key);
  if(!focus){focus={id:key,title:q.skill.trim(),kind:'focus',description:'Revisit the selected skill. Model one worked example, guide a fresh example, then recheck independently.',links:resourceLinks(classroom,assessment,q.skill),questions:[]};focusMap.set(key,focus);}
  focus.questions.push({number:q.question_number,prompt:q.question_data?.prompt,solution:q.worked_solution,visual:q.question_data?.visual,options:q.question_data?.options||[],correctAnswer:q.correct_answer});
  byQuestion.set(q.id,{q,focus});
 }
 const selectedIds=new Set([...byStudent.values()].map(a=>a.id)),responseMap=new Map();
 for(const r of responses)if(scoped(r,classroom,assessment)&&selectedIds.has(r.attempt_id)&&byQuestion.has(r.question_id)){
  const key=JSON.stringify([r.attempt_id,r.question_id]);if(!responseMap.has(key))responseMap.set(key,[]);responseMap.get(key).push(r);
 }
 const focus=[...focusMap.values()].sort((a,b)=>a.title.localeCompare(b.title));
 const rows=list.map(student=>{
  const a=byStudent.get(student.id),evidence=new Map(focus.map(s=>[s.id,tally()]));
  if(a)for(const [qid,{q,focus:f}] of byQuestion){
   const t=evidence.get(f.id),rows=responseMap.get(JSON.stringify([a.id,qid]))||[];
   // No response or intentionally blank response is not a wrong answer.
   if(!rows.length){addQuestion(t,'missing');continue;}
   if(rows.length!==1){addQuestion(t,'invalid');invalidResponses++;continue;}
   const r=rows[0];if(r.selected_answer===null||r.selected_answer===undefined||r.selected_answer===''){addQuestion(t,'missing');continue;}
   const opts=q.question_data?.options;
   const match=Array.isArray(opts)?opts.filter(o=>String(o.id)===String(r.selected_answer)):[];
   if(match.length!==1||typeof r.is_correct!=='boolean'||q.correct_answer==null||r.is_correct!==(String(r.selected_answer)===String(q.correct_answer))){addQuestion(t,'invalid');invalidResponses++;continue;}
   addQuestion(t,r.is_correct?'correct':isNotLearned(match[0].text)?'unsure':'incorrect');
  }
  return {student,status:a?'completed':ambiguous.has(student.id)?'unavailable':'none',attempt:a?{id:a.id,number:Number(a.attempt_number),completedAt:a.completed_at}:null,evidence};
 });
 return {kind:'assessment',classroomName:classroom.class_name||'Classroom',source:assessment.title||'Selected assessment',mode,focus,rows,warnings:{excludedQuestions,invalidResponses,duplicateMembers:issues,ambiguousAttempts:ambiguous.size},sourceDescription:mode==='first'?'First completed attempts':'Latest completed retries'};
}
export function heatmapInterventionEvidence(model,context){
 if(!model||!Array.isArray(model.rows)||!Array.isArray(model.columns)||!Array.isArray(model.stages))throw Error('Heatmap results unavailable.');
 const c=context?.classroom||{},foci=[],map=new Map();
 for(const [i,l] of model.columns.entries())for(const [j,s] of model.stages.entries()){
  const id='ticket:'+l.id+':'+s.id,lessonName=l.sublesson||l.title;
  const focus={id,title:lessonName+' · '+s.label,kind:'focus',stage:s.id,stageOrder:STAGES.findIndex(st=>st.id===s.id),lessonId:l.id,description:s.id==='foundation'?'Revisit the essential method with a worked example, then check again.':s.id==='application'?'Model how to choose and apply the method, then try a new question.':'Discuss the reasoning, compare approaches and practise a fresh challenge.',links:[{label:'Preview lesson notes',href:'../'+l.href},{label:'Preview independent '+s.label.toLowerCase()+' check',href:'../advanced-exit-tickets.html?'+new URLSearchParams({lesson:l.id,stage:s.id})}]};
  foci.push(focus);map.set(JSON.stringify([i,j]),focus);
 }
 const {list,issues}=roster(model.rows.map(r=>r.student),c),allowed=new Set(list.map(x=>x.id)),rows=[];
 for(const r of model.rows){
  if(!allowed.has(r.student.id))continue;
  const evidence=new Map();let scored=0,unavailable=0,assignedUnscored=0;
  for(const [i,l] of model.columns.entries())for(const [j,s] of model.stages.entries()){
   const cell=r.cells[i]?.[j],focus=map.get(JSON.stringify([i,j])),t={...tally(),ticket:true,kind:cell?.kind||'unassigned'};
   if(cell&&Number.isInteger(cell.score)&&cell.score>=0&&cell.score<=3&&['support','developing','secure'].includes(cell.kind)){
    t.correct=cell.score;t.incorrect=3-cell.score;t.total=t.answered=3;t.attemptNumber=cell.selected?.attempt_number;scored++;
   }else if(cell?.kind==='unavailable'){t.invalid=3;t.total=3;unavailable++;}
   else if(cell?.kind==='pending'||cell?.kind==='progress'){t.missing=3;t.total=3;assignedUnscored++;}
   // Unassigned results have no denominator and no score.
   evidence.set(focus.id,t);
  }
  rows.push({student:r.student,status:scored?'completed':unavailable?'unavailable':'none',evidence,assignedUnscored});
 }
 return {kind:'heatmap',classroomName:c.class_name||'Classroom',source:model.columns[0]?.topicTitle||'Selected Advanced topic',mode:model.mode,focus:foci,rows,warnings:{duplicateMembers:issues},sourceDescription:(model.mode==='first'?'First completed exit tickets':'Latest completed exit tickets')+' · '+(model.group==='all'?'All lesson groups':model.group)+' · '+(model.stage==='all'?'All stages':model.stage)};
}
const percent=t=>t.answered?100*t.correct/t.answered:null;
const sufficient=(t,min)=>t.answered>=min&&t.total>0&&t.answered/t.total>=.5;
export function planInterventions(evidence,{threshold=70,minAnswers=2,maxSize=5,moves={}}={}){
 if(![50,60,70,80,90,100].includes(Number(threshold))||![1,2,3].includes(Number(minAnswers))||![3,4,5,6,8].includes(Number(maxSize)))throw Error('Invalid grouping settings.');
 threshold=Number(threshold);minAnswers=Number(minAnswers);maxSize=Number(maxSize);
 const byFocus=new Map([...evidence.focus,...special].map(f=>[f.id,f])),assignment=new Map(),details=new Map(),prevalence=new Map();
 for(const row of evidence.rows)if(row.status==='completed')for(const f of evidence.focus){const t=row.evidence.get(f.id);if(t&&sufficient(t,minAnswers)&&percent(t)<threshold)prevalence.set(f.id,(prevalence.get(f.id)||0)+1);}
 for(const row of evidence.rows){
  const records=evidence.focus.map(f=>({focus:f,...(row.evidence.get(f.id)||tally())})).filter(t=>t.total>0);
  const candidates=records.filter(t=>sufficient(t,minAnswers)&&percent(t)<threshold);
  if(evidence.kind==='heatmap'){
   // For the same lesson, revisit the earliest observed weak stage first.
   const earliest=new Map();for(const t of candidates){const prior=earliest.get(t.focus.lessonId);if(prior===undefined||t.focus.stageOrder<prior)earliest.set(t.focus.lessonId,t.focus.stageOrder);}
   candidates.splice(0,candidates.length,...candidates.filter(t=>t.focus.stageOrder===earliest.get(t.focus.lessonId)));
  }
  candidates.sort((a,b)=>percent(a)-percent(b)||((a.focus.stageOrder??0)-(b.focus.stageOrder??0))||(prevalence.get(b.focus.id)||0)-(prevalence.get(a.focus.id)||0)||b.answered-a.answered||a.focus.title.localeCompare(b.focus.title));
  const limited=records.filter(t=>!sufficient(t,minAnswers)&&(t.answered>0||t.invalid>0||t.missing>0));
  const valid=records.filter(t=>sufficient(t,minAnswers));
  let suggested;
  if(row.status==='none')suggested='none';
  else if(row.status==='unavailable')suggested='check';
  else if(candidates.length)suggested=candidates[0].focus.id;
  else if(!valid.length||limited.some(t=>t.invalid||t.answered&&percent(t)<threshold)||evidence.kind==='assessment'&&limited.length)suggested='check';
  else suggested='continue';
  const requested=Object.hasOwn(moves,row.student.id)?moves[row.student.id]:undefined;
  const assigned=typeof requested==='string'&&byFocus.has(requested)?requested:suggested;
  assignment.set(row.student.id,assigned);details.set(row.student.id,{row,suggested,assigned,manual:assigned!==suggested,candidates,limited,valid,records});
 }
 const groups=[];
 for(const [id,f] of byFocus){
  const members=evidence.rows.filter(r=>assignment.get(r.student.id)===id).map(r=>details.get(r.student.id));
  if(!members.length)continue;
  // Split intervention teaching groups only. Check-in/extension/no-evidence
  // lists remain intact and are not labelled formal ability groups.
  const chunks=f.kind==='focus'?Array.from({length:Math.ceil(members.length/maxSize)},(_,i)=>members.slice(i*maxSize,(i+1)*maxSize)):[members];
  for(const [i,chunk] of chunks.entries())groups.push({focus:f,index:i+1,totalGroups:chunks.length,members:chunk,id:f.id+'#'+(i+1)});
 }
 return {groups,details,options:{threshold,minAnswers,maxSize},count:evidence.rows.length,focusCount:groups.filter(g=>g.focus.kind==='focus').length,manualCount:[...details.values()].filter(r=>r.manual).length};
}
export function evidenceText(t){if(t?.ticket){if(t.answered===3)return t.correct+'/3 ticket score'+(t.attemptNumber?' · Attempt '+t.attemptNumber:'');return ({unavailable:'Ticket result unavailable',pending:'Not submitted',progress:'In progress',unassigned:'Not assigned'})[t.kind]||'No completed ticket score';}return !t||!t.total?'No checked questions':t.correct+' / '+t.answered+' answered correct'+(t.unsure?' · '+t.unsure+' not learned yet':'')+(t.missing?' · '+t.missing+' unanswered':'')+(t.invalid?' · '+t.invalid+' response(s) unavailable':'')+' · '+t.total+' questions in this view';}
