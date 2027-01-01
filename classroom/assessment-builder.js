import {parseTicketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {topicDiagnostic,snapshotQuestion} from './assessment-diagnostic.js?v=20270101-student-results1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {advancedYear,advancedTopicOrder,teacherTopicLabel,seniorCourse,gradeLabel} from './course-scope.js?v=20270101-class-courses1';
export async function initAssessmentBuilder(db,classroom){
 const $=id=>document.getElementById(id), el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;}, check=r=>{if(r.error)throw r.error;return r.data;};
 const form=$('assessment-form'), note=$('assessment-status');let selected=new Set(),busy=false,draft=null,saved=0,fullDiagnostic=false,autoTitle="";
 const grade=/10\s*a/i.test(classroom.grade)?"10A":Number(String(classroom.grade).match(/\d+/)?.[0]);
 const region=String(classroom.curriculum).trim().toLowerCase();
 const junior=[7,8].includes(grade)&&['nsw','victoria','ontario','british columbia'].includes(region);
 const course=seniorCourse(classroom),year=advancedYear(classroom),advanced=year!==null,enhanced=junior||advanced;
 // Keep older/senior pools untouched; load only the bank required by this class.
 // The junior file is static, same-origin, and does not read or write student data.
 let bank,bankWarning='';
 form.hidden=true;note.textContent='Loading assessment questions…';
 try{
   bank=year===12?(await import('./assessment-bank-y12-advanced.js?v=20261228-advanced-final1')).advanced12Bank:year===11?(await import('./assessment-bank-y11-advanced.js?v=20261228-advanced-final1')).advanced11Bank:junior?(await import('./assessment-bank-junior.js?v=20261221-9')).juniorBank:(await import('./assessment-bank.js')).bank;
 }catch(error){
   if(year===12){note.textContent='The Year 12 Advanced question bank could not load. Refresh this page and try again.';return;}
   if(junior||advanced){
     try{
       bank=(await import('./assessment-bank.js')).bank;
       if(advanced){bank=bank.filter(q=>q.topic.startsWith('year11_advanced_')).map(q=>({...q,lesson:q.lesson||q.skill}));bankWarning='Showing the original Advanced bank until the expanded Advanced release is installed.';}
       else bankWarning='The expanded junior bank could not load. Showing the original bank; refresh the page to try again.';
     }
     catch(fallbackError){note.textContent='The assessment questions could not load. Refresh this page and try again.';return;}
   }else{note.textContent='The assessment questions could not load. Refresh this page and try again.';return;}
 }
 note.textContent=bankWarning;

 $('assessment-context').textContent=course?('NSW · '+gradeLabel('NSW',course.value)+'. Choose existing questions, or generate a selection and adjust it below.'):`${classroom.curriculum} · ${['ontario','british columbia'].includes(region)?'Grade':'Year'} ${grade||classroom.grade}. Choose existing questions, or generate a selection and adjust it below.`;
 const available=bank.filter(q=>q.grade===grade&&(course?q.topic.startsWith(course.prefix):((region==='ontario'&&q.topic.startsWith('ontario_'))||(region==='british columbia'&&q.topic.startsWith('bc_'))||(region==='victoria'&&q.topic.startsWith('vic_'))||(region==='nsw'&&/^year(?:[789]_|10-core\/|1[12]_(?:standard2?|advanced|extension1)_)/.test(q.topic)))));
 const topics=Object.fromEntries([...new Set(available.map(q=>q.topic))].map(k=>[k,catalog.find(t=>t.assessmentTopic===k||t.file===k+'_hub.html'||t.file===k+'.html')?.topic||k]));
 function opts(id,values){$(id).replaceChildren(...values.map(([v,t])=>{const o=el('option',t);o.value=v;return o;}));}
 const topicEntries=Object.entries(topics);if(advanced)topicEntries.sort((a,b)=>advancedTopicOrder(a[0])-advancedTopicOrder(b[0]));
 opts('assessment-topic',topicEntries.map(([key,label])=>[key,teacherTopicLabel(key,label)]));
 let skillSelect=null,lessonSelect=null;
 if(advanced){
   const label=el('label','Lesson (optional)');label.htmlFor='assessment-lesson';
   lessonSelect=document.createElement('select');lessonSelect.id='assessment-lesson';$('assessment-topic').after(label,lessonSelect);
 }
 if(enhanced){
   const label=el('label','Skill (optional)');label.htmlFor='assessment-skill';
   skillSelect=document.createElement('select');skillSelect.id='assessment-skill';
   (lessonSelect||$('assessment-topic')).after(label,skillSelect);
 }
 function activityMatches(q){
   const type=$('assessment-type').value;if(fullDiagnostic)return q.section==='diagnostic';
   return type==='custom_test'||(type==='exam_practice'?['testPrep','bank'].includes(q.section):type==='diagnostic'?(q.section==='diagnostic'||(enhanced&&q.diagnosticEligible===true)):['groups','bank'].includes(q.section));
 }
 function topicRows(){return available.filter(q=>q.topic===$('assessment-topic').value&&activityMatches(q));}
 function refreshFilters(reset,resetSkill=false){
   const rows=enhanced?topicRows():available;
   const difficulty=$('assessment-difficulty'),previous=reset?'':difficulty.value;
   opts('assessment-difficulty',[['','All difficulties'],...[...new Set(rows.map(q=>q.difficulty))].sort().map(x=>[x,x])]);
   if([...difficulty.options].some(o=>o.value===previous))difficulty.value=previous;
   if(lessonSelect){
     const prev=reset?'':lessonSelect.value;
     const present=new Set(rows.filter(q=>!difficulty.value||q.difficulty===difficulty.value).map(q=>q.lesson));
     const ordered=[...new Set(catalog.find(t=>t.assessmentTopic===$('assessment-topic').value)?.lessons.map(l=>l.group)||[])].filter(x=>present.has(x));
     for(const x of present)if(x&&!ordered.includes(x))ordered.push(x);
     opts('assessment-lesson',[['','All lessons'],...ordered.map(x=>[x,x])]);
     if([...lessonSelect.options].some(o=>o.value===prev))lessonSelect.value=prev;
   }
   if(skillSelect){
     const prev=(reset||resetSkill)?'':skillSelect.value;
     const skills=[...new Set(rows.filter(q=>(!difficulty.value||q.difficulty===difficulty.value)&&(!lessonSelect||!lessonSelect.value||q.lesson===lessonSelect.value)).map(q=>q.skill))].sort((a,b)=>a.localeCompare(b));
     opts('assessment-skill',[['','All skills'],...skills.map(x=>[x,x])]);
     if([...skillSelect.options].some(o=>o.value===prev))skillSelect.value=prev;
   }
 }
 refreshFilters(true);
 function pool(){return topicRows().filter(q=>(!$('assessment-visual-only').checked||!!q.visual)&&(!$('assessment-difficulty').value||q.difficulty===$('assessment-difficulty').value)&&(!lessonSelect||!lessonSelect.value||q.lesson===lessonSelect.value)&&(!skillSelect||!skillSelect.value||q.skill===skillSelect.value));}
 let pageIndex=0,selectedOnly=false;const perPage=30;let prevPage,nextPage,toggleReview,pageStatus;
 if(advanced){
   const pager=el('div','');pager.className='assessment-pagination';pager.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0';
   prevPage=el('button','Previous');nextPage=el('button','Next');toggleReview=el('button','Review selected');pageStatus=el('span','');pageStatus.setAttribute('aria-live','polite');
   for(const b of [prevPage,nextPage,toggleReview]){b.type='button';b.className='btn';}
   prevPage.onclick=()=>{pageIndex--;render();};nextPage.onclick=()=>{pageIndex++;render();};toggleReview.onclick=()=>{selectedOnly=!selectedOnly;pageIndex=0;render();};
   pager.append(prevPage,pageStatus,nextPage,toggleReview);$('assessment-options').after(pager);
 }
 function render(){const list=$('assessment-options');list.replaceChildren();const all=pool();if(selectedOnly&&!selected.size)selectedOnly=false;
 const visible=advanced&&selectedOnly?all.filter(q=>selected.has(q.key)):all;
 if(advanced){const pages=Math.max(1,Math.ceil(visible.length/perPage));pageIndex=Math.max(0,Math.min(pageIndex,pages-1));prevPage.disabled=pageIndex===0;nextPage.disabled=pageIndex>=pages-1;toggleReview.disabled=!selected.size;toggleReview.textContent=selectedOnly?'Show all questions':'Review selected';pageStatus.textContent=`Page ${pageIndex+1} of ${pages}`;}
 const questions=advanced?visible.slice(pageIndex*perPage,(pageIndex+1)*perPage):visible;for(const q of questions){const card=el('article','');card.className='question-choice';const l=el('label',''),c=document.createElement('input');c.type='checkbox';c.checked=selected.has(q.key);c.disabled=!!draft||busy;c.onchange=()=>{if(c.checked)selected.add(q.key);else selected.delete(q.key);if(advanced&&selectedOnly)render();else{if(advanced)toggleReview.disabled=!selected.size;count();}};l.append(c,mathElement('span',q.prompt));card.append(l);const meta=el('p',(advanced?q.lesson+' · ':'')+q.skill+' · '+q.difficulty+(q.visual?' · Diagram included':''));meta.className='question-meta';card.append(meta);if(q.visual){const visual=visualElement(q.visual);const img=visual.querySelector('img');if(img)img.loading='lazy';card.append(visual);}const d=el('details','');d.append(el('summary','View answer options and solution'));for(const o of snapshotQuestion(q,$('assessment-type').value==='diagnostic').options)d.append(mathElement('p',o.text+(o.id===q.answer?' ✓':'')));if(q.solution)d.append(mathElement('p',q.solution));card.append(d);list.append(card);}if(!questions.length)list.append(el('p','No questions match these filters. Try another activity or difficulty.'));count();}
 function count(){if($('diagnostic-load'))$('diagnostic-load').disabled=!!draft||busy||!classroom.is_active||!topicDiagnostic(available,$('assessment-topic').value).length;if($('diagnostic-open'))$('diagnostic-open').disabled=!!draft||busy||!classroom.is_active||!available.some(q=>q.section==='diagnostic');$('assessment-count').textContent=`${selected.size} selected · ${pool().length} available · ${pool().filter(q=>q.visual).length} with diagrams`;}
 for(const k of ['assessment-topic','assessment-type','assessment-difficulty','assessment-visual-only',...(lessonSelect?['assessment-lesson']:[]),...(skillSelect?['assessment-skill']:[])])$(k).onchange=()=>{
   if(k==='assessment-topic'&&fullDiagnostic){loadDiagnostic();return;}
   fullDiagnostic=false;selected.clear();selectedOnly=false;pageIndex=0;
   if(enhanced&&['assessment-topic','assessment-type'].includes(k))refreshFilters(true);
   else if(enhanced&&k==='assessment-difficulty')refreshFilters(false);
   else if(advanced&&k==='assessment-lesson')refreshFilters(false,true);
   render();
 };
 function loadDiagnostic(){
   if(draft||busy||!classroom.is_active)return;
   const rows=topicDiagnostic(available,$('assessment-topic').value);
   if(!rows.length||rows.length>100){fullDiagnostic=false;selected.clear();selectedOnly=false;pageIndex=0;refreshFilters(true);render();note.textContent=rows.length?'This diagnostic exceeds the 100-question assignment limit. Use the regular diagnostic selection.':'No ready-made diagnostic is available for this topic. Choose questions using the regular builder.';return;}
   fullDiagnostic=true;$('assessment-type').value='diagnostic';$('assessment-visual-only').checked=false;
   refreshFilters(true);$('assessment-difficulty').value='';if(lessonSelect)lessonSelect.value='';if(skillSelect)skillSelect.value='';
   const title=topics[$('assessment-topic').value]+' — Topic diagnostic';if(!$('assessment-title').value||$('assessment-title').value===autoTitle){$('assessment-title').value=title;autoTitle=title;}
   // A baseline does not need a timer. Teachers may choose one before publication.
   $('assessment-time').value='';selected=new Set(rows.map(q=>q.key));selectedOnly=true;pageIndex=0;render();
   note.textContent='Full topic diagnostic loaded ('+rows.length+' questions, '+new Set(rows.map(q=>q.skill)).size+' skills). Review the selection, add a due date if desired, then publish. Students can select “I haven’t learned this yet”.';
 }
 if($('diagnostic-load'))$('diagnostic-load').onclick=loadDiagnostic;
 if($('diagnostic-open'))$('diagnostic-open').onclick=()=>{if($('assessment-create-disclosure'))$('assessment-create-disclosure').open=true;loadDiagnostic();$('assessment-topic').focus();};
 function shuffle(p){for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]];}return p;}
 // Treat number swaps and repeated single-point labels as the same question family.
 // Select one from each family before selecting further variants.
 function family(q){
   if(advanced&&q.questionFamily)return q.lesson+'|'+q.skill+'|'+q.questionFamily;
   return q.prompt.toLowerCase()
     .replace(/[-−]?\d+(?:\.\d+)?/g,'#')
     .replace(/\b(?:point|of|between|and|labelled point) [a-z]\b/g,m=>m.slice(0,-1)+'@')
     .replace(/\s+/g,' ').trim()+(q.visual?'|diagram':'|text');
 }
 function varietyOrder(rows){
   const families=new Map();
   for(const q of shuffle(rows.slice())){const k=family(q);if(!families.has(k))families.set(k,[]);families.get(k).push(q);}
   const buckets=shuffle([...families.values()]);const out=[];
   while(buckets.some(b=>b.length))for(const b of buckets)if(b.length)out.push(b.shift());
   const unique=[],reused=[],seen=new Set();
   for(const q of out){const key=q.visual?.path;if(key&&seen.has(key)){reused.push(q);continue;}if(key)seen.add(key);unique.push(q);}
   return [...unique,...reused];
 }
 function diverseSelection(rows,n){
   n=Math.min(n,rows.length);
   const diagrams=rows.filter(q=>q.visual),text=rows.filter(q=>!q.visual);
   // Maintain representation of visual questions when they make up the majority of the chosen skill.
   if(diagrams.length>=rows.length/2&&diagrams.length){
     const visualCount=Math.min(diagrams.length,Math.max(n-text.length,Math.round(n*diagrams.length/rows.length)));
     return shuffle([...varietyOrder(diagrams).slice(0,visualCount),...varietyOrder(text).slice(0,n-visualCount)]);
   }
   return varietyOrder(rows).slice(0,n);
 }
 $('assessment-generate').onclick=()=>{
   const p=shuffle(pool().slice()),n=Number($('assessment-number').value);
   let ordered=p;
   if(enhanced&&skillSelect&&!skillSelect.value){
     const groups=new Map();for(const q of p){const grouping=advanced&&!lessonSelect.value?q.lesson:q.skill;if(!groups.has(grouping))groups.set(grouping,[]);groups.get(grouping).push(q);}
     const queues=shuffle([...groups.values()].map(varietyOrder));ordered=[];
     while(ordered.length<n&&queues.some(a=>a.length)){for(const a of queues)if(a.length&&ordered.length<n)ordered.push(a.shift());}
   }else if(enhanced){ordered=diverseSelection(p,n);}
   selected=new Set(ordered.slice(0,n).map(q=>q.key));if(advanced){selectedOnly=true;pageIndex=0;}render();
   if(selected.size<n)note.textContent=`Only ${selected.size} questions match these filters. Try All skills or All difficulties for a larger selection.`;
   else note.textContent=fullDiagnostic?'Selected '+selected.size+' diagnostic questions. Use Load full topic diagnostic to restore the complete set.':bankWarning;
 };
 $('assessment-clear').onclick=()=>{selected.clear();selectedOnly=false;pageIndex=0;render();};
 async function refresh(){const rows=check(await db.from('assigned_assessments').select('id,title,is_published,due_date').eq('class_id',classroom.id).order('created_at',{ascending:false}));const list=$('assessment-list');list.replaceChildren();for(const a of rows){const p=el('div','');p.className='saved-assessment';p.append(el('strong',a.title),el('p',a.is_published?'Published':'Draft · Not visible to students'),el('p',dueLabel(a.due_date))); const preview=el('a','View assessment');preview.className='btn';preview.href='teacher-assessment.html?'+new URLSearchParams({class:classroom.id,assessment:a.id});p.append(preview);if(a.is_published){const analyse=el('button','Analyse results');analyse.type='button';analyse.className='analysis-shortcut';analyse.onclick=()=>{location.hash='analysis';document.dispatchEvent(new CustomEvent('viorosa:analyse-assessment',{detail:{id:a.id}}));};p.append(analyse);} if(!a.is_published&&classroom.is_active){const b=el('button','Publish saved draft');b.type='button';b.onclick=async()=>{if(!confirm('Publish this draft? Check the question count first.'))return;b.disabled=true;try{check(await db.rpc('publish_assessment',{p_assessment_id:a.id}));await refresh();}catch(e){note.textContent=e.message;}finally{b.disabled=false;}}; // Only offer publication of drafts whose questions can be reviewed.
 const review=el('details','');review.append(el('summary','Review saved questions'));review.ontoggle=async()=>{if(!review.open||review.dataset.loaded)return;try{const qs=check(await db.from('assessment_questions').select('question_number,question_data').eq('assessment_id',a.id).order('question_number'));review.append(el('p',`${qs.length} saved questions`),...qs.map(q=>{const item=el('div','');item.append(mathElement('p',`${q.question_number}. ${q.question_data.prompt}`));if(q.question_data.visual)item.append(visualElement(q.question_data.visual));return item;}));const ticket=parseTicketTitle(a.title);if(ticket){if(qs.length===3&&qs.every(q=>q.question_data?.exitTicket?.stage===ticket.stage))review.append(b);else review.append(el('p','This exit ticket is incomplete. Return to Exit tickets and publish again to finish saving.'));}else if(qs.length)review.append(b);review.dataset.loaded='1';}catch(e){note.textContent=e.message;}};p.append(review);}list.append(p);}if(!rows.length)list.append(el('p','No assessments yet.'));}
 form.hidden=!classroom.is_active||!available.length;if(!available.length)note.textContent='No compatible assessment bank for this class yet.';render();refresh().catch(e=>note.textContent=e.message);document.addEventListener?.('viorosa:assessment-published',()=>refresh().catch(e=>note.textContent=e.message));
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;if(advanced&&!draft&&/^Exit ticket\s*:/i.test($('assessment-title').value.trim())){note.textContent='Use the Exit tickets tab to create an exit ticket with the three matching question identifiers.';return;}const publish=e.submitter?.value==='publish';const qs=pool().filter(q=>selected.has(q.key));if(!qs.length||qs.length>100){note.textContent='Choose 1–100 questions.';return;}busy=true;const controls=[...form.querySelectorAll('input,select,button')];controls.forEach(x=>x.disabled=true);try{if(!draft){draft=check(await db.rpc('create_assessment',{p_class_id:classroom.id,p_title:$('assessment-title').value,p_assessment_type:$('assessment-type').value,p_topic_id:$('assessment-topic').value,p_due_date:$('assessment-due').value?new Date($('assessment-due').value+'T23:59:59').toISOString():null,p_time_limit_minutes:$('assessment-time').value?Number($('assessment-time').value):null}));} // Reconcile saved rows after a network interruption before retrying.
 const existing=check(await db.from('assessment_questions').select('question_key,question_number').eq('assessment_id',draft).order('question_number'));saved=existing.length;if(existing.some((q,i)=>q.question_key!==qs[i]?.key||q.question_number!==i+1))throw Error('Saved draft differs from selection. Reload and review it.');
 for(let i=saved;i<qs.length;i++){const q=qs[i];note.textContent=`Saving question ${i+1} of ${qs.length}…`;check(await db.rpc('add_assessment_question',{p_assessment_id:draft,p_question_key:q.key,p_question_number:i+1,p_skill:q.skill,p_question_data:snapshotQuestion(q,$('assessment-type').value==='diagnostic'),p_correct_answer:q.answer,p_worked_solution:q.solution}));saved=i+1;}
 if(publish)check(await db.rpc('publish_assessment',{p_assessment_id:draft}));draft=null;saved=0;fullDiagnostic=false;autoTitle='';selected.clear();selectedOnly=false;pageIndex=0;form.reset();if(enhanced)refreshFilters(true);note.textContent=publish?'Assessment published.':'Draft saved.';await refresh();}catch(e){note.textContent=`Could not finish saving: ${e.message}. ${draft?'Retry to continue the same draft.':''}`;}finally{busy=false;controls.forEach(x=>x.disabled=!!draft&&x.tagName!=='BUTTON');for(const k of ['assessment-generate','assessment-clear'])$(k).disabled=!!draft;render();}};
}

function dueLabel(value){if(!value)return 'No due date';const d=new Date(value);return 'Due '+d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});}
