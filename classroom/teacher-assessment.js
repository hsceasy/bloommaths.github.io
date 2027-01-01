import {classroomContext} from './co-teacher-workspace.js?v=20270101-cofull1';
import {classroomConfig} from '../classroom-supabase.js';
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
let db=createClient(classroomConfig().url,classroomConfig().key);
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search), classId=params.get('class'), assessmentId=params.get('assessment');
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const check=r=>{if(r.error)throw r.error;return r.data;};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
$('answers').checked=false;
$('answers').onchange=()=>{for(const s of document.querySelectorAll('.solution'))s.hidden=!$('answers').checked;};
$('print').onclick=()=>window.print();
try{
 if(!uuid.test(classId||'')||!uuid.test(assessmentId||''))throw Error('Invalid assessment');
 const user=check(await db.auth.getUser()).user;if(!user||user.is_anonymous)throw Error('Teacher session required');
 const teacher=check(await db.from('teachers').select('is_approved').eq('id',user.id).single());if(!teacher.is_approved)throw Error('Approval required');
 const ctx=await classroomContext(db,user.id,classId);const classroom=ctx.classroom;db=ctx.client;
 $('back').href='dashboard.html?'+new URLSearchParams({class:classroom.id})+'#assessment-builder';
 const a=check(await db.from('assigned_assessments').select('id,title,is_published,due_date,time_limit_minutes').eq('id',assessmentId).eq('class_id',classroom.id).single());
 const qs=check(await db.from('assessment_questions').select('question_number,question_data,correct_answer,worked_solution').eq('assessment_id',a.id).order('question_number'));
 $('title').textContent=a.title;
 $('meta').textContent=[classroom.class_name,classroom.curriculum+' · '+classroom.grade,a.is_published?'Published':'Draft',`${qs.length} questions`,a.time_limit_minutes?`${a.time_limit_minutes} minutes`:'Untimed',a.due_date?'Due '+new Date(a.due_date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'No due date'].join(' · ');
 for(const q of qs){const card=node('article');card.className='preview-question';const data=q.question_data;card.append(mathElement('h2',`${q.question_number}. ${data.prompt}`));if(data.visual)card.append(visualElement(data.visual));const options=node('ol');options.type='A';for(const o of data.options)options.append(mathElement('li',o.text));card.append(options);const solution=node('div');solution.className='solution';solution.hidden=true;const i=data.options.findIndex(o=>o.id===q.correct_answer);solution.append(mathElement('strong',i>=0?`Correct answer: ${String.fromCharCode(65+i)}. ${data.options[i].text}`:'Correct answer unavailable'),mathElement('p',q.worked_solution||'No worked solution available.'));card.append(solution);$('questions').append(card);}
 if(!qs.length)$('questions').append(node('p','No questions have been saved to this draft yet.'));
 $('preview').hidden=false;$('status').textContent='';
}catch(e){$('status').textContent='Assessment unavailable. Sign in as a teacher and open an assessment from your own classroom.';}
