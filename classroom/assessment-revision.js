import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {isNotLearned} from './assessment-diagnostic.js?v=20270101-student-results1';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const topicKey=t=>t.assessmentTopic||t.file.replace(/_hub\.html$|\.html$/,'');
// Derived only from the completed attempts already authorized for this classroom.
export function revisionStats(questions,grouped,completed,cohort=[]){
 const skills=new Map(),attempts=new Map(cohort.map(a=>[String(a.id),a.student_id]));
 for(const q of questions){
  const meta=q.revisionMeta||{skill:q.skill||'Unclassified skill',lesson:q.question_data?.lesson||'',sublesson:''};
  const name=meta.skill||'Unclassified skill',key=[norm(name),norm(meta.lesson),norm(meta.sublesson)].join('|');
  const v=skills.get(key)||{key,name,lesson:meta.lesson||'',sublesson:meta.sublesson||'',unmapped:!!meta.unmapped,questions:0,answered:0,correct:0,incorrect:0,notLearned:0,skipped:0,affected:new Set()};
  v.questions++;
  const seen=new Set();
  const unsure=new Set((q.question_data?.options||[]).filter(o=>isNotLearned(o.text)).map(o=>String(o.id)));
  for(const r of grouped.get(q.id)||[]){
   const id=String(r.attempt_id);
   if(seen.has(id)||r.selected_answer==null||(attempts.size&&!attempts.has(id)))continue;
   seen.add(id);v.answered++;
   if(r.is_correct===true)v.correct++;
   else{
    if(unsure.has(String(r.selected_answer)))v.notLearned++;else v.incorrect++;
    if(attempts.has(id))v.affected.add(attempts.get(id));
   }
  }
  v.skipped+=Math.max(0,completed-seen.size);
  for(const [id,student] of attempts)if(!seen.has(id))v.affected.add(student);
  skills.set(key,v);
 }
 return [...skills.values()].map(v=>({...v,affected:[...v.affected],possible:v.questions*completed,missed:v.incorrect+v.notLearned+v.skipped,accuracy:v.questions*completed?v.correct/(v.questions*completed):null})).sort((a,b)=>(a.accuracy??2)-(b.accuracy??2)||b.affected.length-a.affected.length||a.name.localeCompare(b.name));
}
const aliases={
 'year11_advanced_working-with-functions':{'relations and functions':'relations functions and the vertical line test','even and odd functions':'even odd and neither functions'},
 'year7_linear_relationships':{'coordinates':'the cartesian plane','patterns and tables':'tables of values','graphs':'drawing straight line graphs','rules':'rules and substitution'},
 'year7_integers':{'integer ordering':'number lines and ordering','number lines':'number lines and ordering'}
};
// Use exact catalogue IDs, not guessed/fuzzy names or the whole course.
export function revisionCandidates(topic,stats){
 const suggested=new Map(),unmatched=[];
 if(!topic)return {suggested:[],unmatched:stats.filter(s=>s.missed>0)};
 const key=topicKey(topic);
 for(const s of stats.filter(s=>s.missed>0)){
  if(s.unmapped){unmatched.push(s);continue;}
  const target=norm(s.sublesson)||aliases[key]?.[norm(s.name)]||norm(s.name);
  const group=norm(s.lesson);
  const fields=l=>[norm(l.title),norm(String(l.title||'').replace(/^\d+\s+/,'')),norm(l.sublesson)];
  let matches=topic.lessons.filter(l=>fields(l).includes(target));
  if(matches.length>1&&group){const scoped=matches.filter(l=>norm(l.group)===group);if(scoped.length)matches=scoped;}
  if(!matches.length&&group){matches=topic.lessons.filter(l=>fields(l).includes(group));}
  if(matches.length!==1){unmatched.push(s);continue;}
  const l=matches[0],v=suggested.get(l.id)||{lesson:l,skills:[],students:new Set()};
  v.skills.push(s.name);for(const id of s.affected)v.students.add(id);suggested.set(l.id,v);
 }
 return {suggested:[...suggested.values()].map(x=>({...x,skills:[...new Set(x.skills)],students:[...x.students]})),unmatched};
}
export function annotateRevisionQuestions(questions,topic,metadata){
 return questions.map(q=>{
  const meta=metadata(topic,q);
  return {...q,skill:meta.skill,question_data:{...q.question_data,skill:meta.skill,...(meta.lesson?{lesson:meta.lesson}:{})},revisionMeta:meta};
 });
}
export function renderRevision(db,classroom,assessment,questions,grouped,completed,cohort,students){
 const root=el('section');root.className='revision-panel';root.append(el('h3','Revision priorities & follow-up assignments'));
 if(!completed){root.append(el('p','Recommendations will appear after students complete this assessment.'));return root;}
 const stats=revisionStats(questions,grouped,completed,cohort);
 function section(title,color,ink,open=false){const d=el('details');d.open=open;d.style.cssText='background:'+color+';color:'+ink+';border:1px solid '+ink+'55;border-radius:12px;padding:12px;margin:10px 0';const summary=el('summary',title);summary.style.cssText='cursor:pointer;font-weight:700;padding:4px';d.append(summary);root.append(d);return d;}
 const pending=stats.filter(v=>v.missed>0&&v.answered>0),unchecked=stats.filter(v=>v.answered===0),strong=stats.filter(v=>v.possible>0&&v.correct===v.possible);
 function statsSection(title,items,color,ink,empty,open){const panel=section(title,color,ink,open);if(!items.length)panel.append(el('p',empty));for(const v of items){const card=el('div');card.style.cssText='padding:12px 4px;border-top:1px solid #0002;margin-top:8px';card.append(el('strong',v.name));if(v.lesson&&norm(v.lesson)!==norm(v.name))card.append(el('p',v.lesson));const bar=el('progress');bar.max=100;bar.value=Math.round((v.accuracy??0)*100);bar.style.cssText='width:100%;accent-color:'+ink;bar.setAttribute('aria-label',bar.value+' percent of expected answers correct');card.append(bar);card.append(el('p',v.correct+' of '+v.possible+' correct · '+v.incorrect+' incorrect · '+v.notLearned+' not learned yet · '+v.skipped+' unanswered'));if(v.missed)card.append(el('p',v.affected.length+' student'+(v.affected.length===1?'':'s')+' could benefit from review.'));panel.append(card);}}
 statsSection('Needs more practice',pending,'#f3e0e2','#8b4350','No missed answers among the skills students attempted.',false);
 if(unchecked.length)statsSection('Not answered yet',unchecked,'#f5ebd3','#80652d','All skills were attempted.',false);
 statsSection('Going well',strong,'#e5eddf','#52694b','No skills were answered correctly by every student in this view.',false);
 root.append(el('p','Any incorrect, not-learned or skipped answer is flagged for targeted review. This does not mean the whole class needs reteaching.'));
 const topic=catalog.find(t=>t.region===classroom.curriculum&&topicKey(t)===assessment?.topic_id);
 const panel=section('Recommended revision assignments','#e9e1f1','#59476c',false),{suggested,unmatched}=revisionCandidates(topic,stats);
 if(!topic){panel.append(el('p','No verified lesson mapping for this assessment. Use Assignments to select revision manually.'));return root;}
 panel.append(el('p',suggested.length?'Only lessons matched to observed gaps are shown here. Select those you wish to assign.':'No specific lessons could be recommended from the current evidence.'));
 const names=new Map(students.map(s=>[s.id,s.username]));
 if(unmatched.length){const d=el('details');d.append(el('summary','Skills to review without an exact lesson match'),el('p',unmatched.map(s=>s.name).join(' · ')),el('p','Choose a relevant lesson manually only if appropriate.'));panel.append(d);}
 const form=el('form'),checks=[],list=el('div');form.append(list);
 const picked=new Map(suggested.map(s=>[s.lesson.id,s]));
 function lessonChoice(l,s,parent){
  const card=el('div'),label=el('label'),c=el('input');c.type='checkbox';c.disabled=!classroom.is_active;
  c.style.cssText='width:auto;margin:0;flex:none';label.style.cssText='display:flex;align-items:center;gap:8px;margin:0;padding:2px';
  label.append(c,document.createTextNode(l.title));
  const link=el('a','Preview lesson');link.href='../'+(l.href||l.id);link.target='_blank';link.rel='noopener noreferrer';
  card.style.cssText='padding:12px;background:#faf7f0;border:1px solid #d7c7dd;border-radius:10px;margin:8px 0';card.append(label);
  if(s){card.append(el('p',s.skills.join(' · ')+' — '+s.students.length+' suggested student'+(s.students.length===1?'':'s')));}
  card.append(link);parent.append(card);checks.push({c,l,s});
 }
 for(const s of suggested)lessonChoice(s.lesson,s,list);
 const manual=el('details');manual.append(el('summary','Browse other topic lessons (manual selection)'));form.append(manual);
 for(const l of topic.lessons)if(!picked.has(l.id))lessonChoice(l,null,manual);
 if(!topic.lessons.length){panel.append(el('p','No assignable lessons are listed for this topic.'));return root;}
 const audience=el('select');for(const [v,t] of [['recommended','Students needing each selected lesson'],['manual','Selected students (same recipients for all selected lessons)'],['all','Whole class']])audience.append(new Option(t,v));
 const al=el('label','Assign to');al.append(audience);form.append(al);
 const people=el('div'),note=el('p');form.append(people,note);const picks=[];
 for(const s of students){const l=el('label'),c=el('input');c.type='checkbox';c.style.cssText='width:auto;display:inline-block;margin:0 8px 0 0';l.append(c,document.createTextNode(s.username));people.append(l);picks.push({c,id:s.id});}
 function checked(){return checks.filter(x=>x.c.checked);}
 function renderPeople(){
  people.hidden=audience.value!=='manual';const selected=checked();
  if(audience.value==='recommended'){
   const ids=new Set(selected.flatMap(x=>x.s?.students||[]));
   note.textContent=!selected.length?'Select one or more suggested lessons to preview recipients.':selected.some(x=>!x.s||!x.s.students.length)?'A selected lesson has no verified suggested recipients. Choose manual or whole-class assignment, or deselect it.':ids.size+' student(s): '+[...ids].map(id=>names.get(id)).filter(Boolean).join(', ')+'. Each lesson goes only to students with a gap in its matched skill.';
  }else note.textContent=audience.value==='all'?'All students in this classroom will receive the selected lessons.':'Choose which students receive every selected lesson.';
 }
 audience.onchange=renderPeople;checks.forEach(x=>x.c.onchange=renderPeople);renderPeople();
 const date=el('input');date.type='date';date.disabled=!classroom.is_active;const dl=el('label','Optional due date ');dl.append(date);form.append(dl);
 const button=el('button','Assign selected revision lessons');button.type='submit';button.disabled=!classroom.is_active;const status=el('p');status.setAttribute('role','status');form.append(button,status);panel.append(form);
 if(!classroom.is_active)panel.append(el('p','Reactivate the class before assigning revision.'));
 form.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;const chosen=checked(),all=audience.value==='all',manualIds=picks.filter(x=>x.c.checked).map(x=>x.id);
  const targets=x=>all?[]:audience.value==='manual'?manualIds:x.s?.students||[];
  if(!chosen.length||(!all&&chosen.some(x=>!targets(x).length))){status.textContent='Choose lessons and valid recipients for every lesson.';return;}
  if(!confirm('Assign '+chosen.length+' revision lesson(s) to '+(all?'the whole class':audience.value==='recommended'?'the students identified for each lesson':manualIds.length+' selected students')+'?'))return;
  button.disabled=true;let saved=0,skipped=0;
  try{
   const due=date.value?new Date(date.value+'T23:59:59').toISOString():null;
   for(const x of chosen){
    const l=x.l,ids=targets(x);const {data,error}=await db.from('assignments').select('id,audience').eq('class_id',classroom.id).eq('lesson_id',l.id);if(error)throw error;
    if(data.some(a=>a.audience==='whole_class')){skipped++;continue;}
    let remaining=ids;if(!all&&data.length){const r=await db.from('assignment_recipients').select('student_id').in('assignment_id',data.map(a=>a.id));if(r.error)throw r.error;const existing=new Set(r.data.map(a=>a.student_id));remaining=ids.filter(id=>!existing.has(id));if(!remaining.length){skipped++;continue;}}
    const result=all?await db.from('assignments').insert({class_id:classroom.id,title:l.title,lesson_id:l.id,due_date:due}):await db.rpc('create_targeted_assignment',{p_class_id:classroom.id,p_title:l.title,p_lesson_id:l.id,p_student_ids:remaining,p_due_date:due});
    if(result.error)throw result.error;saved++;
   }
   status.textContent=saved+' revision lesson(s) assigned; '+skipped+' skipped as already assigned. Reload dashboard to update totals.';checks.forEach(x=>x.c.checked=false);renderPeople();
  }catch{status.textContent='Interrupted; '+saved+' lesson(s) confirmed saved. Reload before retrying.';}
  finally{button.disabled=!classroom.is_active;}
 };
 return root;
}
