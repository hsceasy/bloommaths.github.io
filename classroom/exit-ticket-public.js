import {STAGES,ticketsForYear,findTicket,getTicketQuestions,scoreTicket,stageAdvice} from './exit-ticket-core.js?v=20261228-exit1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
import {advancedTopicOrder} from './course-scope.js?v=20261228-advanced-final1';
const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let seq=0,lesson=null,stages=[],stageIndex=0,finished=false,answers=[],marks=[],best=[];
const params=new URLSearchParams(location.search),initial=findTicket(params.get('lesson')),member=params.get('classroom');
const initialStage=STAGES.findIndex(s=>s.id===params.get('stage'));let firstLoad=true;
if(initial)$('exit-year').value=String(initial.year);
if(member){$('exit-classroom').hidden=false;$('exit-classroom-link').href='classroom/student.html?'+new URLSearchParams({membership:member})+(params.get('return')==='heatmap'?'#student-heatmap':'#work');}
const year=() => Number($('exit-year').value);
function updateTopics(preferred){const entries=[...new Map(ticketsForYear(year()).map(x=>[x.topic,x.topicTitle]))].sort((a,b)=>advancedTopicOrder(a[0])-advancedTopicOrder(b[0]));$('exit-topic').replaceChildren(...entries.map(([v,n])=>new Option(n,v)));if(entries.some(x=>x[0]===preferred))$('exit-topic').value=preferred;updateLessons(initial?.topic===preferred?initial.id:null);}
function updateLessons(preferred){const rows=ticketsForYear(year()).filter(x=>x.topic===$('exit-topic').value);$('exit-lesson').replaceChildren(...rows.map(x=>new Option(x.title,x.id)));if(rows.some(x=>x.id===preferred))$('exit-lesson').value=preferred;void load();}
async function load(){
 const token=++seq;lesson=findTicket($('exit-lesson').value);stages=[];best=[];$('exit-form').hidden=true;$('exit-stage-tabs').replaceChildren();$('exit-feedback').textContent='Loading exit tickets…';
 if(!lesson){$('exit-feedback').textContent='Choose a lesson.';return;}
 const notes=new URL(lesson.href,document.baseURI);if(member)notes.searchParams.set('classroom',member);$('exit-notes').href=notes.href;
 try{const result=await getTicketQuestions(lesson);if(token!==seq)return;stages=result;show(firstLoad&&initial?.id===lesson.id&&initialStage>=0?initialStage:0);firstLoad=false;}
 catch(e){if(token===seq)$('exit-feedback').textContent=e.message;}
}
function show(i){
 if(!stages[i])return;stageIndex=i;finished=false;answers=Array(3).fill(null);marks=[];$('exit-feedback').replaceChildren();$('exit-stage-tabs').replaceChildren();
 for(const [j,s] of STAGES.entries()){const b=el('button',s.title+(best[j]===undefined?'':' · '+best[j]+'/3'));b.type='button';b.setAttribute('aria-pressed',String(j===i));b.onclick=()=>show(j);$('exit-stage-tabs').append(b);}
 const stage=stages[i];$('exit-description').textContent=stage.description;$('exit-questions').replaceChildren();$('exit-submit').hidden=false;$('exit-form').hidden=false;
 for(const [j,q] of stage.questions.entries()){
  const card=el('section');card.className='ticket-question';card.append(mathElement('h3',(j+1)+'. '+q.prompt));if(q.visual)card.append(visualElement(q.visual));
  const options=[];
  for(const o of q.options){const label=el('label');label.className='ticket-option';const input=el('input');input.type='radio';input.name='ticket-q-'+j;input.value=o.id;input.onchange=()=>{answers[j]=o.id;};label.append(input,mathElement('span',o.text));card.append(label);options.push({label,input,id:o.id});}
  marks.push({card,options});$('exit-questions').append(card);
 }
}
$('exit-form').onsubmit=e=>{
 e.preventDefault();if(finished||!stages[stageIndex])return;if(answers.some(x=>x===null)){$('exit-feedback').textContent='Choose an answer for all three questions first.';return;}
 finished=true;const stage=stages[stageIndex],score=scoreTicket(stage.questions,answers);best[stageIndex]=Math.max(best[stageIndex]??0,score);$('exit-stage-tabs').children[stageIndex].textContent=STAGES[stageIndex].title+' · '+best[stageIndex]+'/3';
 for(const [i,q] of stage.questions.entries()){
  for(const o of marks[i].options){o.input.disabled=true;if(o.id===q.answer)o.label.classList.add('ticket-correct');else if(o.id===answers[i])o.label.classList.add('ticket-incorrect');}
  const solution=el('div');solution.className='ticket-solution';solution.append(el('strong',answers[i]===q.answer?'Correct':'Incorrect'),mathElement('p',q.solution));marks[i].card.append(solution);
 }
 $('exit-submit').hidden=true;const result=el('div');result.className='ticket-result';result.append(el('h2',score+' / 3 correct'),el('p',stageAdvice(score,stage.id)));
 const retry=el('button','Retry this stage');retry.type='button';retry.onclick=()=>show(stageIndex);result.append(retry);
 if(stageIndex<2){const b=el('button','Try '+STAGES[stageIndex+1].label);b.type='button';b.onclick=()=>show(stageIndex+1);result.append(b);}
 $('exit-feedback').replaceChildren(result);
};
$('exit-year').onchange=()=>updateTopics();$('exit-topic').onchange=()=>updateLessons();$('exit-lesson').onchange=load;
updateTopics(initial?.topic);
