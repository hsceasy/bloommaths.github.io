import {topics} from "./maths-rescue-data.js?v=20261229-rescue1";
import {suggestions,grade,parseRoute} from "./maths-rescue-model.js?v=20261229-rescue1";
import {formatMath} from "./classroom/assessment-format.js?v=20261228-advanced-final1";
const root=document.querySelector("#rescue-app");
const cameFromPathway=new URLSearchParams(location.search).get("from")==="pathway";
if(cameFromPathway)document.querySelector("#student-link").href="classroom/student.html#learning-pathway";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const math=(tag,cls,text)=>formatMath(el(tag,cls),text);
const link=(txt,href,cls)=>{const a=el("a",cls,txt);a.href=href;return a;};
const btn=(txt,fn,secondary=false)=>{const b=el("button","button"+(secondary?" secondary":""),txt);b.type="button";b.addEventListener("click",fn);return b;};
const route=(t,l)=>"#"+t.id+(l?"/"+l.id:"");
const add=(parent,...children)=>{parent.append(...children);return parent;};
const title=(name,description)=>{const h=el("h1","",name);h.tabIndex=-1;return add(el("div","hero"),h,el("p","muted",description));};
const back=(text,href)=>link("← "+text,href,"back");
function finish(focus=true){if(focus){const heading=root.querySelector("h1");heading?.focus({preventScroll:true});window.scrollTo(0,0);}}
function pathCard(t){return add(link("",route(t),"path-card"),el("h3","",t.title),el("p","",t.description),el("span","",t.lessons.length+" mini-lessons →"));}
function home(){
  root.replaceChildren(title("Maths Rescue Centre","Choose what you’re stuck on. No year level, no timer and no judgement — start wherever you need."));
  const entry=add(el("section","entry"),add(el("div"),el("h2","","Not sure where to start?"),el("p","","Try ten quick questions to find a useful starting point.")),link("Find my starting point","#start","button"));
  const section=add(el("section"),el("h2","","Choose a skill"),add(el("div","grid"),...topics.map(pathCard)));
  const advanced=add(el("section","entry"),add(el("div"),el("h2","","Preparing for Mathematics Advanced?"),el("p","","Check the assumed knowledge for every NSW Year 11 and 12 Advanced topic.")),link("Check my prerequisite skills","prerequisite-checker.html","button secondary"));
  root.append(entry,section,advanced,el("p","notice","These independent checks are for your own learning. They are not submitted to a teacher, do not change grades and are not saved when you leave."));
}
function topicPage(t){
  root.replaceChildren(back("All rescue skills","#"),title(t.title,t.description));
  const cards=t.lessons.map(l=>add(link("",route(t,l),"lesson-link"),el("h3","",l.title),el("p","",l.idea),el("span","","Open mini-lesson →")));
  root.append(add(el("div","grid"),...cards),more(t));
}
function more(t){return add(el("section","more"),el("h2","","More practice"),el("p","muted","Explore an existing NSW example lesson for extra practice. These maths skills are useful wherever you study."),link("Open related course resource →",t.href,"button secondary"));}
function questionBox(q,i){
  const fs=el("fieldset","question"),legend=math("legend","","Question "+(i+1)+". "+q.prompt);fs.append(legend);
  const options=[...q.options,"__unsure"];
  for(const option of options){
    const label=el("label","option"),radio=el("input");radio.type="radio";radio.name="rescue-q-"+i;radio.value=option;
    label.append(radio,math("span","",option==="__unsure"?"I’m not sure yet":option));fs.append(label);
  }
  return fs;
}
function read(fs){return fs.querySelector("input:checked")?.value;}
function workedVisual(t,l){
  if(t.id==="fractions"&&l.id==="equivalent"){
    const figure=el("figure","fraction-visual");figure.setAttribute("aria-label","Six out of eight equal parts and three out of four equal parts shade the same amount.");
    for(const [num,den] of [[6,8],[3,4]]){
      const bar=el("div","fraction-bar");bar.style.gridTemplateColumns="repeat("+den+",1fr)";bar.setAttribute("aria-hidden","true");
      for(let i=0;i<den;i++)bar.append(el("span",i<num?"shaded":""));
      figure.append(add(el("div","fraction-row"),math("span","",num+"/"+den),bar));
    }
    figure.append(el("figcaption","","Both bars represent one whole; the shaded amount is the same."));return figure;
  }
  if(t.id==="integers"&&l.id==="number-line"){
    const figure=el("figure","number-visual"),line=el("div","number-line");
    line.setAttribute("aria-hidden","true");for(let n=-4;n<=5;n++){const tick=el("span",n===-3?"start-tick":n===4?"end-tick":"",String(n).replace("-","−"));line.append(tick);}
    figure.append(line,el("figcaption","","Start at −3 (pink), move seven steps to the right, and land on 4 (green)."));return figure;
  }
  return null;
}
function lessonPage(t,l){
  root.replaceChildren(back(t.title,route(t)),title(l.title,t.title));
  const idea=add(el("section","box idea"),el("h2","","Key idea"),math("p","",l.idea));
  const steps=add(el("ol","steps"),...l.steps.map(s=>math("li","",s)));
  const worked=add(el("section","box example"),el("h2","","Worked example"),math("p","",l.example),el("h3","","Step-by-step solution"),steps);
  const visual=workedVisual(t,l);if(visual)worked.insertBefore(visual,steps);
  const practice=add(el("section","box practice"),el("h2","","Now you try"),el("p","","Try these three questions. If you’re unsure, select “I’m not sure yet” and read the explanation."));
  const boxes=l.questions.map(questionBox),form=el("form"),questions=add(el("div","question-list"),...boxes),status=el("p","status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
  const actions=el("div","actions"),index=t.lessons.indexOf(l);
  const check=btn("Check my answers",()=>{
    const answers=boxes.map(read);
    const missing=answers.findIndex(a=>a===undefined);
    if(missing!==-1){status.textContent="Choose an answer or “I’m not sure yet” for every question.";boxes[missing].querySelector("input").focus();return;}
    let count=0;
    boxes.forEach((box,i)=>{
      const r=grade(l.questions[i],answers[i]);if(r.correct)count++;
      box.querySelectorAll("input").forEach(n=>n.disabled=true);
      const feedback=add(el("div","feedback "+(r.correct?"correct":"revisit")),el("strong","",r.correct?"Correct":r.known?"Incorrect — let’s work through it":"Let’s work through it"),math("p","","Answer: "+r.answer),math("p","",r.explanation));box.append(feedback);
    });
    check.hidden=true;check.disabled=true;
    status.textContent=count===3?"All three correct. Great work!":count+" of 3 correct. Read the explanations, then try again if you like.";
    status.tabIndex=-1;status.focus();
    actions.append(btn("Try again",()=>{lessonPage(t,l);root.querySelector("h1").focus();},true));
    if(index+1===t.lessons.length)actions.append(link("Choose another skill →","#","button"));
  });
  form.addEventListener("submit",event=>{event.preventDefault();if(!check.disabled)check.click();});
  actions.append(check);form.append(questions,status,actions);practice.append(form);
  root.append(add(el("div","stack"),idea,worked,practice),more(t));
  // Navigation is never gated by the self-check.
  if(index+1<t.lessons.length) root.append(add(el("div","actions"),link("Next mini-lesson →",route(t,t.lessons[index+1]),"button secondary")));
}
let checkAnswers={},step=0;
function quickCheck(reset=false){
  if(reset){checkAnswers={};step=0;}
  root.replaceChildren(back("All rescue skills","#"),title("Find my starting point","Ten quick questions, with no timer. This suggests topics to revisit; it does not measure mastery."));
  if(step>=topics.length){
    const needed=suggestions(topics,checkAnswers),section=add(el("section","box idea"),el("h2","",needed.length?"Suggested starting points":"Your starting points"),el("p","",needed.length?"These are good places to begin. Choose any one; you do not need to do them all.":"These short checks went well. You can still revisit any skill whenever you want."));
    if(needed.length)section.append(add(el("div","results-list"),...needed.map(t=>link(t.title+" →",route(t)))));
    root.append(section,add(el("div","actions"),link("Browse all rescue skills","#","button"),btn("Try the quick check again",()=>quickCheck(true),true)));finish();return;
  }
  const t=topics[step],meter=el("div","meter"),bar=el("span");bar.style.width=(step/topics.length*100)+"%";meter.setAttribute("role","progressbar");meter.setAttribute("aria-label","Quick check progress");meter.setAttribute("aria-valuemin","0");meter.setAttribute("aria-valuemax",String(topics.length));meter.setAttribute("aria-valuenow",String(step));meter.append(bar);
  const fs=questionBox(t.check,step);for(const n of fs.querySelectorAll("input"))if(n.value===checkAnswers[t.id])n.checked=true;
  const status=el("p","status");status.setAttribute("role","status");
  const next=btn(step===topics.length-1?"Find my starting points":"Next question →",()=>{const answer=read(fs);if(answer===undefined){status.textContent="Choose an answer, or choose “I’m not sure yet”.";fs.querySelector("input").focus();return;}checkAnswers[t.id]=answer;step++;quickCheck();});
  const actions=el("div","actions");
  if(step>0)actions.append(btn("Previous question",()=>{const answer=read(fs);if(answer!==undefined)checkAnswers[t.id]=answer;step--;quickCheck();},true));actions.append(next);
  root.append(add(el("div","stack"),el("p","muted","Question "+(step+1)+" of "+topics.length),meter,fs,status,actions));finish();
}
function render(){
  const r=parseRoute(topics,location.hash);
  if(r.page==="start"){quickCheck(true);return;}
  if(r.page==="topic")topicPage(r.topic);else if(r.page==="lesson")lessonPage(r.topic,r.lesson);else home();
  finish();
}
window.addEventListener("hashchange",render);render();
