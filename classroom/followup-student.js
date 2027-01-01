import {classroomConfig} from '../classroom-supabase.js';
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import {getFollowupQuestions,PATHS} from './followup-core.js?v=20261229-revision1';
import {loadFollowup,completeFollowup} from './followup-assignment.js?v=20261229-revision1';
import {learningLinks} from './student-heatmap-model.js?v=20261228-studentheat1';
import {ticketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-exit1';
const db=createClient(classroomConfig().url,classroomConfig().key);
const $=id=>document.getElementById(id),el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
const params=new URLSearchParams(location.search),membership=params.get('membership'),assignment=params.get('assignment');
const back='student.html?'+new URLSearchParams({membership:membership||''});
$('back').href=back+'#work';
const status=t=>$('status').textContent=t;
function link(t,href){const a=el('a',t);a.href=href;a.className='btn';return a;}
let loaded,questions,checked=false,completed=false,active=false,busy=false;
function renderQuestions(){
 checked=false;$('questions').replaceChildren();$('score').textContent='';$('retry').hidden=true;$('complete').hidden=true;$('check').disabled=false;
 for(const [i,q] of questions.entries()){
  const field=el('fieldset');field.className='followup-question';field.append(mathElement('legend',(i+1)+'. '+q.prompt),visualElement(q.visual));
  const answer=el('div');answer.className='followup-options';for(const o of [...q.options,{id:'unknown',text:'I don’t know yet'}]){const l=el('label'),input=el('input');input.type='radio';input.name='q'+i;input.value=o.id;l.append(input,mathElement('span',o.text));answer.append(l);}field.append(answer);const feedback=el('div');feedback.className='followup-feedback';feedback.hidden=true;field.append(feedback);$('questions').append(field);
 }
}
$('questions').onsubmit=e=>e.preventDefault();
$('check').onclick=()=>{
 if(checked||busy)return;const chosen=questions.map((q,i)=>$('questions').querySelector('input[name="q'+i+'"]:checked')?.value);if(chosen.some(v=>v===undefined)){$('score').textContent='Choose an answer for all three questions (or I don’t know yet).';return;}
 let score=0;for(const [i,q] of questions.entries()){const correct=chosen[i]===q.answer;score+=Number(correct);const field=$('questions').children[i],feedback=field.querySelector('.followup-feedback');feedback.replaceChildren(el('strong',correct?'Correct':'Incorrect'),mathElement('p','Correct answer: '+q.options.find(o=>o.id===q.answer).text),mathElement('p',q.solution));feedback.className='followup-feedback '+(correct?'correct':'incorrect');feedback.hidden=false;for(const input of field.querySelectorAll('input'))input.disabled=true;}
 checked=true;$('check').disabled=true;$('score').textContent=score+'/3 · '+(score===3?'Well done!':'Review the solutions, then try again if you wish.')+' This self-check score is not a graded mark.';$('retry').hidden=false;$('complete').hidden=completed||!active;
};
$('retry').onclick=renderQuestions;
$('complete').onclick=async()=>{if(!checked||completed||busy||!active)return;busy=true;$('complete').disabled=true;status('Saving completion…');try{await completeFollowup(db,membership,assignment);completed=true;$('complete').hidden=true;status('Revision completed. Your teacher can see that this task is done.');$('next-links').append(link('Back to My Past Tasks',back+'#past-work'));}catch(e){status('Could not confirm completion. Please try again.');console.error(e);}finally{busy=false;$('complete').disabled=false;}};
async function start(){
 if(!membership||!assignment)throw Error('Open revision practice from My Tasks.');
 loaded=await loadFollowup(db,membership,assignment);completed=loaded.completed;active=loaded.classroom.is_active;const {task,member,classroom}=loaded;
 questions=await getFollowupQuestions(task.lesson,task.stage);$('title').textContent=task.lesson.title;$('class-meta').textContent=classroom.class_name+' · '+task.stage.label+' revision';
 $('due').textContent=loaded.assignment.due_date?'Due '+new Date(loaded.assignment.due_date).toLocaleDateString('en-AU')+(Date.parse(loaded.assignment.due_date)<Date.now()&&!completed?' · Overdue — you can still complete this task':''):'No due date';
 $('instruction').textContent=PATHS.find(p=>p.id===task.path).instruction;
 const links=learningLinks(task.lesson,member.id,task.stage);$('resources').append(link('Review the notes',links.notes),link('Practise the skills',links.skill));
 $('next-links').append(el('p','Revision completion is separate from your exit-ticket results. You can revisit your assigned exit ticket when you feel ready.'));
 try{const {data,error}=await db.rpc('get_student_assessments',{p_student_id:member.id});if(!error&&Array.isArray(data)&&active){
 const preferred=task.path==='extend'?task.stage.id:task.source;const entries=data.filter(a=>a.title===ticketTitle(task.lesson,preferred)&&(!a.topic_id||a.topic_id===task.lesson.topic)&&a.is_published!==false&&Number(a.question_count)===3);
 if(entries.length===1&&(Number(entries[0].attempt_count)<10||Number(entries[0].attempt_count)>Number(entries[0].completed_attempts)))$('next-links').append(link('Open assigned exit ticket','assessment.html?'+new URLSearchParams({student:member.id,assessment:entries[0].assessment_id})));
 }}catch{}
 $('next-links').append(link('Return to My Tasks',back+'#work'));$('practice').hidden=false;$('next').hidden=false;renderQuestions();status(completed?'This task is already complete. You can revisit the practice.':active?'':'This class is archived. You can review the questions but cannot submit completion.');
}
db.auth.onAuthStateChange?.((event,session)=>{if(event==='SIGNED_OUT'){$('practice').hidden=true;location.href='join.html';}});
try{await start();}catch(e){status(e.message||'Revision practice could not be opened. Return to My Tasks and try again.');$('signin').hidden=false;console.error(e);}
