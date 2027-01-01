import {overviewSummary,loadClassSkillSignals} from './class-overview-model.js?v=20261229-launchdesk1';
import {getChecklist} from './assessment-checklist.js?v=20261228-advanced-final1';
import {goTeacherPanel} from './lesson-launcher.js?v=20270101-workspace1';
import {dueLabel} from './assessment-status.js?v=20261228-advanced-final1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(label,fn)=>{const b=el('button',label,'td-button');b.type='button';b.addEventListener('click',fn);return b;};
function card(title){const d=el('section',undefined,'td-card');d.append(el('h3',title));return d;}
function detail(label,children){const d=el('details');d.append(el('summary',label),...children);return d;}
function analyse(id){
 // Hash route triggers the dashboard panel switch. The existing analysis
 // handler selects the requested published assessment, not merely the first.
 location.hash='analysis';document.dispatchEvent(new CustomEvent('viorosa:analyse-assessment',{detail:{id}}));
}
function renderTaskList(root,items,empty){
 if(!items.length){root.append(el('p',empty,'td-muted'));return;}
 const table=el('div',undefined,'td-task-list');
 for(const a of items){
  const row=el('article',undefined,'td-task');
  row.append(el('strong',a.title),el('small',(a.kind==='assessment'?'Assessment':'Lesson / revision task')+' · '+dueLabel(a.due)),el('p',a.pending+' of '+a.total+' still to complete'));
  row.append(button(a.kind==='assessment'?'View assessment checklist':'View assignments',()=>goTeacherPanel(a.kind==='assessment'?'assessment-checklist':'assignments')));
  table.append(row);
 }
 root.append(table);
}
export function initClassOverview(db,classroom,onRefresh){
 const root=document.getElementById('class-glance'),nav=document.querySelector('a[href="#overview"]');
 if(!root||!nav)return {update(){}};
 root._glanceCleanup?.();
 let snapshot=null,checklist=null,seq=0,evidenceSeq=0,disposed=false,preferred='',requested=false,manualLoading=false,refreshAgain=false;
 const refresh=document.getElementById('glance-refresh'),out=document.getElementById('glance-output'),status=document.getElementById('glance-status');
 function draw(){
  const model=overviewSummary(classroom,snapshot,checklist);out.replaceChildren();evidenceSeq++;
  if(model.lessonAvailable&&Number.isFinite(snapshot.loadedAt))out.append(el('p','Lesson completion as at '+new Date(snapshot.loadedAt).toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})+'. Use Refresh class overview for new activity.','td-muted'));
  if(!model.lessonAvailable||!model.assessmentAvailable)out.append(el('p','Some task records are not available. Counts below describe only the confirmed records; no missing results are treated as incomplete.','td-notice'));
  if(model.invalid)out.append(el('p',model.invalid+' inconsistent or duplicate record(s) excluded. Refresh to verify.','td-notice'));
  const metrics=el('div',undefined,'td-metrics');
  for(const [value,label] of [[model.overdue.length,'Overdue tasks with outstanding work'],[model.people.length,'Students with confirmed overdue work'],[model.upcoming.length,'Tasks due in the next 7 days']]){
   const d=el('div');d.append(el('strong',model.lessonAvailable||model.assessmentAvailable?String(value):'—'),el('small',label));metrics.append(d);
  }out.append(metrics);
  const overdue=card('Needs a check-in');
  if(model.people.length){
   overdue.append(el('p','These students have confirmed outstanding work past its due date. This does not identify a learning gap.','td-muted'));
   const lists=model.people.map(s=>{const n=el('div',undefined,'td-checkin');n.append(el('strong',s.username),el('p',s.lessons.length+' lesson/revision · '+s.assessments.length+' assessment overdue'));
    if(s.lessons.length)n.append(el('p','Lessons: '+s.lessons.join('; '),'td-muted'));
    if(s.assessments.length)n.append(el('p','Assessments: '+s.assessments.join('; '),'td-muted'));return n;});
   overdue.append(detail('View students and outstanding tasks ('+model.people.length+')',lists));
  }else overdue.append(el('p',model.lessonAvailable&&model.assessmentAvailable?'No confirmed overdue work in this class.':'No confirmed overdue work in the available records.','td-muted'));
  overdue.append(button('Open student progress',()=>goTeacherPanel('students')));out.append(overdue);
  const workload=card('Upcoming and overdue work'),over=el('details'),up=el('details');
  over.append(el('summary','Overdue ('+model.overdue.length+')'));up.append(el('summary','Due within seven days ('+model.upcoming.length+')'));up.open=true;
  renderTaskList(over,model.overdue,'No overdue tasks with confirmed outstanding work.');renderTaskList(up,model.upcoming,'No outstanding tasks due in the next seven days in the available records.');
  workload.append(over,up,el('p',model.laterCount+' other tasks with outstanding work (later or no deadline).','td-muted'));out.append(workload);
  const learning=card('Common learning gaps');
  if(!model.assessmentAvailable){learning.append(el('p','Assessment records unavailable. Refresh before interpreting results.','td-notice'));out.append(learning);return;}
  if(!model.evidenceChoices.length){learning.append(el('p','No published assessment with a completed attempt yet. Results will appear after students submit.','td-muted'));out.append(learning);return;}
  learning.append(el('p','Select a published assessment. Based on verified first-attempt answers only: at least two students must have a confirmed accuracy below 70%, with at least two checked answers and half the skill questions answered per student.','td-muted'));
  const picker=el('select');picker.setAttribute('aria-label','Assessment for common learning gaps');
  for(const a of model.evidenceChoices){const o=el('option',a.title+' ('+a.completed+' completed)');o.value=a.id;picker.append(o);}
  picker.value=model.evidenceChoices.some(a=>a.id===preferred)?preferred:model.evidenceChoices[0].id;
  const signal=el('div',undefined,'td-signals');signal.setAttribute('aria-live','polite');
  const label=el('label');label.append(el('span','Assessment to review'),picker);
  const open=button('Open analysis and intervention groups',()=>analyse(picker.value));
  learning.append(label,signal,open);out.append(learning);
  async function check(){
   preferred=picker.value;const token=++evidenceSeq,id=preferred;signal.textContent='Checking selected assessment responses…';
   try{
    const data=await loadClassSkillSignals(db,classroom,id,checklist.rows);
    if(disposed||token!==evidenceSeq)return;signal.replaceChildren();
    signal.append(el('p',data.completed+' of '+data.total+' students with verified first completed attempts.','td-muted'));
    if(data.summary.length){
     for(const s of data.summary.slice(0,6)){
      const n=el('div',undefined,'td-signal');n.append(el('strong',s.label),el('p',s.needsReview+' of '+s.checked+' students with sufficient checked evidence below 70%'));const bar=el('progress');bar.value=s.needsReview;bar.max=s.checked;bar.setAttribute('aria-label',s.needsReview+' of '+s.checked+' students to review');n.append(bar);signal.append(n);
     }
     if(data.summary.length>6)signal.append(el('p','Showing six most shared gaps. Open full analysis for all checked skills.','td-muted'));
    }else signal.append(el('p','No shared gap meets the evidence threshold. This is not evidence of mastery; inspect individual results in Analysis.','td-notice'));
    if(data.limited||data.none)signal.append(el('p',data.limited+' students need an evidence check · '+data.none+' without a completed first attempt.','td-muted'));
    if(Object.values(data.warnings).some(n=>n>0))signal.append(el('p','Some question or response records were excluded; review individual evidence before acting.','td-notice'));
   }catch{if(!disposed&&token===evidenceSeq)signal.textContent='Checked skill results unavailable. Open analysis or refresh to try again.';}
  }
  picker.onchange=check;void check();
 }
 async function load(){
  if(disposed||requested)return;requested=true;const token=++seq;evidenceSeq++;refresh.disabled=true;checklist=null;status.textContent='Refreshing published assessment completion…';draw();
  try{const current=await getChecklist(db,classroom);if(disposed||token!==seq)return;checklist=current;status.textContent='Assessment records updated '+new Date().toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})+'.';}
  catch{if(!disposed&&token===seq)status.textContent='Assessment completion could not be loaded. Lesson records, if available, are shown independently.';}
  finally{if(!disposed&&token===seq){requested=false;refresh.disabled=false;if(refreshAgain){refreshAgain=false;void load();}else draw();}}
 }
 async function manual(){if(requested||manualLoading)return;manualLoading=true;refresh.disabled=true;status.textContent='Refreshing class records…';
  try{if(onRefresh)await onRefresh();}
  catch{snapshot=null;status.textContent='Lesson records could not be refreshed.';}
  finally{manualLoading=false;if(!disposed){refresh.disabled=false;await load();}}
 }
 refresh.onclick=manual;
 function opened(){if(!location.hash||location.hash==='#overview')void load();}
 function changed(){checklist=null;evidenceSeq++;if(!location.hash||location.hash==='#overview'){if(requested)refreshAgain=true;else void load();}}
 nav.addEventListener('click',opened);window.addEventListener('hashchange',opened);window.addEventListener('popstate',opened);
 document.addEventListener('viorosa:assessment-published',changed);
 document.addEventListener('viorosa:assessment-changed',changed);
 root._glanceCleanup=()=>{disposed=true;seq++;evidenceSeq++;nav.removeEventListener('click',opened);window.removeEventListener('hashchange',opened);window.removeEventListener('popstate',opened);document.removeEventListener('viorosa:assessment-published',changed);document.removeEventListener('viorosa:assessment-changed',changed);};
 // Lesson assignments are already loaded by the dashboard. Reuse the same
 // data and recipient scope, rather than issuing another per-student query.
 out.textContent='Loading class records…';status.textContent='';
 return {update(data){if(disposed)return;snapshot=data;if((!location.hash||location.hash==='#overview')&&!manualLoading){if(checklist)draw();else void load();}},refresh:load};
}
