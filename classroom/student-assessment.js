import {parseTicketTitle,sortStudentTickets} from './exit-ticket-core.js?v=20261228-exit1';
import {completedAttempts,renderAttemptHistory} from './assessment-history.js?v=20261228-advanced-final1';
import {assessmentStatus,dueLabel,timestamp} from './assessment-status.js?v=20261228-advanced-final1';
let revision=0;
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
function link(student,a,label,hash=''){
 const l=el('a',label);l.className='btn';l.href='assessment.html?'+new URLSearchParams({student,assessment:a.assessment_id})+hash;return l;
}
function card(a){
 const d=el('div');d.className='entry';d.append(el('h3',a.title),el('p',`${parseTicketTitle(a.title)?'Exit ticket':'Assessment'} · ${a.question_count} questions · ${a.time_limit_minutes?a.time_limit_minutes+' minutes':'Untimed'} · ${dueLabel(a.due_date)}`));return d;
}
function badge(d,text,kind){
 const status=el('p',text);status.className='task-status task-'+kind;d.append(status);
}
export async function loadTests(db,student){
 const seq=++revision,out=document.getElementById('test-list'),pastOut=document.getElementById('past-tests'),overview=document.getElementById('overview-tests');
 if(!out||!pastOut)return;
 out.textContent='Loading assessments…';pastOut.textContent='Loading completed assessments…';if(overview)overview.textContent='Loading assessments…';
 try{
  const {data,error}=await db.rpc('get_student_assessments',{p_student_id:student});if(seq!==revision)return;if(error||!Array.isArray(data))throw error||Error('Invalid assessment list');
  let history;
  try{history=await db.rpc('student_attempt_history',{p_student_id:student});}catch(error){history={error};}
  if(seq!==revision)return;
  out.replaceChildren();pastOut.replaceChildren();let pending=0,finished=0;const now=Date.now();
  for(const a of sortStudentTickets(data)){
   const completed=Number(a.completed_attempts)||0,active=Number(a.attempt_count)>completed;
   const past=completedAttempts(history.data,a.assessment_id),overdue=timestamp(a.due_date)!==null&&now>timestamp(a.due_date);
   if(!completed||active){
    const d=card(a);
    if(active)badge(d,overdue?'In progress · overdue':'In progress','progress');
    else badge(d,overdue?'Overdue — you can still submit':'Ready to start',overdue?'overdue':'pending');
    if(overdue&&active)d.append(el('p','You can still finish and submit this assessment.'));
    if(active||Number(a.attempt_count)<10)d.append(link(student,a,parseTicketTitle(a.title)?(active?'Resume exit ticket':'Start exit ticket'):(active?'Resume assessment':'Start assessment')));
    out.append(d);pending++;
   }
   // A completed task remains in Past Tasks even when its student starts a retry.
   if(completed||past.length){
    const d=card(a),status=assessmentStatus(a.due_date,past,now);
    if(past.length){
     badge(d,status.kind==='late'?'Completed late':status.label==='On time'?'Completed on time':'Completed',status.kind);
     const latest=past[0];d.append(el('p',`Latest score: ${latest.score}% · Personal best: ${a.best_score??Math.max(...past.map(t=>Number(t.score)))}%`));
     d.append(renderAttemptHistory(db,past));
    }else{
     badge(d,'Completed','done');
     d.append(el('p','Your saved attempt history could not be retrieved. Open assessment or refresh to try again.'));
    }
    d.append(link(student,a,'View assessment and past attempts','#attempt-history'));
    if(active)d.append(el('p','A new attempt is in progress in My Tasks.'));
    pastOut.append(d);finished++;
   }
  }
  if(!pending)out.textContent='No assessments to complete.';
  if(!finished)pastOut.textContent='No completed assessment tasks yet.';
  if(overview)overview.textContent=`${pending} assessment${pending===1?'':'s'} to complete`;
  return {assessments:data,history:!history?.error&&Array.isArray(history?.data)?history.data:null};
 }catch(e){
  if(seq===revision){out.textContent='Could not load assessments. Refresh to try again.';pastOut.textContent='Could not load completed assessments. Refresh to try again.';if(overview)overview.textContent='Assessments unavailable';}
 }
}
