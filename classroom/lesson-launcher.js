import {launcherTopics,launcherSelection,starterFor,launcherLinks,topicKey} from './lesson-launcher-model.js?v=20261229-launchdesk1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(label,onClick)=>{const b=el('button',label,'td-button');b.type='button';b.addEventListener('click',onClick);return b;};
const link=(label,href,external=true)=>{const a=el('a',label,'td-link');a.href=href;if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;};
const opts=(select,rows)=>{select.replaceChildren(...rows.map(([value,label])=>{const o=el('option',label);o.value=value;return o;}));select.value=rows[0]?.[0]||'';};
const field=(label,s)=>{const l=el('label',undefined,'td-field');l.append(el('span',label),s);return l;};
const section=(title,...content)=>{const s=el('section',undefined,'td-card');s.append(el('h3',title),...content);return s;};
const actions=(...items)=>{const box=el('div',undefined,'td-actions');box.append(...items);return box;};
export function goTeacherPanel(id){
 const a=document.querySelector('#workspace .side a[href="#'+id+'"], #tracker-views a[href="#'+id+'"], #assessment-builder .assessment-actions a[href="#'+id+'"]');
 if(!a||a.hidden)return false;
 a.click();return true;
}
function questionCard(q,i,showAnswers=true){
 const c=el('div',undefined,'td-question');c.append(mathElement('h4',(i+1)+'. '+q.prompt));
 if(q.visual)c.append(visualElement(q.visual));
 const list=el('ol');list.type='A';for(const o of q.options){const li=el('li');li.append(mathElement('span',o.text));list.append(li);}c.append(list);
 if(showAnswers){const ans=el('details');ans.append(el('summary','Answer and worked solution'),mathElement('p',q.options.find(o=>String(o.id)===String(q.answer))?.text||''),mathElement('p',q.solution));c.append(ans);}
 return c;
}
async function printStarter(selection,starter){
 const sheet=el('div',undefined,'td-print-sheet');
 sheet.append(el('h1','Maths warm-up'),el('p',starter.scope),...starter.questions.map((q,i)=>questionCard(q,i,false)));
 document.body.append(sheet);document.body.classList.add('td-printing');
 // Wait briefly for any mathematical diagrams to decode before opening print.
 try{const images=[...(sheet.querySelectorAll?.('img')||[])];if(images.length){await Promise.race([Promise.allSettled(images.map(img=>img.decode?.())),new Promise(resolve=>setTimeout(resolve,1500))]);}globalThis.print();}finally{document.body.classList.remove('td-printing');sheet.remove();}
}
export function initLessonLauncher(classroom){
 const root=document.getElementById('lesson-launcher'),nav=document.querySelector('a[href="#lesson-launcher"]');if(!root||!nav)return;
 root._launcherCleanup?.();
 const topics=launcherTopics(classroom);nav.hidden=!topics.length;if(!topics.length){root.hidden=true;return;}
 const out=document.getElementById('launcher-output'),topic=document.getElementById('launcher-topic'),lesson=document.getElementById('launcher-lesson'),source=document.getElementById('launcher-source'),status=document.getElementById('launcher-status');
 let seq=0;const isAdvanced=!!advancedYear(classroom),priorTopic=topic.value,priorLesson=lesson.value;
 opts(topic,topics.map(t=>[t.file,t.topic]));if(topics.some(t=>t.file===priorTopic))topic.value=priorTopic;
 function updateLessons(remember=false){
  const t=topics.find(t=>t.file===topic.value);
  opts(lesson,t?.lessons.map(l=>[l.id,l.title])||[]);if(remember&&t?.lessons.some(l=>l.id===priorLesson))lesson.value=priorLesson;
  updateSource();
 }
 function updateSource(){
  const t=topics.find(t=>t.file===topic.value),i=t?.lessons.findIndex(l=>l.id===lesson.value)||0;
  opts(source,[...(i>0?[['previous','Previous lesson']]:[]),['current','Current lesson warm-up']]);
  void show();
 }
 async function show(){
  const token=++seq;let selection;
  try{selection=launcherSelection(classroom,topic.value,lesson.value,source.value);}catch{out.textContent='Select a lesson in this course.';return;}
  status.textContent='';out.replaceChildren();
  const links=launcherLinks(selection),summary=el('div',undefined,'td-lesson-title');
  summary.append(el('p',selection.topic.topic,'td-muted'),el('h3',selection.lesson.title));out.append(summary);
  const retrieval=section('Retrieval starter',el('p','Loading warm-up questions…','td-muted'));
  out.append(retrieval,section('Teach',el('p','Open the selected lesson at its existing notes and worked examples.'),actions(link('Open lesson notes',links.notes),...(links.prerequisite?[link('Prerequisite skill checker',links.prerequisite)]:[]))),
   section('Independent practice',el('p','Choose practice from the existing course resources. No new task is assigned from this launcher.'),actions(link('Open skill practice / topic resources',links.practice),link('Open topic hub',links.topic))));
  if(isAdvanced){
   const independent='../advanced-exit-tickets.html?'+new URLSearchParams({lesson:selection.lesson.id,stage:'foundation'});
   const openAssign=button('Prepare exit tickets for this lesson',()=>{
    const ticket=document.getElementById('exit-tickets');
    if(!classroom.is_active){status.textContent='Reactivate the class before preparing assignments.';return;}
    if(!ticket?._launcherSelect?.(topicKey(selection.topic),selection.lesson.id)){status.textContent='Exit-ticket preparation is unavailable or an assignment is being published. Try again shortly.';return;}
    goTeacherPanel('exit-tickets');
   });openAssign.disabled=!classroom.is_active;
   const heat=button('View topic heatmap',()=>{
    const picker=document.getElementById('heat-topic'),key=topicKey(selection.topic);
    if(!picker||![...picker.options].some(o=>o.value===key)){status.textContent='Topic heatmap unavailable.';return;}
    picker.value=key;const group=document.getElementById('heat-group');if(group)group.value='all';picker.onchange?.();goTeacherPanel('exit-heatmap');
   });
   out.append(section('Check understanding',el('p','Preview independent Foundation, Application and Mastery tickets, or prepare a graded classroom assignment.'),actions(link('Preview the three ticket stages',independent),openAssign)),
    section('Plan the next lesson',el('p','Review the class heatmap and expand the intervention groups when results are available.'),actions(heat)));
  }else{
   out.append(section('Check understanding',el('p','Use the existing assessment builder to choose or publish a short skills quiz. Junior three-stage exit tickets are not available yet.'),actions(button('Open assessment builder',()=>goTeacherPanel('assessment-builder')))),
    section('Plan the next lesson',el('p','Review assessment results and the existing intervention-group recommendations.'),actions(button('Open assessment analysis',()=>goTeacherPanel('analysis')))));
  }
  try{
   const starter=await starterFor(selection);if(token!==seq)return;
   retrieval.replaceChildren(el('h3','Retrieval starter'),el('p',starter.label+' · '+starter.scope,'td-muted'));
   if(!starter.questions.length){retrieval.append(el('p','No suitable question set found in the installed bank. Use the course notes or practice link below.','td-notice'));return;}
   if(starter.questions.length<3)retrieval.append(el('p','Only '+starter.questions.length+' distinct suitable question(s) available.','td-notice'));
   retrieval.append(...starter.questions.map((q,i)=>questionCard(q,i)),actions(button('Print starter (questions only)',()=>printStarter(selection,starter))));
   retrieval.append(el('p','Answers stay closed until opened. Starter questions are ungraded teacher previews.','td-muted'));
  }catch{if(token===seq)retrieval.replaceChildren(el('h3','Retrieval starter'),el('p','The starter bank could not be loaded. Lesson and practice links remain available.','td-notice'));}
 }
 topic.onchange=()=>updateLessons();lesson.onchange=updateSource;source.onchange=show;
 // Avoid loading the large junior/Advanced bank until the teacher opens the launcher.
 function appears(){if(location.hash==='#lesson-launcher'){if(!lesson.value)updateLessons(true);else void show();}}
 nav.addEventListener('click',appears);window.addEventListener('hashchange',appears);window.addEventListener('popstate',appears);
 root._launcherCleanup=()=>{seq++;nav.removeEventListener('click',appears);window.removeEventListener('hashchange',appears);window.removeEventListener('popstate',appears);};
 if(location.hash==='#lesson-launcher')updateLessons(true);else {lesson.replaceChildren();out.replaceChildren();}
}
