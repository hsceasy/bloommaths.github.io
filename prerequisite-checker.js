import {topics} from './prerequisite-data.js?v=20261229-prereq1';
import {makeCheck,findTopic,topicSkills,evaluate,unsure} from './prerequisite-model.js?v=20261229-prereq1';
import {formatMath} from './classroom/assessment-format.js?v=20261228-advanced-final1';
const root=document.querySelector('#prereq-app'),params=new URLSearchParams(location.search),returnLink=document.querySelector('#prereq-return');
const from=params.get('from');
if(from==='pathway'||from==='planner')returnLink.href='classroom/student.html#'+(from==='planner'?'smart-revision':'learning-pathway');
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const math=(tag,cls,txt)=>formatMath(el(tag,cls),txt);
const add=(n,...c)=>{n.append(...c);return n;};
const link=(txt,href,cls='button secondary')=>{const n=el('a',cls,txt);n.href=href;return n;};
const btn=(txt,fn,secondary=false)=>{const n=el('button','button'+(secondary?' secondary':''),txt);n.type='button';n.addEventListener('click',fn);return n;};
const title=(t,desc)=>{const h=el('h1','',t);h.tabIndex=-1;return add(el('div','hero'),h,el('p','muted',desc));};
const back=(text,href)=>link('← '+text,href,'back');
const yearHref=y=>'#year-'+y;
const topicHref=t=>'#'+t.id;
function finish(){root.querySelector('h1')?.focus({preventScroll:true});window.scrollTo(0,0);}
const descriptions={
 'line-a':'Coordinate graph: the line passes through (−1, −4), (0, −2), (1, 0) and (2, 2).',
 'line-b':'Coordinate graph: the line passes through (−1, 4), (0, 3), (1, 2) and (3, 0).',
 'parabola-a':'Coordinate graph: upward parabola with vertex (0, −4), passing through (−2, 0) and (2, 0).',
 'parabola-b':'Coordinate graph: upward parabola with vertex (2, −1), passing through (1, 0) and (3, 0).'
};
function visual(q){if(!q.visual||!descriptions[q.visual])return null;const img=el('img','prereq-graph');img.src='prerequisite-visuals/'+q.visual+'.png';img.alt=descriptions[q.visual];return img;}
let active=null;
function home(year=11){
 active=null;
 root.replaceChildren(title('Prerequisite Skill Checker','Before you start an Advanced topic, check the knowledge it builds on. Choose your course and topic.'));
 const tabs=el('div','prereq-year');tabs.setAttribute('aria-label','Choose year');
 for(const y of [11,12]){const b=btn('Year '+y+' Advanced',()=>{location.hash=yearHref(y);},y!==year);b.setAttribute('aria-pressed',String(y===year));tabs.append(b);}
 const grid=el('div','grid prereq-topic-list');
 for(const t of topics.filter(t=>t.year===year)){
  const a=link('',topicHref(t),'path-card prereq-topic');a.append(el('h3','',t.title),el('p','',topicSkills(t).length+' prior skills · '+topicSkills(t).length*2+' questions'),el('span','','Check my readiness →'));grid.append(a);
 }
 root.append(tabs,el('h2','','Year '+year+' Mathematics Advanced'),grid,el('p','notice','This first release covers NSW Years 11 and 12 Mathematics Advanced. These are informal self-checks, not tests for a grade, and they do not prevent you from opening the course notes.'),link('Need more foundational help?','maths-rescue.html','button secondary'));finish();
}
function intro(t){
 active=null;
 root.replaceChildren(back('Choose another topic',yearHref(t.year)),title(t.title,'Year '+t.year+' Mathematics Advanced · Prerequisite skills'));
 const list=add(el('ul','prereq-list'),...topicSkills(t).map(s=>el('li','',s.title)));
 const card=add(el('section','box idea'),el('h2','','What you’ll check'),list,el('p','muted','Two short questions per skill, '+(t.skills.length*2)+' questions in total.'));
 const actions=add(el('div','actions'),btn('Start skill check — Set A',()=>start(t,0)),btn('Try alternate Set B',()=>start(t,1),true),link('Open course topic',t.href));
 root.append(card,el('p','prereq-instructions','Try without notes first. Choose “I’m not sure yet” if you need help; there is no timer or pass mark. Review the explanations at the end.'),actions,el('p','muted','Answers are not sent to a teacher or saved when you leave. This is a starting-point check, not proof of mastery.'));finish();
}
function start(t,variant){active={topic:t,variant,items:makeCheck(t,variant),answers:{},page:0};quiz();}
function questionBox(q,i){
 const f=el('fieldset','question'),legend=math('legend','',(i+1)+'. '+q.prompt);f.append(legend);
 const diagram=visual(q);if(diagram)f.append(diagram);
 for(const value of [...q.options,unsure]){
  const label=el('label','option prereq-option'),n=el('input');n.type='radio';n.name='prereq-'+q.id;n.value=value;n.checked=active.answers[q.id]===value;
  label.append(n,math('span','',value===unsure?'I’m not sure yet':value));f.append(label);
 }
 return f;
}
function quiz(){
 const a=active,begin=a.page*3,qs=a.items.slice(begin,begin+3),boxes=qs.map((q,i)=>questionBox(q,begin+i)),pages=Math.ceil(a.items.length/3);
 root.replaceChildren(title(a.topic.title,'Prerequisite check · Set '+(a.variant===0?'A':'B')+' · Page '+(a.page+1)+' of '+pages));
 const meter=el('div','meter'),bar=el('span');bar.style.width=String(Math.min(100,begin/a.items.length*100))+'%';meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Check progress');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(a.items.length));meter.setAttribute('aria-valuenow',String(begin));meter.append(bar);
 const form=el('form','prereq-form'),status=el('p','status');status.setAttribute('role','status');
 function collect(requireAll){let missing=-1;for(const [i,box] of boxes.entries()){const value=box.querySelector('input:checked')?.value;if(value!==undefined)a.answers[qs[i].id]=value;else if(missing<0)missing=i;}
  if(requireAll&&missing>=0){status.textContent='Choose an answer or “I’m not sure yet” for every question.';boxes[missing].querySelector('input')?.focus();return false;}return true;}
 const actions=el('div','actions');
 if(a.page>0)actions.append(btn('Previous page',()=>{collect(false);a.page--;quiz();},true));
 const next=btn(a.page===pages-1?'See my skill results':'Next questions →',()=>{if(!collect(true))return;if(a.page===pages-1)results();else{a.page++;quiz();}});
 actions.append(next,btn('Leave check',()=>{if(globalThis.confirm('Leave this check? Your answers will not be saved.'))intro(a.topic);},true));
 form.addEventListener('submit',e=>{e.preventDefault();next.click();});
 form.append(add(el('div','question-list'),...boxes),status,actions);root.append(meter,el('p','muted','Questions '+(begin+1)+'–'+(begin+qs.length)+' of '+a.items.length),form);finish();
}
function revisionLink(text,href,cls){const a=link(text,href,cls);a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',text+' (opens in a new tab)');return a;}
function resultCard(r){
 const labels={'went-well':'Both checks correct','review':'Quick review suggested','revisit':'Revisit this first'};
 const card=el('article','prereq-card '+r.status),heading=add(el('div','prereq-result-head'),el('h3','',r.skill.title),el('span','prereq-score',r.correct+' of 2 correct'));
 const summary=r.status==='went-well'?'These two questions went well. You can still revise the skill if you want.':r.unsure===2?'You selected “I’m not sure yet” for both questions. Start with the suggested resource.':r.status==='review'?'One of the two checks needs review. Read the explanation and practise before trying again.':'The two checks suggest this skill is a useful place to start revising.';
 card.append(heading,el('strong','',labels[r.status]),el('p','',summary));
 const actions=el('div','actions');
 if(r.skill.rescue)actions.append(revisionLink('Maths Rescue mini-lesson',r.skill.rescue,r.status==='went-well'?'button secondary':'button'));
 actions.append(revisionLink('Review related course notes',r.skill.resource,r.skill.rescue||r.status==='went-well'?'button secondary':'button'));
 card.append(actions,el('p','muted','Revision resources open in a new tab so you can return to these results.'));
 const detail=el('details','prereq-review');detail.append(el('summary','','Review questions and worked explanations'));
 for(const item of r.items){const q=item.question,f=el('div','prereq-feedback'+(item.correct?' correct':''));
  f.append(el('strong','',item.correct?'Correct':item.selected===unsure?'Not sure yet — worked explanation':'Incorrect — worked explanation'),math('p','',q.prompt));
  const img=visual(q);if(img)f.append(img);
  if(!item.correct)f.append(math('p','','Your answer: '+(item.selected===unsure?'I’m not sure yet':item.selected)));
  f.append(math('p','','Answer: '+q.answer),math('p','',q.explanation));detail.append(f);
 }card.append(detail);return card;
}
function results(){
 const a=active,r=evaluate(a.topic,a.items,a.answers),gaps=r.filter(x=>x.correct<2),wentWell=r.filter(x=>x.correct===2);
 root.replaceChildren(back('Choose another topic',yearHref(a.topic.year)),title('Your starting points',a.topic.title+' · Prerequisite check'));
 root.append(el('p','notice',gaps.length?'Start with the suggested skills. You don’t have to revise everything, and you can open the course topic whenever you like.':'Both checks went well for all the selected skills. This is encouraging, but a short check cannot establish mastery.'));
 if(gaps.length)root.append(add(el('section','prereq-section'),el('h2','','Suggested revision'),...gaps.map(resultCard)));
 if(wentWell.length){const d=el('details','box');d.append(el('summary','','Checks that went well ('+wentWell.length+')'),...wentWell.map(resultCard));root.append(d);}
 root.append(add(el('div','actions'),link('Open '+a.topic.title,a.topic.href,'button'),btn('Try '+(a.variant===0?'Set B (different questions)':'Set A again'),()=>start(a.topic,1-a.variant),true),link('Choose another topic',yearHref(a.topic.year))));finish();
}
function render(){
 const hash=location.hash.replace(/^#/,'');const t=findTopic(hash||params.get('topic')||'');
 if(t){intro(t);return;}
 const y=hash==='year-12'||(!hash&&params.get('year')==='12')?12:11;home(y);
}
window.addEventListener('hashchange',render);render();
