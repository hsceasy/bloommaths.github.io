import {assessmentGroupPanel} from './intervention-groups.js?v=20261229-intervention1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
import {renderRevision,annotateRevisionQuestions} from './assessment-revision.js?v=20270101-analysis-closed1';
import {renderUnitPlanner,unitEvidence} from './unit-planner.js?v=20270101-unit-outline1';
import {isNotLearned} from './assessment-diagnostic.js?v=20261228-unit1';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
async function pages(query){const rows=[];for(let i=0;;i+=500){const {data,error}=await query().order('id').range(i,i+499);if(error)throw error;rows.push(...data);if(data.length<500)return rows;}}
export function selectCompleted(attempts,students,mode){
 const members=new Set(students.map(s=>s.id)),byStudent=new Map();
 for(const a of attempts){if(!a.completed_at||!members.has(a.student_id)||(mode==='first'?Number(a.attempt_number)!==1:Number(a.attempt_number)<=1))continue;const old=byStudent.get(a.student_id);if(!old||Number(a.attempt_number)>Number(old.attempt_number))byStudent.set(a.student_id,a);}
 return [...byStudent.values()];
}
export function groupResults(questions,responses,cohort){
 const qs=new Set(questions.map(q=>q.id)),ids=new Set(cohort.map(a=>a.id)),grouped=new Map(),seen=new Set();
 for(const r of responses){if(!ids.has(r.attempt_id)||!qs.has(r.question_id)||r.selected_answer==null)continue;const key=r.attempt_id+'|'+r.question_id;if(seen.has(key))continue;seen.add(key);if(!grouped.has(r.question_id))grouped.set(r.question_id,[]);grouped.get(r.question_id).push(r);}
 return grouped;
}
function diagnosticSummary(context){
 const d=el('details');d.className='unit-analysis-summary';d.open=false;d.append(el('summary','Class skill breakdown'),el('p','Correct percentages are among answered questions. “Not learned yet” and skipped responses are shown separately; interpret small samples cautiously.'));
 const wrap=el('div');wrap.className='unit-table-wrap';const table=el('table');table.className='unit-table';
 const head=el('thead'),tr=el('tr');for(const name of ['Skill','Questions','Correct','Not learned yet','Skipped']){const th=el('th',name);th.scope='col';tr.append(th);}head.append(tr);table.append(head);
 const body=el('tbody'),data=unitEvidence(context).groups.flatMap(g=>g.subskills);
 data.sort((a,b)=>(a.accuracy??2)-(b.accuracy??2)||a.name.localeCompare(b.name));
 for(const s of data){const row=el('tr'),skill=el('th',s.name);skill.scope='row';row.append(skill,el('td',String(s.questions)),el('td',s.accuracy===null?'—':Math.round(s.accuracy*100)+'% ('+s.correct+'/'+s.answered+')'),el('td',String(s.notLearned)),el('td',String(s.skipped)));body.append(row);}
 table.append(body);wrap.append(table);d.append(wrap);return d;
}
export function initAnalysis(db,classroom){
 const root=document.getElementById('analysis');if(root.dataset.ready)return;root.dataset.ready='1';
 const picker=document.getElementById('analysis-select'),mode=document.getElementById('analysis-mode'),out=document.getElementById('analysis-output');let seq=0,assessments=[],activeView='analysis';
 async function render(){
  const token=++seq,id=picker.value,view=mode.value;
  if(!id){out.textContent='Choose a published assessment.';return;}
  const assessment=assessments.find(a=>a.id===id);if(!assessment){out.textContent='Choose a published assessment from this class.';return;}
  out.textContent='Loading results…';
  try{
   const [rawQuestions,attempts,students]=await Promise.all([
    pages(()=>db.from('assessment_questions').select('id,question_number,question_data,correct_answer,worked_solution,skill').eq('assessment_id',id)),
    pages(()=>db.from('assessment_attempts').select('id,student_id,attempt_number,completed_at,score').eq('assessment_id',id)),
    pages(()=>db.from('students').select('id,username').eq('class_id',classroom.id))]);
   const {questionMetadata}=await import('./student-diagnostic-results.js?v=20270101-targeted-revision1');
   const questions=annotateRevisionQuestions(rawQuestions,assessment.topic_id,questionMetadata);
   const cohort=selectCompleted(attempts,students,view),members=new Set(students.map(s=>s.id));
   const responses=await pages(()=>db.from('assessment_responses').select('id,attempt_id,question_id,selected_answer,is_correct').eq('assessment_id',id));
   if(token!==seq)return;
   const grouped=groupResults(questions,responses,cohort);
   const context={classroom,assessment,questions,grouped,completed:cohort.length,students,mode:view};
   out.replaceChildren();
   const metrics=el('div');metrics.className='grid';
   for(const [label,value] of [['Students completed',cohort.length+' / '+students.length],['Class average',cohort.length?Math.round(cohort.reduce((s,a)=>s+Number(a.score),0)/cohort.length)+'%':'—'],['Students with unfinished attempts',new Set(attempts.filter(a=>!a.completed_at&&members.has(a.student_id)).map(a=>a.student_id)).size]]){
    const d=el('div');d.className='metric';d.append(el('small',label),el('h2',value));metrics.append(d);
   }
   out.append(metrics);
   const tabs=el('div');tabs.className='analysis-view-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Assessment results views');
   const analysis=el('div'),planner=renderUnitPlanner(context),intervention=el('div');
   const a=el('button','Analysis'),b=el('button','Plan my unit'),g=el('button','Intervention groups');a.type=b.type=g.type='button';
   analysis.id='analysis-results-view';planner.id='analysis-unit-view';intervention.id='analysis-intervention-view';a.setAttribute('aria-controls',analysis.id);b.setAttribute('aria-controls',planner.id);g.setAttribute('aria-controls',intervention.id);
   let interventionLoaded=false;
   function show(v){activeView=v;analysis.hidden=v!=='analysis';planner.hidden=v!=='planner';intervention.hidden=v!=='intervention';a.setAttribute('aria-pressed',String(v==='analysis'));b.setAttribute('aria-pressed',String(v==='planner'));g.setAttribute('aria-pressed',String(v==='intervention'));
    if(v==='intervention'&&!interventionLoaded){interventionLoaded=true;intervention.append(assessmentGroupPanel({classroom,assessment,questions,attempts,responses,students,mode:view}));}
   }
   a.onclick=()=>show('analysis');b.onclick=()=>show('planner');g.onclick=()=>show('intervention');tabs.append(a,b,g);out.append(tabs,analysis,planner,intervention);
   if(!cohort.length)analysis.append(el('p','No completed attempts in this view yet.'));
   else analysis.append(diagnosticSummary(context));
   analysis.append(renderRevision(db,classroom,assessment,questions,grouped,cohort.length,cohort,students));
   const detail=el('details');detail.append(el('summary','View detailed question results'),el('p','Percentages here count answered questions only. Skipped questions are listed separately.'));analysis.append(detail);
   for(const q of questions.slice().sort((a,b)=>a.question_number-b.question_number)){
    const rs=grouped.get(q.id)||[],correct=rs.filter(r=>r.is_correct).length;
    const unsure=new Set((q.question_data.options||[]).filter(o=>isNotLearned(o.text)).map(o=>String(o.id))),unknown=rs.filter(r=>!r.is_correct&&unsure.has(String(r.selected_answer))).length;
    const d=el('details');d.className='analysis-question';
    d.append(el('summary','Question '+q.question_number+' · '+rs.length+' answered · '+correct+' correct · '+(rs.length?Math.round(correct/rs.length*100)+'% accuracy':'No answers')),el('p',(rs.length-correct-unknown)+' incorrect · '+unknown+' not learned yet · '+(cohort.length-rs.length)+' unanswered'),el('p',q.skill),mathElement('h3',q.question_data.prompt));
    if(q.question_data.visual)d.append(visualElement(q.question_data.visual));
    for(const opt of q.question_data.options){const count=rs.filter(r=>String(r.selected_answer)===String(opt.id)).length;const line=el('div');line.append(mathElement('p',opt.text+(String(opt.id)===String(q.correct_answer)?' (correct answer)':'')+' — '+count+' selected'));const bar=el('progress');bar.max=Math.max(1,rs.length);bar.value=count;bar.setAttribute('aria-label',count+' of '+rs.length+' answers');line.append(bar);d.append(line);}
    d.append(el('h3','Worked solution'),mathElement('p',q.worked_solution||'No worked solution available.'));detail.append(d);
   }
   show(activeView);
  }catch(error){if(token===seq)out.textContent='Could not load analysis. Refresh and try again.';}
 }
 async function refresh(preferred){
  const token=++seq;out.textContent='Loading assessments…';
  try{
   const rows=await pages(()=>db.from('assigned_assessments').select('id,title,topic_id').eq('class_id',classroom.id).eq('is_published',true));
   if(token!==seq)return;assessments=rows;
   const old=typeof preferred==='string'?preferred:picker.value;
   picker.replaceChildren(new Option('Choose an assessment',''),...rows.map(a=>new Option(a.title,a.id)));
   if(rows.some(a=>a.id===old))picker.value=old;else if(rows.length)picker.value=rows[0].id;
   await render();
  }catch(error){if(token===seq)out.textContent='Could not load assessments.';}
 }
 picker.onchange=()=>{activeView='analysis';render();};mode.onchange=render;
 document.getElementById('analysis-refresh').onclick=()=>refresh();
 document.querySelector('a[href="#analysis"]').addEventListener('click',()=>refresh());
 document.addEventListener('viorosa:analyse-assessment',e=>{activeView='analysis';mode.value='first';refresh(e.detail?.id);});
 if(location.hash==='#analysis')refresh();
}
