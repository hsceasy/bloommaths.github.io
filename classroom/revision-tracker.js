import {advancedYear,advancedTopicOrder} from './course-scope.js?v=20261228-advanced-final1';
import {ticketsForYear} from './exit-ticket-core.js?v=20261228-exit1';
import {loadRevisionTracker,filterRevisionRows,revisionSummary} from './revision-tracker-model.js?v=20261229-tracker1';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const date=s=>s&&Number.isFinite(Date.parse(s))?new Date(s).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'}):'Date unavailable';
const completionLabels={complete:'Completed',pending:'To do',overdue:'Overdue',unavailable:'Check record'};
const evidenceLabels={improved:'Improved',unchanged:'Same score',lower:'Lower score','awaiting-practice':'Awaiting practice','awaiting-ticket':'Awaiting new ticket','no-ticket':'Ticket not assigned','no-baseline':'No prior grade','next-round':'Later revision round',unavailable:'Result unavailable'};
function mark(r){const n=el('span',completionLabels[r.completion]+(r.late?' late':''),'rt-badge rt-'+(r.late?'overdue':r.completion));return n;}
function scoreCell(score){const td=el('td');if(!score){td.append(el('span','—','rt-muted'));return td;}td.append(el('strong',score.score===null?'Unavailable':score.score+'/3'),el('small',date(score.date)));return td;}
function evidenceCell(r){const td=el('td');let label=evidenceLabels[r.evidence]||'Result unavailable',cls=r.evidence;
 if(r.change!==null)label+=(r.change>0?' · +':r.change<0?' · −':' · ')+Math.abs(r.change)+'/3';
 td.append(el('span',label,'rt-badge rt-'+cls));
 if(r.after?.score!=null)td.append(el('small',r.after.score<=1?'Needs further practice':r.after.score===2?'Developing':'Secure on this ticket'));
 if(r.extension)td.append(el('small',r.extension.label+' ticket: '+r.extension.score+'/3 · '+date(r.extension.date)+' (separate stage)'));
 return td;
}
export function renderRevisionResults(root,data,filters,page=0,onPage=()=>{}){
 root.replaceChildren();const rows=filterRevisionRows(data.rows,filters),count=revisionSummary(rows);
 const metrics=el('div',undefined,'rt-metrics');
 const stats=[['Assigned tasks',count.assigned,count.students+' distinct students'],['Completed practice',count.completed+' / '+count.assigned,count.overdue+' overdue'],['Improved grades',count.improved+' / '+count.compared,'Same-stage comparisons'],['Need further practice',count.needsSupport,'Latest verified post-revision grades of 0–1/3']];
 for(const [label,value,detail] of stats){const card=el('div',undefined,'rt-metric');card.append(el('span',label),el('strong',String(value)),el('small',detail));metrics.append(card);}root.append(metrics);
 if(data.failedTopics.length||data.invalid){const parts=[];if(data.failedTopics.length)parts.push('Verified results unavailable for '+data.failedTopics.length+' topic(s). Refresh to retry.');if(data.invalid)parts.push(data.invalid+' revision task record(s) could not be matched and were excluded.');root.append(el('p',parts.join(' '),'rt-warning'));}
 if(!rows.length){root.append(el('p',data.rows.length?'No revision tasks match these filters.':'No personalised revision tasks assigned yet. Choose a lesson in the class heatmap and publish follow-up practice.','rt-empty'));return;}
 const size=50,last=Math.ceil(rows.length/size)-1;page=Math.max(0,Math.min(last,page));const view=rows.slice(page*size,(page+1)*size);
 const wrap=el('div',undefined,'rt-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Student revision records');
 const table=el('table',undefined,'rt-table'),caption=el('caption','Revision tasks and verified grades (same original exit-ticket stage)'),thead=el('thead'),head=el('tr');
 for(const label of ['Student','Revision task','Practice status','Before assignment','After completion','Change / evidence']){const th=el('th',label);th.scope='col';head.append(th);}
 thead.append(head);const tbody=el('tbody');
 for(const r of view){
  const tr=el('tr'),name=el('th',r.student.username);name.scope='row';
  const task=el('td');task.append(el('strong',r.task.lesson.title),el('small',r.pathLabel+' · '+r.task.stage.label+' practice'),el('small','Assigned '+date(r.assignedAt)),el('small','Recheck: '+r.sourceLabel+' exit ticket'));
  const completion=el('td');completion.append(mark(r));if(r.assignment.due_date)completion.append(el('small','Due '+date(r.assignment.due_date)));if(r.completedAt)completion.append(el('small','Recorded '+date(r.completedAt)));
  tr.append(name,task,completion,scoreCell(r.before),scoreCell(r.after),evidenceCell(r));tbody.append(tr);
 }
 table.append(caption,thead,tbody);wrap.append(table);root.append(wrap);
 const pager=el('div',undefined,'rt-pager');const prev=el('button','Previous');prev.type='button';prev.disabled=page===0;prev.onclick=()=>onPage(page-1);
 const next=el('button','Next');next.type='button';next.disabled=page===last;next.onclick=()=>onPage(page+1);
 pager.append(prev,el('span','Showing '+(page*size+1)+'–'+Math.min(rows.length,(page+1)*size)+' of '+rows.length),next);root.append(pager);
}
export function initRevisionTracker(db,classroom,{loader=loadRevisionTracker}={}){
 const root=document.getElementById('revision-tracker'),nav=document.querySelector('a[href="#revision-tracker"]');
 if(!root||!nav)return;
 root._revisionTrackerCleanup?.();
 const year=advancedYear(classroom);nav.hidden=!year;if(!year){root.hidden=true;return;}
 const $=id=>root.querySelector('#'+id),topic=$('rt-topic'),student=$('rt-student'),completion=$('rt-completion'),evidence=$('rt-evidence'),refresh=$('rt-refresh'),status=$('rt-status'),result=$('rt-output');
 topic.replaceChildren(new Option('All topics','all'),...[...new Map(ticketsForYear(year).sort((a,b)=>advancedTopicOrder(a.topic)-advancedTopicOrder(b.topic)).map(l=>[l.topic,l.topicTitle]))].map(([v,label])=>new Option(label,v)));
 student.value='';completion.value='all';evidence.value='all';let disposed=false,busy=false,seq=0,data=null,page=0,dirty=true;
 refresh.disabled=false;status.textContent='';result.replaceChildren();
 function redraw(){if(!data)return;renderRevisionResults(result,data,{topic:topic.value,student:student.value,completion:completion.value,evidence:evidence.value},page,p=>{page=p;redraw();});}
 function filter(){page=0;redraw();}
 async function load(){if(disposed||busy)return;const token=++seq;busy=true;dirty=false;refresh.disabled=true;status.textContent='Loading class revision records…';result.replaceChildren();data=null;
  try{const d=await loader(db,classroom);if(disposed||token!==seq)return;data=d;page=0;redraw();status.textContent='Updated '+new Date().toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})+'.';}
  catch(e){if(!disposed&&token===seq){dirty=true;status.textContent='Could not load revision records. Refresh to try again.';console.error('Revision tracker',e);}}
  finally{if(!disposed&&token===seq){busy=false;refresh.disabled=false;}}
 }
 function opened(){if(location.hash==='#revision-tracker'&&!busy)load();}
 function changed(){dirty=true;if(location.hash==='#revision-tracker'&&!busy)load();}
 topic.onchange=completion.onchange=evidence.onchange=filter;student.oninput=filter;refresh.onclick=load;
 nav.addEventListener('click',opened);window.addEventListener('hashchange',opened);window.addEventListener('popstate',opened);
 document.addEventListener('viorosa:followups-published',changed);document.addEventListener('viorosa:assessment-published',changed);
 root._revisionTrackerCleanup=()=>{disposed=true;seq++;nav.removeEventListener('click',opened);window.removeEventListener('hashchange',opened);window.removeEventListener('popstate',opened);document.removeEventListener('viorosa:followups-published',changed);document.removeEventListener('viorosa:assessment-published',changed);};
 opened();
}
