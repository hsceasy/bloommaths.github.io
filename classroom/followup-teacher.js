import {PATHS,defaultPath,targetStage,getFollowupQuestions} from './followup-core.js?v=20261229-revision1';
import {publishFollowups} from './followup-assignment.js?v=20261229-revision1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-exit1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
export async function renderFollowupPlanner(root,db,classroom,lesson,stage,rows,mode){
 root.replaceChildren(el('h4','Plan follow-up practice'),el('p',lesson.title+' · Based on '+stage.label.toLowerCase()+' ('+(mode==='first'?'first attempt':'latest completed attempt')+').'),el('p','Suggested pathways use this ticket only. You can change anyone’s pathway or leave them unassigned. Students see only their own practice.'));
 if(!classroom.is_active){root.append(el('p','Archived classes cannot receive new tasks.'));return;}
 const status=el('p','Loading question previews…');status.setAttribute('role','status');root.append(status);
 const round=crypto.randomUUID().replaceAll('-','').slice(0,16);
 const previews=el('div',undefined,'followup-previews'),selectors=[],counts=new Map();
 try{
  for(const p of PATHS){const s=targetStage(stage.id,p.id),qs=await getFollowupQuestions(lesson,s),d=el('details'),heading=el('summary',p.label+' · '+s.label+' (0 students)');counts.set(p.id,{heading,p,s});d.append(heading,el('p',p.instruction));
   for(const [i,q] of qs.entries()){const card=el('div',undefined,'followup-question');card.append(mathElement('p',(i+1)+'. '+q.prompt),visualElement(q.visual));const options=el('ul');for(const o of q.options)options.append(mathElement('li',o.text+(o.id===q.answer?' — Correct':'')));card.append(options,mathElement('p',q.solution));d.append(card);}previews.append(d);
  }
 }catch{status.textContent='Question previews are unavailable. Check that the latest banks are installed.';return;}
 const table=el('table',undefined,'followup-table'),head=el('thead'),tr=el('tr');for(const label of ['Student','Ticket score','Assign pathway']){const th=el('th',label);th.scope='col';tr.append(th);}head.append(tr);table.append(head);const body=el('tbody');
 const controls=el('div',undefined,'followup-controls'),dueLabel=el('label','Optional due date'),due=el('input');due.type='date';dueLabel.append(due);const button=el('button','Publish revision tasks');button.type='button';controls.append(dueLabel,button);
 function plan(){return Object.fromEntries(PATHS.map(p=>[p.id,selectors.filter(r=>r.select.value===p.id).map(r=>r.id)]));}
 function update(){const data=plan();let total=0;for(const [id,{heading,p,s}] of counts){const n=data[id].length;total+=n;heading.textContent=p.label+' · '+s.label+' ('+n+' student'+(n===1?'':'s')+')';}status.textContent=total+' student'+(total===1?'':'s')+' selected. Preview each pathway before publishing.';button.disabled=!total;}
 for(const r of rows){const tr=el('tr'),name=el('th',r.username);name.scope='row';const score=el('td',Number.isInteger(r.cell.score)?r.cell.score+'/3':r.cell.label||'No completed score'),td=el('td'),select=el('select');select.setAttribute('aria-label','Revision pathway for '+r.username);select.append(new Option('Do not assign','none'),...PATHS.map(p=>new Option(p.label+' · '+targetStage(stage.id,p.id).label,p.id)));select.value=defaultPath(r.cell.score);select.onchange=update;td.append(select);tr.append(name,score,td);body.append(tr);selectors.push({id:r.id,select});}table.append(body);const scroll=el('div',undefined,'followup-scroll');scroll.append(table);root.append(scroll,previews,controls);update();
 let locked=null,busy=false,finished=false;
 button.onclick=async()=>{if(busy||finished)return;const data=locked?.data||plan(),total=Object.values(data).flat().length;if(!total)return;
  if(!locked){if(!confirm('Assign three-question revision practice to '+total+' selected student(s)? This is a self-check, not a graded exit ticket.'))return;locked={data,due:due.value?new Date(due.value+'T23:59:59').toISOString():null};for(const {select} of selectors)select.disabled=true;due.disabled=true;}
  busy=true;button.disabled=true;status.textContent='Publishing selected revision tasks…';
  try{const count=await publishFollowups(db,classroom,lesson,stage.id,round,locked.data,locked.due,(n,t)=>status.textContent=n+' of '+t+' student assignments confirmed.');finished=true;status.textContent=count+' student revision assignments confirmed. Students can find them in My Tasks.';button.textContent='Published';const a=el('a','Open revision tracker');a.href='#revision-tracker';root.append(a);}
  catch(e){status.textContent='Publishing interrupted. Some tasks may already be saved. Keep this planner open and use Retry same plan here to confirm and finish without repeating saved recipients.';button.textContent='Retry same plan';console.error('Revision assignment',e);}
  finally{busy=false;button.disabled=finished;document.dispatchEvent(new CustomEvent('viorosa:followups-published'));}
 };
}
