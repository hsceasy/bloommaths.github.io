import {revisionEvidence,buildPlan,validateSavedPlan,localDay,addDays,sessionDetails} from './smart-revision-model.js?v=20261229-prereq1';
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const anchor=(txt,href,cls='smart-link')=>{const a=el('a',txt,cls);a.href=href;return a;};
const button=(text,fn,cls='smart-button')=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
const formatDate=s=>new Date(s+'T12:00:00').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'});
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const add=(n,...c)=>{n.append(...c);return n;};
const input=(type,id,value)=>{const n=el('input');n.type=type;n.id=id;if(value!==undefined)n.value=value;return n;};
const label=(text,forId)=>{const l=el('label',text);l.htmlFor=forId;return l;};
const storageKey=m=>'viorosa-smart-revision-v1:'+m.id+':'+m.class_id;
function defaultPrefs(today){return {exam:addDays(today,14),minutes:20,weekdays:[1,2,3,4,5],topics:[],focus:[]};}
function evidenceLabel(t,evidence){
 if(t.skills.length)return t.skills.length+' skill'+(t.skills.length===1?'':'s')+' to revisit from exit tickets';
 if(t.assessment)return 'Latest recorded topic assessment: '+t.assessment.score+'%';
 return evidence.dataAvailable?'No confirmed topic result yet':'Learning results unavailable — choose your own focus';
}
export function mountSmartRevision(root,member,evidence,{storage,now=()=>new Date()}={}){
 root.replaceChildren();
 const today=()=>localDay(now());
 if(!evidence.available||!evidence.active){root.append(el('p',evidence.available?'This classroom is archived. Choose an active class to make a revision plan.':'Classroom unavailable. Refresh or choose another class.','smart-notice'));return;}
 if(!evidence.topics.length){root.append(el('p','No matching topic catalogue for this classroom yet. You can still use the Maths Rescue Centre.','smart-notice'),anchor('Open Maths Rescue Centre','../maths-rescue.html'));return;}
 let plan=null,storeOK=true;
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
 const key=storageKey(member);
 try{plan=validateSavedPlan(JSON.parse(storage.getItem(key)||'null'),evidence);}catch{storeOK=false;}
 const status=el('p','','smart-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const output=el('div',undefined,'smart-output');
 const form=el('form',undefined,'smart-form'),p=plan?.prefs||defaultPrefs(today());
 const intro=el('p','Choose your test date, topics and the time you can realistically study. Your plan is private to this classroom profile on this browser. It does not change your grades.','smart-muted');
 const date=input('date','smart-exam',p.exam);date.required=true;date.min=addDays(today(),1);date.max=addDays(today(),90);
 const minutes=el('select');minutes.id='smart-minutes';for(let n=10;n<=90;n+=5){const option=el('option',n+' minutes');option.value=String(n);minutes.append(option);}minutes.value=String(p.minutes);
 const settings=add(el('div',undefined,'smart-settings'),add(el('div'),label('Test date',date.id),date),add(el('div'),label('Time per study day',minutes.id),minutes));
 const days=el('fieldset',undefined,'smart-days');days.append(el('legend','Days I can study'));const dayInputs=[];
 for(const d of [1,2,3,4,5,6,0]){const n=input('checkbox','smart-day-'+d,String(d));n.checked=p.weekdays.includes(d);dayInputs.push(n);days.append(add(label('',n.id),n,el('span',weekdays[d])));}
 const topicField=el('fieldset',undefined,'smart-topics');topicField.append(el('legend','Topics in my test'),el('p','Select topics to include. Choose “Extra focus” for anything you personally want to spend more time on.','smart-muted'));
 if(!evidence.dataAvailable)topicField.append(el('p','Your graded results could not be loaded. You can still plan using your own choices; refresh later to use new evidence.','smart-notice'));
 const topicRows=[];
 for(const [i,t] of evidence.topics.entries()){
  const include=input('checkbox','smart-topic-'+i,t.id);include.checked=p.topics.includes(t.id);
  const focus=input('checkbox','smart-focus-'+i,t.id);focus.checked=p.focus.includes(t.id);focus.disabled=!include.checked;
  include.addEventListener('change',()=>{focus.disabled=!include.checked;if(!include.checked)focus.checked=false;});
  const row=add(el('div',undefined,'smart-topic'),add(label('',include.id),include,add(el('span'),el('strong',t.title),el('small',evidenceLabel(t,evidence)))),add(label('',focus.id),focus,el('span','Extra focus')));
  topicRows.push({include,focus});topicField.append(row);
 }
 const submit=el('button',plan?'Update schedule':'Create my revision plan','smart-button');submit.type='submit';
 const actions=add(el('div',undefined,'smart-actions'),submit);
 const clear=button('Clear saved plan',()=>{if(!globalThis.confirm('Clear this classroom’s revision plan from this browser?'))return;try{storage.removeItem(key);}catch{}plan=null;date.value=defaultPrefs(today()).exam;minutes.value='20';for(const d of dayInputs)d.checked=defaultPrefs(today()).weekdays.includes(Number(d.value));for(const r of topicRows){r.include.checked=false;r.focus.checked=false;r.focus.disabled=true;}submit.textContent='Create my revision plan';status.textContent='Saved plan cleared.';render();},'smart-secondary');
 actions.append(clear);form.append(settings,days,topicField,actions,status);root.append(intro,form,output);
 function prefs(){return {exam:date.value,minutes:Number(minutes.value),weekdays:dayInputs.filter(d=>d.checked).map(d=>Number(d.value)),topics:topicRows.filter(r=>r.include.checked).map(r=>r.include.value),focus:topicRows.filter(r=>r.include.checked&&r.focus.checked).map(r=>r.focus.value)};}
 function save(){try{storage.setItem(key,JSON.stringify(plan));storeOK=true;}catch{storeOK=false;}if(!storeOK)status.textContent='This browser could not save the plan. It will remain here until you leave or refresh.';}
 form.addEventListener('submit',e=>{e.preventDefault();try{
  plan=buildPlan(prefs(),evidence,today(),plan);submit.textContent='Update schedule';status.textContent='Schedule created. Completed study days for retained topics are preserved; unfinished days were replanned from today.';save();render();output.querySelector('h3')?.focus();
 }catch(err){status.textContent=err.message;}});
 function render(openDate=null){
  output.replaceChildren();clear.hidden=!plan;if(!plan)return;
  const current=today(),finished=plan.sessions.filter(s=>s.done).length,remaining=plan.sessions.length-finished,missed=plan.sessions.filter(s=>!s.done&&s.date<current).length;
  const heading=el('h3','My revision schedule');heading.tabIndex=-1;
  const stats=add(el('div',undefined,'smart-stats'),add(el('div'),el('small','Study days'),el('strong',String(plan.sessions.length))),add(el('div'),el('small','Completed'),el('strong',finished+' / '+plan.sessions.length)),add(el('div'),el('small','Time remaining'),el('strong',plan.sessions.filter(s=>!s.done&&s.date>=current).reduce((n,s)=>n+s.minutes,0)+' min')));
  output.append(heading,el('p','Test: '+formatDate(plan.prefs.exam)+' · '+remaining+' sessions not checked off','smart-muted'),stats);
  const progress=el('progress');progress.max=Math.max(1,plan.sessions.length);progress.value=finished;progress.setAttribute('aria-label','Revision session completion');output.append(progress);
  if(current>=plan.prefs.exam)output.append(el('p','Your test date has arrived or passed. Choose a new date to create another plan.','smart-notice'));
  else if(missed)output.append(el('p',missed+' missed study day'+(missed===1?'':'s')+'. No problem — use Update schedule to redistribute unfinished work over your remaining study days.','smart-notice'));
  if(plan.uncovered.length){const titles=plan.uncovered.map(id=>evidence.topics.find(t=>t.id===id)?.title||id);output.append(el('p','Not enough study days to give every topic its own session: '+titles.join(', ')+'. Add study days or narrow the topics if possible.','smart-notice'));}
  output.append(el('p','Update schedule after refreshing your dashboard to use newer assessment results. A checked session is your own checklist, not a graded result.','smart-muted'));
  const upcoming=plan.sessions.filter(s=>!s.done&&s.date>=current).sort((a,b)=>a.date.localeCompare(b.date))[0];
  for(const session of plan.sessions){
   const detail=sessionDetails(session,evidence),card=el('details',undefined,'smart-session '+(session.done?'smart-done':session.date<current?'smart-missed':''));
   card.open=session===upcoming||session.date===openDate;
   const summary=add(el('summary'),el('span',formatDate(session.date),'smart-date'),el('strong',detail.title),el('span',session.done?'✓ Done':session.date<current?'Missed':session.minutes+' min','smart-session-status'));
   const body=el('div',undefined,'smart-session-body');
   if(detail.skill)body.append(el('p',detail.skill.group+' · '+detail.skill.stageLabel+' exit ticket','smart-muted'));
   const breakdown=el('ol');for(const step of detail.items)breakdown.append(el('li',step.minutes+' min — '+step.text));body.append(breakdown);
   const links=el('div',undefined,'smart-actions');for(const a of detail.links)links.append(anchor(a.label,a.href));links.append(anchor('Need foundational help?','../maths-rescue.html?from=pathway'));body.append(links);
   const done=input('checkbox','smart-done-'+session.date);done.checked=session.done;done.addEventListener('change',()=>{session.done=done.checked;save();render(session.date);output.querySelector('[id="smart-done-'+session.date+'"]')?.focus();});body.append(add(label('',done.id),done,el('span','I completed this revision session')));
   card.append(summary,body);output.append(card);
  }
  if(!storeOK)output.append(el('p','Saving is unavailable in this browser. Keep this page open or print your plan.','smart-notice'));
  output.append(button('Print / save my plan',()=>{const details=[...output.querySelectorAll('details')],states=details.map(x=>x.open);details.forEach(x=>x.open=true);try{globalThis.print();}finally{details.forEach((x,i)=>x.open=states[i]);}},'smart-secondary smart-print'));
 }
 render();
}
let generation=0;
export function initSmartRevision(member,testPromise){
 const root=$('smart-revision-output');if(!root)return;
 const token=++generation;root.replaceChildren(el('p','Loading your course topics and recent results…','smart-muted'));
 Promise.resolve(testPromise).catch(()=>null).then(payload=>{
  if(token!==generation)return;
  try{mountSmartRevision(root,member,revisionEvidence(member,payload));}
  catch(e){root.replaceChildren(el('p','Could not load the revision planner. Refresh your learning dashboard and try again.','smart-notice'));console.error('Smart revision',e);}
 });
}
