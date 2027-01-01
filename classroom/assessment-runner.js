import {parseTicketTitle,nextAssignedStage,stageAdvice} from './exit-ticket-core.js?v=20261228-exit1';
import {completedAttempts,renderAttemptHistory} from './assessment-history.js?v=20261228-advanced-final1';
import {dueLabel,timestamp} from './assessment-status.js?v=20261228-advanced-final1';
import {classroomConfig} from '../classroom-supabase.js';
import {formatMath,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const db=createClient(classroomConfig().url,classroomConfig().key);
const $=id=>document.getElementById(id),say=t=>$('status').textContent=t;
const params=new URLSearchParams(location.search),student=params.get('student'),assessment=params.get('assessment');
let a,attempt,questions=[],index=0,busy=false,deadline=null,tick=null,ended=false;
async function rpc(name,args){const r=await db.rpc(name,args);if(r.error)throw r.error;return r.data;}
function button(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;return b;}
function render(){const q=questions[index];if(!q)return;const answered=questions.filter(x=>x.selected_answer!=null).length;$('count').textContent=`Question ${index+1} of ${questions.length} · ${answered} saved`;$('progress').max=questions.length;$('progress').value=answered;formatMath($('prompt'),q.question_data.prompt);$('visual').replaceChildren(visualElement(q.question_data.visual));$('navigator').replaceChildren();questions.forEach((x,i)=>{const b=button(String(i+1),()=>{index=i;render();$('prompt').focus();});b.className=(x.selected_answer!=null?'saved ':'')+(i===index?'current':'');b.setAttribute('aria-label',`Question ${i+1}, ${x.selected_answer!=null?'answered':'unanswered'}`);if(i===index)b.setAttribute('aria-current','step');b.disabled=busy;$('navigator').append(b);});$('options').replaceChildren();for(const [i,o] of q.question_data.options.entries()){const b=button(`${String.fromCharCode(65+i)}. ${o.text}`,()=>save(q,o.id));formatMath(b,`${String.fromCharCode(65+i)}. ${o.text}`);b.className='option'+(q.selected_answer===o.id?' selected':'');b.setAttribute('aria-pressed',String(q.selected_answer===o.id));b.disabled=busy||ended||(deadline!==null&&performance.now()>=deadline);$('options').append(b);}$('prev').disabled=busy||index===0;$('next').disabled=busy||index===questions.length-1;$('finish').disabled=busy;}
async function save(q,id){if(busy||ended)return;busy=true;render();say('Saving answer…');try{await rpc('submit_assessment_answer',{p_attempt_id:attempt,p_question_id:q.question_id,p_selected_answer:id});q.selected_answer=id;say('Answer saved.');}catch{say('Answer could not be confirmed. Reopen the assessment to check saved answers, or try again.');}finally{busy=false;render();}}
function isDiagnostic(){return a?.assessment_type==='diagnostic'||/\bdiagnostic\b/i.test(a?.title||'');}
function displayScore(value){
 const n=Number(value);$('score').textContent=Number.isFinite(n)?Number(n.toFixed(1))+'%':String(value)+'%';
 $('assessment-score-ring')?.style.setProperty('--vm-score',(Number.isFinite(n)?Math.max(0,Math.min(100,n)):0)+'%');
}
async function showDiagnosticResult(attemptId,restored=null){
 if(!isDiagnostic()||!attemptId)return;
 const root=$('diagnostic-revision');root.hidden=false;root.textContent='Preparing your personalised revision…';
 if(restored){$('result').hidden=false;displayScore(restored.score);$('details').textContent='Latest completed diagnostic attempt';}
 try{
  // Existing server-authorized review RPC: only the signed-in student's completed attempt.
  const rows=await rpc('student_attempt_review',{p_attempt_id:attemptId});
  if(!Array.isArray(rows)||!rows.length)throw Error('Review unavailable');
  const {renderDiagnosticResults,resolveDiagnosticTopic}=await import('./student-diagnostic-results.js?v=20270101-targeted-revision1');
  const summary=renderDiagnosticResults(root,{topic:resolveDiagnosticTopic(a,rows),rows,total:a.question_count,student});
  if(restored&&summary.complete)$('details').textContent=summary.correct+' correct out of '+summary.total+' · '+summary.skipped+' unanswered';
 }catch(e){root.replaceChildren(node('p','Personalised revision could not be loaded. Your result is saved; refresh to try again.'));}
}
function openReview(){
 const panel=$('previous-attempts-panel');panel.hidden=false;panel.open=true;
 const recent=$('attempt-history').querySelector('details.history-attempt');if(recent)recent.open=true;
 panel.scrollIntoView({behavior:'smooth',block:'start'});
}
$('review-marked-answers').onclick=openReview;
async function finish(auto=false){if(busy||ended)return;if(!auto&&!confirm('Submit this assessment? You cannot change your answers afterwards.'))return;busy=true;render();say('Submitting…');try{const r=await rpc('finish_assessment',{p_attempt_id:attempt});ended=true;clearInterval(tick);$('runner').hidden=true;$('result').hidden=false;displayScore(r.score);if(isDiagnostic())$('result').querySelector('h2').textContent='Your diagnostic results';$('details').textContent=`${r.correct_answers} correct out of ${r.total_questions} · ${r.unanswered_questions} unanswered`;say('Your result has been saved.'+(a?.due_date&&timestamp(r.completed_at)>timestamp(a.due_date)?' Submitted late.':''));$('attempt-history').hidden=false;await showHistory();await showDiagnosticResult(attempt);await nextTicket(r.correct_answers);$('result').scrollIntoView({behavior:'smooth',block:'start'});}catch{say('Submission could not be confirmed. Try submitting again.');}finally{busy=false;if(!ended)render();}}
function timer(){if(deadline===null)return;const s=Math.max(0,Math.ceil((deadline-performance.now())/1000));$('timer').textContent=`Time left: ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(s===0){for(const b of $('options').querySelectorAll('button'))b.disabled=true;if(!busy&&!ended){clearInterval(tick);finish(true);}}}
async function begin(){if(busy)return;busy=true;$('start').disabled=true;say('Opening assessment…');try{attempt=await rpc('start_assessment',{p_student_id:student,p_assessment_id:assessment});const timing=await rpc('get_assessment_timing',{p_attempt_id:attempt});if(timing.remaining_seconds!==null)deadline=performance.now()+Number(timing.remaining_seconds)*1000;questions=await rpc('get_assessment_questions',{p_attempt_id:attempt});if(!questions.length)throw Error('No questions');$('start').hidden=true;$('attempt-history').hidden=true;$('previous-attempts-panel').hidden=true;$('result').hidden=true;$('diagnostic-revision').hidden=true;$('runner').hidden=false;say('');busy=false;render();if(timing.completed){await finish(true);return;}if(deadline!==null){tick=setInterval(timer,250);timer();}else $('timer').textContent='Untimed';}catch{say('Unable to open assessment. Check your connection and try again.');}finally{busy=false;$('start').disabled=false;}}
$('prev').onclick=()=>{index--;render();$('prompt').focus();};$('next').onclick=()=>{index++;render();$('prompt').focus();};$('finish').onclick=()=>finish();$('start').onclick=begin;
try{const {data,error}=await db.auth.getUser();if(error||!data.user?.is_anonymous)throw Error('Student session required');const list=await rpc('get_student_assessments',{p_student_id:student});a=list.find(x=>x.assessment_id===assessment);if(!a)throw Error('Assessment unavailable');$('title').textContent=a.title;const isTicket=parseTicketTitle(a.title);if(isTicket&&$('assessment-kicker'))$('assessment-kicker').textContent='EXIT TICKET · '+isTicket.label.toUpperCase();$('intro').textContent=`${a.question_count} questions. ${a.time_limit_minutes?'You have '+a.time_limit_minutes+' minutes. The timer continues if you leave this page.':'There is no time limit.'} Answers save as you select them.`;const dueStatus=$('assessment-due-status');if(a.due_date){dueStatus.textContent=dueLabel(a.due_date)+(timestamp(a.due_date)<Date.now()?' — overdue. You can still submit.':' — you can still submit after the due date.');}$('start').textContent=Number(a.attempt_count)>Number(a.completed_attempts)?'Resume assessment':a.completed_attempts?'Start a new attempt':'Begin assessment';$('start').hidden=Number(a.attempt_count)>=10&&Number(a.attempt_count)===Number(a.completed_attempts);await showHistory(true);}catch{say('Assessment unavailable. Return to your learning dashboard and check your student session.');}

for(const link of document.querySelectorAll('a[href="student.html"], a[href^="student.html#"]')){
 if(student){const target=link.getAttribute('href').includes('#')?'#past-work':'#work';link.href='student.html?'+new URLSearchParams({membership:student})+target;}
}
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
async function showHistory(restore=false){
 const out=$('attempt-history'),panel=$('previous-attempts-panel');out.hidden=false;out.textContent='Loading previous attempts…';
 try{
  const all=await rpc('student_attempt_history',{p_student_id:student});
  const past=completedAttempts(all,assessment);out.replaceChildren();
  if(!past.length){if(Number(a.completed_attempts)>0){panel.hidden=false;out.textContent='Saved attempts could not be retrieved. Refresh to try again.';}else panel.hidden=true;return;}
  const scores=node('div');scores.className='history-scores';
  for(const [label,value] of [['Personal best',Math.max(...past.map(t=>Number(t.score)))],['Latest score',past[0].score]]){const tile=node('div');tile.append(node('span',label),node('strong',value+'%'));scores.append(tile);}
  out.append(scores,renderAttemptHistory(db,past,{heading:false}));panel.hidden=false;$('review-marked-answers').hidden=false;if(location.hash==='#attempt-history')panel.open=true;if(restore&&isDiagnostic()&&Number(a.attempt_count)===Number(a.completed_attempts)){ $('result').querySelector('h2').textContent='Your diagnostic results';await showDiagnosticResult(past[0].attempt_id,past[0]);}
 }catch(e){panel.hidden=false;out.textContent='Previous attempts could not be loaded. Refresh to retry.';}
}

async function nextTicket(score){
 const parsed=parseTicketTitle(a?.title),out=$('exit-ticket-next');if(!parsed||!out)return;
 out.hidden=false;out.replaceChildren(node('p',stageAdvice(Number(score),parsed.stage)));
 try{
  const list=await rpc('get_student_assessments',{p_student_id:student}),next=nextAssignedStage(list,a);
  if(next){const link=node('a',Number(next.completed_attempts)?'Review '+parseTicketTitle(next.title).label+' ticket':'Continue to '+parseTicketTitle(next.title).label+' ticket');link.className='btn';link.href='assessment.html?'+new URLSearchParams({student,assessment:next.assessment_id});out.append(link);}
  else if(parsed.index<2)out.append(node('p','Your teacher can assign the next stage when you are ready.'));
 }catch{out.append(node('p','Return to My Tasks to find the next exit ticket.'));}
}
