import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
import {buildStudentHeatmap,studentHeatmapView,progressCounts,topicChoices,learningLinks} from './student-heatmap-model.js?v=20261228-studentheat1';
import {renderAttemptHistory} from './assessment-history.js?v=20261228-advanced-final1';
import {scoreOutOfThree} from './exit-ticket-heatmap-model.js?v=20261228-heat1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function button(text,handler,cls){const b=el('button',text,cls);b.type='button';b.onclick=handler;return b;}
function link(text,href,cls='student-heat-link'){const a=el('a',text,cls);a.href=href;return a;}
function assessmentURL(student,a,hash=''){return 'assessment.html?'+new URLSearchParams({student,assessment:a.assessment_id})+hash;}
const datelabel=t=>new Date(t).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'});
function statusText(c){return c.score!==undefined?c.score+'/3':({unassigned:'—',pending:'Not started',progress:'Started',unavailable:'Check result'})[c.kind];}
const studentLabel=c=>({secure:'Great work',developing:'Nearly there',support:'Keep practising',pending:'Not started',progress:'In progress',unassigned:'Not assigned',unavailable:'Result unavailable'})[c.kind]||c.label;
function detailActions(db,detail,student,lesson,stage,c,mode,origin){
 const actions=el('div',undefined,'student-heat-actions');
 detail.replaceChildren(button('Close details',()=>{detail.hidden=true;origin?.focus();},'student-heat-close'),el('h3',lesson.title),el('p',stage.label),el('p',statusText(c)+' · '+studentLabel(c),'student-heat-state sh-'+c.kind));
 if(c.reason)detail.append(el('p',c.reason));
 const reviewLinks=learningLinks(lesson,student,stage);
 actions.append(link('Review course notes',reviewLinks.notes),link('Practise this skill',reviewLinks.skill));
 if(c.task){
  if(c.canStart)actions.append(link(c.active?'Resume exit ticket':c.completed?'Retry exit ticket':'Start exit ticket',assessmentURL(student,c.task),'btn'));
  if(c.completed>0)actions.append(link('Open saved attempts',assessmentURL(student,c.task,'#attempt-history')));
  if(c.active&&c.score!==undefined)detail.append(el('p','You have a retry in progress. Your completed score stays visible.'));
  if(c.task.due_date&&Date.parse(c.task.due_date)<Date.now()&&!c.completed)detail.append(el('p','This task is overdue, but you can still submit it.'));
 }else if(c.kind==='unassigned'){
  actions.append(link('Try an independent exit ticket',reviewLinks.independent,'btn'));
  detail.append(el('p','Your teacher has not assigned this stage. You can practise it independently; independent scores do not change this class heatmap.'));
 }
 detail.append(actions);
 if(c.score!==undefined&&c.attempts.length>1){
  const first=c.attempts.find(a=>Number(a.attempt_number)===1),firstScore=scoreOutOfThree(first?.score),latest=c.attempts[c.attempts.length-1],latestScore=scoreOutOfThree(latest?.score);
  const valid=c.attempts.map(a=>scoreOutOfThree(a.score)).filter(n=>n!==null),best=valid.length?Math.max(...valid):null;
  const summary=el('div',undefined,'student-heat-scores');
  for(const [label,n] of [['First attempt',firstScore],['Latest attempt',latestScore],['Personal best',best]]){
   const tile=el('div');tile.append(el('small',label),el('strong',n===null?'—':n+'/3'));summary.append(tile);
  }
  detail.append(summary);
  if(firstScore!==null&&latestScore!==null&&latestScore>firstScore)detail.append(el('p','You have improved by '+(latestScore-firstScore)+' question'+(latestScore-firstScore===1?'':'s')+' since your first attempt.'));
  if(c.selected)detail.append(el('p',(mode==='first'?'First':'Latest completed')+' attempt shown · '+datelabel(c.selected.completed_at)));
 }
 if(c.attempts?.length){
  // Existing student-authorised review RPC. Review is loaded only on opening an attempt.
  const history=el('details',undefined,'student-heat-history');history.open=false;history.append(el('summary','Previous attempts ('+c.attempts.length+')'),renderAttemptHistory(db,c.attempts.slice().reverse(),{heading:false}));detail.append(history);
 }
 detail.hidden=false;detail.tabIndex=-1;detail.focus({preventScroll:true});detail.scrollIntoView({block:'nearest'});
}
export function renderStudentHeatmap(out,detail,db,student,view){
 out.replaceChildren();detail.replaceChildren();detail.hidden=true;
 if(!view.rows.length){out.append(el('p','No exit tickets here yet. Choose another topic, or show all lessons in Filters & options.'));return;}
 const c=progressCounts(view),summary=el('div',undefined,'student-heat-progress');
 const totals=el('div',undefined,'student-heat-progress-heading');
 totals.append(el('strong',c.completed+' of '+c.assigned+' exit tickets completed'));
 if(c.practice)totals.append(el('span',c.practice+' to revisit'));
 else if(c.secure)totals.append(el('span',c.secure+' with full marks'));
 summary.append(totals);
 if(c.assigned){const bar=el('progress');bar.max=c.assigned;bar.value=c.completed;bar.setAttribute('aria-label','Exit tickets completed');summary.append(bar);}
 if(view.mode==='first')summary.append(el('small','Showing first attempts'));
 out.append(summary);
 const wrap=el('div',undefined,'student-heat-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','My exit ticket results — scroll sideways if needed');
 const table=el('table',undefined,'student-heat-table'),caption=el('caption','Your exit ticket scores');caption.className='student-heat-sr';table.append(caption);
 const head=el('thead'),hr=el('tr'),lessonHead=el('th','Lesson');lessonHead.scope='col';hr.append(lessonHead);
 for(const s of view.stages){const th=el('th',s.label);th.scope='col';hr.append(th);}
 head.append(hr);table.append(head);
 const body=el('tbody');
 for(const row of view.rows){
  const tr=el('tr'),th=el('th',row.lesson.sublesson);th.scope='row';if(row.lesson.group!==row.lesson.sublesson)th.prepend(el('small',row.lesson.group));tr.append(th);
  for(const [i,s] of view.stages.entries()){
   const td=el('td'),cell=row.cells[i],b=button(statusText(cell),()=>detailActions(db,detail,student,row.lesson,s,cell,view.mode,b),'student-heat-cell sh-'+cell.kind);
   b.setAttribute('aria-label',row.lesson.title+', '+s.label+', '+(cell.score===undefined?cell.label:cell.score+' out of 3, '+cell.label));
   b.title=studentLabel(cell);td.setAttribute('data-label',s.label);
   if(cell.active&&cell.score!==undefined)b.append(el('small',' ↻'));
   td.append(b);tr.append(td);
  }
  body.append(tr);
 }
 table.append(body);wrap.append(table);out.append(wrap);
 const legend=el('div',undefined,'student-heat-legend');
 legend.setAttribute('aria-label','Score key');
 for(const [cls,label] of [['sh-secure','3/3 Great work'],['sh-developing','2/3 Nearly there'],['sh-support','0–1/3 Keep practising']])legend.append(el('span',label,cls));
 out.append(legend);
}
// The caller supplies the current validated membership and the result of its
// existing loadTests call. No assessment data is retained across memberships.
let generation=0;
export function initStudentHeatmap(db,member,loadPromise,refreshDashboard){
 const root=document.getElementById('student-heatmap'),nav=document.getElementById('student-heat-nav'),tile=document.getElementById('student-heat-tile');
 if(!root||!nav||!tile)return;
 const serial=++generation,year=advancedYear(member?.classroom),$=id=>document.getElementById(id);
 const topic=$('student-heat-topic'),group=$('student-heat-group'),mode=$('student-heat-mode'),all=$('student-heat-all'),out=$('student-heat-output'),detail=$('student-heat-detail'),status=$('student-heat-status'),refresh=$('student-heat-refresh');
 // Clear the old member's information immediately, even while the RPC is pending.
 const sameMember=root._memberId===member?.id,prior=sameMember?{topic:topic.value,group:group.value,mode:mode.value,all:all.checked}:null;root._memberId=member?.id;
 root._dispose?.();if(!sameMember){const options=$('student-heat-options');if(options)options.open=false;}out.replaceChildren();detail.replaceChildren();detail.hidden=true;topic.replaceChildren();group.replaceChildren();status.textContent='';
 nav.hidden=tile.hidden=!year;
 if(!year){root.hidden=true;window.vmShowStudentPanel?.();return;}
 window.vmShowStudentPanel?.();
 let data=null,loaded=false,disposed=false;
 mode.value=prior?.mode==='first'?'first':'latest';all.checked=prior?.all===true;refresh.disabled=true;status.textContent='Loading your exit tickets…';
 const current=()=>generation===serial&&!disposed;
 function groups(){const previous=group.value,items=[...new Set(data.lessons.filter(l=>l.topic===topic.value).map(l=>l.group))];group.replaceChildren(new Option('All lesson groups','all'),...items.map(s=>new Option(s,s)));if(items.includes(previous))group.value=previous;}
 function draw(){if(!current()||!data)return;renderStudentHeatmap(out,detail,db,member.id,studentHeatmapView(data,{topic:topic.value,group:group.value,mode:mode.value,includeUnassigned:all.checked}));}
 topic.onchange=()=>{if(data){groups();draw();}};group.onchange=mode.onchange=all.onchange=draw;
 refresh.onclick=()=>{if(current())refreshDashboard();};
 // Only render when the panel is open, but retain the scoped data in memory.
 function opened(){if(current()&&loaded&&location.hash==='#student-heatmap')draw();}
 window.addEventListener('hashchange',opened);
 root._dispose=()=>{disposed=true;data=null;window.removeEventListener('hashchange',opened);};
 Promise.resolve(loadPromise).then(payload=>{
  if(!current())return;
  if(!payload||!Array.isArray(payload.assessments))throw Error('Assigned assessments unavailable');
  data=buildStudentHeatmap(member.classroom,payload.assessments,payload.history,member.id);
  const topics=topicChoices(data);
  topic.replaceChildren(...topics.map(t=>new Option(t.label,t.id)));topic.value=topics.some(t=>t.id===prior?.topic)?prior.topic:(topics.find(t=>t.assigned)||topics[0])?.id||'';
  groups();if(prior?.group&&data.lessons.some(l=>l.topic===topic.value&&l.group===prior.group))group.value=prior.group;loaded=true;
  status.textContent=data.historyAvailable?'':'Some scores could not be loaded. Refresh results in Filters & options.';
  opened();
 }).catch(()=>{if(current()){status.textContent='Could not load your exit tickets. Select Refresh results in Filters & options to try again.';out.replaceChildren();detail.hidden=true;}}).finally(()=>{if(current())refresh.disabled=false;});
}
