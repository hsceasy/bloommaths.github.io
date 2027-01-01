import {ticketsForYear,getTicketQuestions,STAGES,ticketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {publishTicket} from './exit-ticket-assignment.js?v=20261228-exit1';
import {advancedYear,advancedTopicOrder} from './course-scope.js?v=20261228-advanced-final1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function initExitTickets(db,classroom){
 const root=document.getElementById('exit-tickets'),nav=document.querySelector('a[href="#exit-tickets"]');if(!root||!nav)return;
 const year=advancedYear(classroom);if(!year){nav.hidden=true;root.hidden=true;return;}
 nav.hidden=false;if(root.dataset.ready){if(root._launcherClassroom?.id===classroom.id){Object.assign(root._launcherClassroom,classroom);root._launcherRefresh?.();}return;}root.dataset.ready='1';root._launcherClassroom=classroom;
 const topics=ticketsForYear(year).sort((a,b)=>advancedTopicOrder(a.topic)-advancedTopicOrder(b.topic)),topic=root.querySelector('#ticket-topic'),lesson=root.querySelector('#ticket-lesson'),out=root.querySelector('#ticket-preview'),status=root.querySelector('#ticket-status'),stagePicker=root.querySelector('#ticket-stage'),due=root.querySelector('#ticket-due'),form=root.querySelector('form'),publish=root.querySelector('#ticket-publish');
 let chosen=null,stages=[],busy=false,token=0;
 topic.replaceChildren(...[...new Map(topics.map(x=>[x.topic,x.topicTitle]))].map(([v,n])=>new Option(n,v)));
 function updateLessons(){lesson.replaceChildren(...topics.filter(x=>x.topic===topic.value).map(x=>new Option(x.title,x.id)));void preview();}
 async function preview(){
  const seq=++token;chosen=topics.find(x=>x.id===lesson.value);stages=[];publish.disabled=true;out.textContent='Loading the three exit tickets…';status.textContent='';
  try{const rows=await getTicketQuestions(chosen);if(seq!==token)return;stages=rows;out.replaceChildren();
   for(const stage of stages){
    const card=el('details');card.className='ticket-stage ticket-'+stage.id;card.append(el('summary',stage.title+' — 3 questions'),el('p',stage.description));
    for(const [i,q] of stage.questions.entries()){
     const d=el('div');d.className='ticket-preview-question';d.append(mathElement('p',(i+1)+'. '+q.prompt));if(q.visual)d.append(visualElement(q.visual));
     const answers=el('details');answers.append(el('summary','Answer and worked solution'));for(const o of q.options)answers.append(mathElement('p',o.text+(o.id===q.answer?' ✓':'')));answers.append(mathElement('p',q.solution));d.append(answers);card.append(d);
    }out.append(card);
   }
   publish.disabled=!classroom.is_active||busy;
   if(!classroom.is_active)status.textContent='Reactivate the class to assign exit tickets.';
  }catch(e){if(seq===token){out.textContent=e.message;status.textContent='The Advanced bank and exit-ticket update must both be installed.';}}
 }
 topic.onchange=updateLessons;lesson.onchange=preview;stagePicker.replaceChildren(new Option('All 3 stages (9 questions)','all'),...STAGES.map(s=>new Option(s.title+' (3 questions)',s.id)));
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||!chosen||!stages.length||!classroom.is_active)return;
  const selected=stages.filter(s=>stagePicker.value==='all'||s.id===stagePicker.value);
  if(!selected.length)return;
  if(!confirm('Publish '+selected.length+' exit ticket'+(selected.length===1?'':'s')+' for '+chosen.title+' to this class?'))return;
  busy=true;const controls=[topic,lesson,stagePicker,due,publish];controls.forEach(c=>c.disabled=true);
  const deadline=due.value?new Date(due.value+'T23:59:59').toISOString():null;
  const results=[];
  try{
   for(const stage of selected)results.push({stage,...await publishTicket(db,classroom,chosen,stage,deadline,t=>status.textContent=t)});
   status.replaceChildren(el('strong','Exit tickets ready.'),...results.map(r=>{const p=el('p',r.stage.title+' — '+r.status+' '),a=el('a','Analyse results');a.href='#analysis';a.onclick=e=>{e.preventDefault();location.hash='analysis';document.dispatchEvent(new CustomEvent('viorosa:analyse-assessment',{detail:{id:r.id}}));};p.append(a);return p;}));
   document.dispatchEvent(new CustomEvent('viorosa:assessment-published'));
  }catch(err){status.textContent=results.length+' stage(s) confirmed. '+err.message+' Retry to resume; published stages will not be duplicated.';}
  finally{busy=false;controls.forEach(c=>c.disabled=false);publish.disabled=!classroom.is_active;}
 };
 // Teacher launcher only prepares the existing form; it never publishes.
 root._launcherRefresh=()=>{if(!busy)void preview();};
 root._launcherSelect=(topicId,lessonId)=>{
  if(busy||!classroom.is_active||!topics.some(l=>l.topic===topicId&&l.id===lessonId))return false;
  topic.value=topicId;lesson.replaceChildren(...topics.filter(l=>l.topic===topicId).map(x=>new Option(x.title,x.id)));
  lesson.value=lessonId;void preview();return true;
 };
 updateLessons();
 // The sidebar uses hash navigation. A deep link can select a lesson for this class.
}
