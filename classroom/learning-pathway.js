import {buildLearningPathway} from './learning-pathway-model.js?v=20261229-pathway1';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const link=(text,href,cls)=>{const a=el('a',text,cls||'path-link');a.href=href;return a;};
const date=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleDateString('en-AU',{day:'numeric',month:'short'}):'No due date';
function actionRow(actions){const row=el('div',undefined,'path-actions');for(const [label,href,primary] of actions)if(href)row.append(link(label,href,primary?'btn path-primary':'path-link'));return row;}
function taskCard(t){
 const c=el('article',undefined,'path-task');
 const top=el('div',undefined,'path-task-top'),kind=el('span',t.detail,'path-kind');
 top.append(kind);
 if(t.overdue)top.append(el('span','Overdue','path-badge path-overdue'));
 else if(t.active)top.append(el('span','In progress','path-badge path-progress'));
 c.append(top,el('h4',t.title),el('p',t.due?'Due '+date(t.due):'No due date','path-muted'));
 if(t.active&&t.overdue)c.append(el('p','You can still finish this task.','path-muted'));
 if(t.href)c.append(actionRow([[t.active?'Resume assessment':t.action,t.href,true]]));
 return c;
}
export function renderLearningPathway(out,tile,model){
 out.replaceChildren();
 if(!model.available){out.append(el('p','Your selected classroom could not be loaded. Refresh your learning or choose another classroom.','path-notice'));if(tile)tile.textContent='Classroom unavailable';return;}
 if(!model.active){out.append(el('p','This classroom is archived. You can review past tasks but cannot start new classroom work.','path-notice'),link('View my past tasks','#past-work'));if(tile)tile.textContent='Archived classroom';return;}
 const both=model.taskAvailable&&model.testAvailable&&!model.uncertain;
 if(tile)tile.textContent=both?(model.summary.pending?model.summary.pending+' tasks to complete · See what to do next':'You’re up to date with assigned work'):'Some learning data unavailable';
 const stats=el('div',undefined,'path-stats');
 for(const [label,value,cls] of [['To do',both?model.summary.pending:'—',''],['Overdue',both?model.summary.overdue:'—','path-stat-overdue'],['Completed tasks',both?model.summary.completed:'—','path-stat-complete']]){
  const item=el('div',undefined,'path-stat '+cls);item.append(el('small',label),el('strong',String(value)));stats.append(item);
 }out.append(stats);
 if(!both)out.append(el('p','Some learning records could not be confirmed. These suggestions may be incomplete; refresh before relying on the list.','path-notice'));
 const focus=el('section',undefined,'path-section');
 focus.append(el('h3','Start here'));
 if(model.focus.length){
  focus.append(el('p','Work through these tasks one at a time. You can find everything else in My Tasks.','path-muted'));
  for(const t of model.focus)focus.append(taskCard(t));
 }else focus.append(el('p',both?'You’re up to date with your assigned work. Take a moment to celebrate, or choose one of the practice suggestions below.':'There are no confirmed tasks to show yet. Refresh to check your work.','path-notice'));
 focus.append(link(model.remaining>0?'View all tasks ('+model.remaining+' more)':'View my tasks','#work'));out.append(focus);
 if(model.year){
  const rev=el('section',undefined,'path-section path-revision');rev.append(el('h3','Skills to revisit'));
  if(!model.verifiedGapsAvailable||!model.taskAvailable)rev.append(el('p','Recommendations need your confirmed exit-ticket results and revision tasks. Refresh if they are unavailable.','path-notice'));
  else if(!model.recommendations.length)rev.append(el('p','No further skills are suggested right now from your available results. Any teacher-assigned revision is shown in My Tasks.','path-muted'));
  for(const r of model.recommendations){
   const c=el('article',undefined,'path-task'),top=el('div',undefined,'path-task-top');
   top.append(el('span',r.stage+' exit ticket','path-kind'),el('span',r.score+'/3 · '+(r.score<=1?'Revisit essentials':'Consolidate'),'path-badge '+(r.score<=1?'path-support':'path-developing')));
   c.append(top,el('h4',r.title),el('p',r.topic,'path-muted'),el('p',r.detail),actionRow([['Review notes',r.links.notes,true],['Practise skill',r.links.skill],['Retry assigned ticket',r.href]]));
   if(r.activeRetry)c.append(link('Resume your current attempt in My Tasks','#work'));
   rev.append(c);
  }
  if(model.unavailableEvidence)rev.append(el('p','Some exit-ticket results are unavailable. They have not been treated as incorrect.','path-notice'));
  rev.append(link(model.moreRecommendations?'See more skills in my heatmap ('+model.moreRecommendations+' more)':'Open my learning heatmap','#student-heatmap'));out.append(rev);
  if(model.nextStages.length){
   const next=el('section',undefined,'path-section path-stretch');next.append(el('h3','Ready for a challenge?'));
   for(const r of model.nextStages){const c=el('article',undefined,'path-task');c.append(el('h4',r.title),el('p',r.previous+' secure on your assigned ticket. Try the '+r.stage.toLowerCase()+' stage independently.'),actionRow([['Try '+r.stage.toLowerCase()+' practice',r.href,true]]));next.append(c);}
   next.append(el('p','Independent practice is not a graded classroom result.','path-muted'));out.append(next);
  }
 }
 if(model.reviews.length){
  const past=el('section',undefined,'path-section');past.append(el('h3','Review a recent assessment'));
  for(const r of model.reviews){const c=el('article',undefined,'path-task');c.append(el('h4',r.title),el('p','Latest recorded grade: '+r.score+'% · '+date(r.date)),actionRow([['Review answers and solutions',r.href,true]]));past.append(c);}out.append(past);
 }
}
let generation=0;
export function initLearningPathway(member,taskPromise,testPromise,refreshDashboard){
 const root=document.getElementById('learning-pathway'),out=document.getElementById('pathway-output'),tile=document.getElementById('overview-pathway'),refresh=document.getElementById('pathway-refresh'),status=document.getElementById('pathway-status');
 if(!root||!out||!tile||!refresh||!status)return;
 const token=++generation;out.replaceChildren();tile.textContent='Loading your next steps…';status.textContent='Finding your next steps…';refresh.disabled=true;
 // Clear immediately on switching membership. Both existing promises are
 // shared with My Tasks/heatmap; this feature makes no new database reads.
 const current=()=>generation===token;
 let taskPayload=null,testPayload=null,tasksDone=false,testsDone=false;
 function draw(){
  if(!current())return;
  try{const model=buildLearningPathway(member,taskPayload,testPayload);renderLearningPathway(out,tile,model);
   status.textContent=tasksDone&&testsDone?'Updated '+new Date().toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})+'.':'Loading remaining learning data…';
  }catch(e){out.textContent='Could not create your pathway. Refresh to try again.';tile.textContent='Pathway unavailable';status.textContent='';console.error('Learning pathway',e);}
  refresh.disabled=!(tasksDone&&testsDone);
 }
 refresh.onclick=()=>{if(current())refreshDashboard();};
 // Wait for both when possible; a failed source does not suppress the other.
 Promise.resolve(taskPromise).then(p=>{if(current())taskPayload=p;}).catch(()=>{}).finally(()=>{if(current()){tasksDone=true;if(testsDone)draw();}});
 Promise.resolve(testPromise).then(p=>{if(current())testPayload=p;}).catch(()=>{}).finally(()=>{if(current()){testsDone=true;if(tasksDone)draw();}});
}
