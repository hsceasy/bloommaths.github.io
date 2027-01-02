(()=>{'use strict';
 const flowers={"needs": "<svg class=\"result-flower\" viewBox=\"-43 -43 86 90\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0 42 Q-8 23 0 0\" fill=\"none\" stroke=\"#829678\" stroke-width=\"2\"/><path d=\"M-2 32 Q-28 8 -30 17 Q-21 34 -2 32 M-1 23 Q23 1 26 10 Q20 25 -1 23\" fill=\"#a9b79a\" stroke=\"#829678\" stroke-width=\".8\"/><path d=\"M-23 0 Q-35 -21 -12 -28 Q0 -39 13 -27 Q35 -23 24 0 Q16 24 0 25 Q-20 20 -23 0\" fill=\"#d9a0ae\" stroke=\"#ad7589\"/><path d=\"M-18 -7 Q-8 14 10 10 Q24 -4 9 -16 Q-7 -26 -14 -10 Q-15 2 3 3 Q12 -2 3 -9\" fill=\"none\" stroke=\"#ad7589\" stroke-width=\"1.3\"/><path d=\"M-23 0 Q0 23 24 0 M-12 -28 Q-4 -12 13 -27\" fill=\"none\" stroke=\"#b98091\"/></svg>", "good": "<svg class=\"result-flower\" viewBox=\"-43 -43 86 90\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M0 42 Q-8 23 0 0\" fill=\"none\" stroke=\"#829678\" stroke-width=\"2\"/><path d=\"M-2 32 Q-28 8 -30 17 Q-21 34 -2 32 M-1 23 Q23 1 26 10 Q20 25 -1 23\" fill=\"#a9b79a\" stroke=\"#829678\" stroke-width=\".8\"/></svg>"};
 const data=JSON.parse(document.getElementById('senior-data').textContent),root=document.getElementById('content');
 const key='viorosa-senior-diagnostic-v1:'+data.hub,latest=key+':latest';
 const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const add=(parent,tag,text,cls)=>{const e=E(tag,text,cls);parent.append(e);return e};
 const link=(parent,label,href,cls='button')=>{const a=add(parent,'a',label,cls);a.href=href;return a};
 const button=(parent,label,fn,cls)=>{const b=add(parent,'button',label,cls);b.type='button';b.onclick=fn;return b};
 const read=(k,def)=>{for(const storage of [sessionStorage,localStorage])try{const x=JSON.parse(storage.getItem(k));if(x!==null)return x}catch{}return def};
 const save=(k,v)=>{let ok=false;for(const storage of [sessionStorage,localStorage])try{storage.setItem(k,JSON.stringify(v));ok=true}catch{}return ok};
 const math=(el,markup)=>{el.innerHTML=markup||'';return el}; // markup from the site-owned static bank only
 const fmt=(x)=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
 const typeset=()=>window.MathJax?.typesetPromise?.([root])?.catch(()=>{});
 const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const check=(q,p)=>p===q.correct;
 if(document.body.dataset.mode==='diagnostic'){
  const qs=data.questions,picks=Array(qs.length).fill(null),options=qs.map(q=>shuffle(q.options.map((_,i)=>i)));let page=0,start=Date.now(),finished=false,timerOn=false;
  const intro=add(root,'section',undefined,'panel intro');add(intro,'p',qs.length+' questions · 1 mark each. Choose “I don’t know yet” when you are unsure. Your results will show what is going well and what to revise.');
  link(intro,'Open previous topic diagnostic and history',data.hub+'?legacyDiagnostic=1&view=diagnostic','back');
  const bar=add(intro,'div',undefined,'toolbar');const number=add(bar,'span',undefined,'question-count');const time=add(bar,'span','Timer off');button(bar,'Toggle timer',()=>{timerOn=!timerOn;updateTime()});const progress=add(intro,'div',undefined,'progress'),fill=add(progress,'span');
  const list=add(root,'div'),nav=add(root,'div',undefined,'toolbar pager'),err=add(root,'p','','status');err.setAttribute('role','alert');
  const pages=Math.ceil(qs.length/3);
  const updateTime=()=>time.textContent=timerOn?'Time: '+fmt(Math.floor((Date.now()-start)/1000)):'Timer off';setInterval(updateTime,1000);
  function update(){const count=picks.filter(p=>p!==null).length;number.textContent=count+' of '+qs.length+' answered';fill.style.width=(100*count/qs.length)+'%'}
  function draw(){
   list.replaceChildren();nav.replaceChildren();err.textContent='';
   add(list,'h2','Questions '+(page*3+1)+'–'+Math.min(qs.length,page*3+3)+' of '+qs.length);
   qs.slice(page*3,page*3+3).forEach((q,j)=>{
    const i=page*3+j,f=add(list,'fieldset',undefined,'question');const legend=add(f,'legend');math(legend,(i+1)+'. '+q.prompt);add(f,'div',q.foundation?'Foundation knowledge':'Topic knowledge','heading-skill');if(q.diagram)math(add(f,'div',undefined,'diagram'),q.diagram);
    [...options[i],-1].forEach(k=>{const l=add(f,'label'),r=add(l,'input');r.type='radio';r.name='question-'+i;r.value=k;r.checked=picks[i]===k;math(add(l,'span'),k===-1?'I don’t know yet':q.options[k]);r.onchange=()=>{picks[i]=k;update()}});
   });
   const back=button(nav,'Previous',()=>{page--;draw();list.scrollIntoView({block:'start'})});back.disabled=page===0;
   if(page<pages-1)button(nav,'Next questions',()=>{page++;draw();list.scrollIntoView({block:'start'})},'primary');
   else button(nav,'Submit diagnostic',submit,'primary');
   update();typeset();
  }
  function submit(){
   if(finished)return;
   const missing=picks.indexOf(null);if(missing!==-1){page=Math.floor(missing/3);draw();err.textContent='Please answer question '+(missing+1)+'. Choose “I don’t know yet” if unsure.';list.querySelector('fieldset:nth-of-type('+(missing%3+1)+')')?.scrollIntoView({block:'center'});return}
   const rows=qs.map((q,i)=>({prompt:q.prompt,diagram:q.diagram,skill:q.skill,foundation:q.foundation,revise:q.revise,direct:q.direct,solution:q.solution,answer:q.options[q.correct],response:picks[i]===-1?'I don’t know yet':q.options[picks[i]],correct:check(q,picks[i])}));
   const attempt={id:String(Date.now()),date:new Date().toISOString(),seconds:Math.floor((Date.now()-start)/1000),rows};
   const history=read(key,[]);if(!save(latest,attempt)){err.textContent='Results could not be saved in this browser. Please enable site storage and try again.';return}
   save(key,[attempt,...history].slice(0,25));finished=true;location.assign(data.results);
  }
  draw();return;
 }
 const report=read(latest,null);if(!report?.rows?.length){const empty=add(root,'section',undefined,'panel');add(empty,'h2','No diagnostic attempt yet');add(empty,'p','Complete the diagnostic to see your personalised results.');link(empty,'Start diagnostic',data.diag,'button primary');return}
 const attempts=read(key,[]);let current=report;
 function render(attempt){
  root.replaceChildren();const rows=attempt.rows,total=rows.length,correct=rows.filter(r=>r.correct).length,pct=Math.round(100*correct/total);
  const score=add(root,'section',undefined,'panel score-area'),ring=add(score,'div',undefined,'ring');ring.style.setProperty('--pct',pct+'%');const circle=add(ring,'div');add(circle,'strong',pct+'%');add(circle,'span',correct+' / '+total);
  const right=add(score,'div');add(right,'h2','Diagnostic summary');const stats=add(right,'div',undefined,'stats');
  for(const [v,t] of [[correct,'Correct'],[total-correct,'Incorrect'],[fmt(attempt.seconds),'Time taken']]){const stat=add(stats,'div',undefined,'stat');add(stat,'strong',String(v));add(stat,'span',t)}
  const foundation=rows.filter(r=>r.foundation);if(foundation.length&&foundation.length<total){const f=foundation.filter(r=>r.correct).length;add(right,'p','Foundation: '+f+'/'+foundation.length+' · Topic: '+(correct-f)+'/'+(total-foundation.length),'muted')}
  const by=new Map();for(const r of rows){const k=r.skill;let g=by.get(k);if(!g){g={skill:k,n:0,ok:0,revise:r.revise,direct:r.direct};by.set(k,g)}g.n++;g.ok+=Number(r.correct)}
  const all=[...by.values()];
  function section(title,kind,items){
   const wrap=add(root,'section',undefined,'report '+kind);const h=add(wrap,'h2');h.innerHTML=flowers[kind];h.append(document.createTextNode(' '+title));
   if(!items.length){add(wrap,'p',kind==='good'?'No skill groups fully correct yet. Keep growing — start with the revision below.':'Every assessed skill is going well. Great work!');return}
   for(const g of items){const card=add(wrap,'div',undefined,'skill'),head=add(card,'div',undefined,'skill-head');add(head,'span',g.skill);add(head,'span',g.ok+'/'+g.n);if(g.n===1)add(card,'p','One question sampled · limited evidence','muted');const p=add(card,'div',undefined,'bar'),f=add(p,'span');f.style.width=(100*g.ok/g.n)+'%';
    if(kind==='needs'){const a=add(card,'div',undefined,'actions');link(a,g.direct?'Revise this skill':'Browse topic lessons',g.revise||data.hub);link(a,'Practise this skill',data.hub+'?seniorPractice='+encodeURIComponent(g.skill),'button secondary')}
   }
  }
  section('Going well','good',all.filter(g=>g.ok===g.n));section('Needs more practice','needs',all.filter(g=>g.ok<g.n));
  add(root,'p','Practice links open the topic’s skills quiz; where an exact skill filter is available, it is selected automatically.','muted');
  const review=add(root,'details',undefined,'review');add(review,'summary','Review all questions and answers');
  rows.forEach((r,i)=>{const a=add(review,'article');math(add(a,'h3'),(i+1)+'. '+r.prompt);if(r.diagram)math(add(a,'div',undefined,'diagram'),r.diagram);add(a,'strong',r.correct?'Correct — 1/1':'Incorrect — 0/1',r.correct?'correct':'incorrect');math(add(a,'p'),'Your answer: '+r.response);math(add(a,'p'),'Correct answer: '+r.answer);if(r.solution)math(add(a,'div'),r.solution)});
  if(attempts.length>1){const hist=add(root,'details',undefined,'review');add(hist,'summary','Past diagnostic attempts');for(const a of attempts){const n=a.rows.filter(r=>r.correct).length;button(hist,new Date(a.date).toLocaleString()+' · '+n+'/'+a.rows.length,()=>{current=a;render(a);root.scrollIntoView()})}}
  const actions=add(root,'div',undefined,'actions');link(actions,'Retake diagnostic',data.diag,'button primary');link(actions,'Back to topic',data.hub);button(actions,'Print / save results',()=>{review.open=true;window.print()});
  typeset();
 }
 render(current);
})();
