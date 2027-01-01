import {heatmapGroupPanel} from './intervention-groups.js?v=20261229-intervention1';
import {renderFollowupPlanner} from './followup-teacher.js?v=20261229-tracker1';
import {ticketsForYear} from './exit-ticket-core.js?v=20261228-exit1';
import {advancedYear,advancedTopicOrder} from './course-scope.js?v=20261228-advanced-final1';
import {loadHeatmap,heatmapModel,summarise,scoreOutOfThree} from './exit-ticket-heatmap-model.js?v=20261228-heat1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
const short={foundation:'F',application:'A',mastery:'M'};
const shortStatus={unassigned:'—',pending:'To do',progress:'Started',unavailable:'Check'};
const date=v=>new Date(v).toLocaleString('en-AU',{dateStyle:'medium',timeStyle:'short'});
function scoreLabel(c){return c.score===undefined?shortStatus[c.kind]:c.score+'/3';}
function analysisLink(task){
 const a=el('a','Open class assessment analysis');a.href='#analysis';
 a.onclick=e=>{e.preventDefault();location.hash='analysis';document.dispatchEvent(new CustomEvent('viorosa:analyse-assessment',{detail:{id:task.id}}));};
 return a;
}
function showDetail(detail){
 const origin=document.activeElement;detail.prepend(button('Close details',()=>{detail.hidden=true;origin?.focus();},'heat-close'));
 detail.hidden=false;detail.tabIndex=-1;detail.focus({preventScroll:true});detail.scrollIntoView({block:'nearest'});
}
function showStudent(detail,row,lesson,stage,cell,mode){
 detail.replaceChildren(el('h3',row.student.username+' · '+stage.label),el('p',lesson.title));
 detail.append(el('p',cell.score===undefined?cell.label:cell.score+'/3 · '+cell.label,'heat-result heat-'+cell.kind));
 if(cell.inProgress)detail.append(el('p','An unfinished attempt exists. It is not included in the score.'));
 if(cell.completed?.length){
  detail.append(el('p',(mode==='first'?'First attempt':'Latest completed attempt')+' selected'+(cell.selected?' · Attempt '+cell.selected.attempt_number+' · '+date(cell.selected.completed_at):'')));
  const history=el('details');history.append(el('summary','Completed attempt history ('+cell.completed.length+')'));
  const list=el('ul');
  for(const a of cell.completed.slice().reverse()){
   const score=scoreOutOfThree(a.score),late=cell.task?.due_date&&Date.parse(a.completed_at)>Date.parse(cell.task.due_date);
   list.append(el('li','Attempt '+a.attempt_number+' · '+(score===null?'Score unavailable':score+'/3')+' · '+date(a.completed_at)+(late?' · Late':'')+(a.id===cell.selected?.id?' · Shown in heatmap':'')));
  }
  history.append(list);detail.append(history);
 }
 if(cell.task)detail.append(analysisLink(cell.task));
 showDetail(detail);
}
function showColumn(detail,model,index,context){
 const lesson=model.columns[index];detail.replaceChildren(el('h3',lesson.title),el('p','Class follow-up groups for the selected attempt view. These are brief checks, not a final mastery judgement.'));
 for(const [i,stage] of model.stages.entries()){
  const section=el('section');section.append(el('h4',stage.label));
  const groups=[
   ['support','Needs support (0–1/3)'],['developing','Developing (2/3)'],['secure','Secure on this ticket (3/3)'],['progress','In progress'],['pending','Not submitted'],['unassigned','Not assigned'],['unavailable','Check assessment or score']
  ];
  for(const [kind,label] of groups){
   const names=model.rows.filter(r=>r.cells[index][i].kind===kind).map(r=>r.student.username);
   if(!names.length)continue;
   const line=el('div',undefined,'heat-followup heat-'+kind);line.append(el('strong',label+' · '+names.length),el('p',names.join(', ')));section.append(line);
  }
  const task=model.rows.find(r=>r.cells[index][i].task)?.cells[index][i].task;if(task)section.append(analysisLink(task));
  if(context?.classroom?.is_active){
   const planner=el('div',undefined,'followup-planner');planner.hidden=true;
   const open=button('Plan follow-up assignments',()=>{if(!planner.hidden)return;planner.hidden=false;open.disabled=true;renderFollowupPlanner(planner,context.db,context.classroom,lesson,stage,model.rows.map(r=>({...r.student,cell:r.cells[index][i]})),model.mode);});
   section.append(open,planner);
  }
  detail.append(section);
 }
 showDetail(detail);
}
export function renderHeatmap(out,detail,model,warnings=[],context=null){
 out.replaceChildren();detail.replaceChildren();detail.hidden=true;
 if(warnings.length){
  const warning=el('details',undefined,'heat-warning');warning.append(el('summary',warnings.length+' exit ticket stage(s) need checking'),el('p','An assessment is duplicated or its three saved question identifiers are invalid. These scores are excluded rather than recorded as zero.'),...warnings.map(w=>el('p',w)));out.append(warning);
 }
 if(!model.rows.length){out.append(el('p','No students have joined this class yet.'));return;}
 if(!model.columns.length){out.append(el('p','No published exit tickets match this view. Assign exit tickets or choose another lesson group or stage.'));return;}
 const overall=summarise(model.rows.flatMap(r=>r.cells.flat()));
 const metrics=el('div',undefined,'heat-metrics');
 for(const [label,value,cls] of [['Scored student–ticket results',overall.scored,''],['Secure · 3/3',overall.secure,'heat-secure'],['Developing · 2/3',overall.developing,'heat-developing'],['Needs support · 0–1/3',overall.support,'heat-support']]){
  const d=el('div',undefined,'heat-metric '+cls);d.append(el('small',label),el('strong',String(value)));metrics.append(d);
 }
 out.append(metrics);
 const wrap=el('div',undefined,'heat-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Class exit ticket heatmap — scroll horizontally to see more lessons');
 const table=el('table',undefined,'heat-table'+(model.stages.length===3?' heat-all-stages':'')),caption=el('caption','Select a lesson for follow-up groups or a score for attempt history.');table.append(caption);
 const head=el('thead'),hr=el('tr'),student=el('th','Student');student.scope='col';hr.append(student);
 for(const [index,l] of model.columns.entries()){
  const th=el('th');th.scope='col';
  th.append(el('small',l.group),button(l.sublesson,()=>showColumn(detail,model,index,context),'heat-heading'));
  for(const [k,s] of model.stages.entries()){
   const v=summarise(model.rows.map(row=>row.cells[index][k]));
   const label=v.scored?short[s.id]+': '+v.average.toFixed(1)+'/3 · '+v.scored+'/'+model.rows.length+' scored':short[s.id]+': '+(v.unassigned===model.rows.length?'Not assigned':v.unavailable===model.rows.length?'Check assessment':'No scores');
   th.append(el('small',label,'heat-col-stat'));
  }hr.append(th);
 }
 head.append(hr);table.append(head);
 const body=el('tbody');
 for(const row of model.rows){
  const tr=el('tr'),name=el('th',row.student.username);name.scope='row';tr.append(name);
  for(const [i,lesson] of model.columns.entries()){
   const td=el('td'),stageRow=el('div',undefined,'heat-stage-row');
   for(const [k,stage] of model.stages.entries()){
    const cell=row.cells[i][k],b=button(short[stage.id]+' '+scoreLabel(cell),()=>showStudent(detail,row,lesson,stage,cell,model.mode),'heat-cell heat-'+cell.kind);
    b.setAttribute('aria-label',row.student.username+', '+lesson.title+', '+stage.label+': '+(cell.score===undefined?cell.label:cell.score+' out of 3, '+cell.label));
    b.title=cell.label+(cell.inProgress&&cell.score!==undefined?' · Retry in progress':'');
    if(cell.inProgress&&cell.score!==undefined)b.append(el('small',' ↻'));
    stageRow.append(b);
   }td.append(stageRow);tr.append(td);
  }body.append(tr);
 }
 table.append(body);wrap.append(table);out.append(wrap);if(context?.classroom)out.append(heatmapGroupPanel(model,context));
}
export function initExitTicketHeatmap(db,classroom){
 const root=document.getElementById('exit-heatmap'),nav=document.querySelector('a[href="#exit-heatmap"]');
 if(!root||!nav)return;
 const year=advancedYear(classroom);
 nav.hidden=!year;
 root._heatmapCleanup?.();
 if(!year){root.hidden=true;return;}
 const $=id=>root.querySelector('#'+id);
 const topic=$('heat-topic'),group=$('heat-group'),stage=$('heat-stage'),mode=$('heat-mode'),all=$('heat-all'),refresh=$('heat-refresh'),out=$('heat-output'),detail=$('heat-detail'),status=$('heat-status');
 const lessons=ticketsForYear(year).sort((a,b)=>advancedTopicOrder(a.topic)-advancedTopicOrder(b.topic));
 const prev=topic.value,topics=[...new Map(lessons.map(l=>[l.topic,l.topicTitle]))];
 topic.replaceChildren(...topics.map(([id,label])=>new Option(label,id)));if(topics.some(([id])=>id===prev))topic.value=prev;
 let data=null,seq=0,loadedTopic=null,disposed=false;refresh.disabled=false;out.replaceChildren();detail.hidden=true;detail.replaceChildren();status.textContent='';
 function groups(){const prior=group.value,items=[...new Set(lessons.filter(l=>l.topic===topic.value).map(l=>l.group))];group.replaceChildren(new Option('All lesson groups','all'),...items.map(g=>new Option(g,g)));if(items.includes(prior))group.value=prior;}
 function redraw(){if(data&&loadedTopic===topic.value){renderHeatmap(out,detail,heatmapModel(data,{group:group.value,stage:stage.value,mode:mode.value,includeUnassigned:all.checked}),data.warnings,{db,classroom});}}
 async function load(){
  const token=++seq,chosen=topic.value;data=null;refresh.disabled=true;out.replaceChildren();detail.hidden=true;detail.replaceChildren();status.textContent='Loading verified results…';
  try{const result=await loadHeatmap(db,classroom,chosen);if(disposed||token!==seq)return;data=result;loadedTopic=chosen;redraw();status.textContent='Updated '+date(Date.now())+'.';}
  catch(e){if(!disposed&&token===seq){status.textContent='Could not load verified results. Refresh to try again. No missing data has been treated as zero.';console.error('Exit ticket heatmap',e);}}
  finally{if(!disposed&&token===seq)refresh.disabled=false;}
 }
 topic.onchange=()=>{groups();load();};group.onchange=stage.onchange=mode.onchange=all.onchange=redraw;refresh.onclick=load;groups();
 function opened(){if(location.hash==='#exit-heatmap'&&!refresh.disabled)load();}
 function published(){if(location.hash==='#exit-heatmap')load();}
 const jump=document.getElementById('ticket-heatmap-link');
 if(jump)jump.onclick=e=>{e.preventDefault();const selected=document.getElementById('ticket-topic')?.value;if(topics.some(([id])=>id===selected)){topic.value=selected;groups();}location.hash='exit-heatmap';load();};
 nav.addEventListener('click',opened);window.addEventListener('hashchange',opened);window.addEventListener('popstate',opened);
 document.addEventListener('viorosa:assessment-published',published);
 root._heatmapCleanup=()=>{disposed=true;seq++;nav.removeEventListener('click',opened);window.removeEventListener('hashchange',opened);window.removeEventListener('popstate',opened);document.removeEventListener('viorosa:assessment-published',published);};
 opened();
}
