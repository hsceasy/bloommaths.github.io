(()=> {
 const mode=document.body.dataset.vmRoute||'hub', tabs={notes:'1',practice:'4',mistakes:'2',exam:'3',lesson:'1'},
  params=new URLSearchParams(location.search), c=params.get('classroom'),
  destinations=["maths-advanced/year-11/working-with-functions/algebraic-techniques.html", "maths-advanced/year-11/working-with-functions/introduction-to-functions-and-relations.html", "maths-advanced/year-11/working-with-functions/linear-functions.html", "maths-advanced/year-11/working-with-functions/quadratic-and-cubic-functions.html", "maths-advanced/year-11/working-with-functions/reciprocal-functions.html", "maths-advanced/year-11/working-with-functions/constructing-and-using-functions.html", "maths-advanced/year-11/working-with-functions/direct-and-inverse-variation.html", "maths-advanced/year-11/working-with-functions/circles-and-semicircles.html", "maths-advanced/year-11/working-with-functions/properties-of-functions-relations-and-graphs.html", "maths-advanced/year-11/working-with-functions/piecewise-defined-functions.html", "maths-advanced/year-11/working-with-functions/absolute-value-functions.html"],
  lessons=[...document.querySelectorAll('#tab-1 .lesson-fold')],selected=mode==='lesson'?Number(document.body.dataset.vmLesson||0):-1;
 function carry(href){const u=new URL(href,document.baseURI);if(c)u.searchParams.set('classroom',c);return u.href}
 function classroomTarget(){const hash=location.hash.slice(1);if(!hash)return null;let id=hash;try{id=decodeURIComponent(hash)}catch{}const n=document.getElementById(id);return n?.classList?.contains('classroom-lesson-anchor')?n:null}
 function redirectLesson(index,hash=''){
  if(!Number.isInteger(index)||!destinations[index])return false;
  const u=new URL(destinations[index],document.baseURI);
  for(const [key,val] of params)if(key!=='lesson')u.searchParams.set(key,val);
  if(hash)u.hash=hash;
  location.replace(u.href);return true;
 }
 function followLegacy(){
  const target=classroomTarget();
  if(target){
   const index=lessons.indexOf(target.closest('.lesson-fold'));
   if(index>=0&&index!==selected)return redirectLesson(index,location.hash);
  }
  if(mode==='notes'&&params.has('lesson'))return redirectLesson(Number(params.get('lesson')),location.hash);
  return false;
 }
 if(followLegacy())return;
 for(const a of document.querySelectorAll('nav.nav a,.vm-linked-back,.vm-lesson-link'))a.href=carry(a.getAttribute('href'));
 let tab=tabs[mode];
 if(tab){document.querySelectorAll('.hub-tab').forEach(p=>p.hidden=p.id!=='tab-'+tab);document.querySelector('nav.nav a[data-tab="'+tab+'"]')?.setAttribute('aria-current','page')}
 if(mode==='lesson'){
  lessons.forEach((lesson,i)=>{lesson.hidden=i!==selected;lesson.open=i===selected});
  const t=classroomTarget();if(t)for(let p=t.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  for(const group of document.querySelectorAll('#p0 > .lesson-fold:not([hidden]) > .lesson-body > details')){
   group.addEventListener('toggle',()=>{if(group.open)window.MathJax?.typesetPromise?.([group]).catch(()=>{})});
  }
 }else{
  lessons.forEach(lesson=>{lesson.hidden=true;lesson.open=false});
 }
 window.addEventListener('hashchange',()=>{
  if(followLegacy())return;
  if(mode==='lesson'){
   const t=classroomTarget();
   if(t){
    for(let p=t.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    t.scrollIntoView?.({block:'center'});
   }
  }
 });
 if(mode==='practice'&&params.has('skill')){
  const rawSkill=params.get('skill'),skill=({'Functions and relations':'Introduction to functions and relations','Properties of functions':'Properties of functions, relations and graphs'})[rawSkill]||rawSkill;
  const fold=[...document.querySelectorAll('.vm-skill-fold')].find(x=>x.querySelector('summary').textContent===skill);if(fold)fold.open=true;
 }
 window.MathJax?.typesetPromise?.().catch(()=>{});
})();
