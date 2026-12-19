(async () => {
'use strict';
const data=window.vmVic8Topic, {topic,title,skills,slugs,bank,diagnostic}=data, page=document.body.dataset.page, prefix='vic8_'+topic+'_';
const file=p=>prefix+p+'.html', $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const {connectVictoria}=await import('./vic8-bloom-classroom.js?v=bloom20261219');
const connection=await connectVictoria(data,params),store=connection.storage,session=connection.session;
if(connection.member&&!params.has('classroom'))params.set('classroom',connection.member.id);
const read=(k,f={})=>{try{return JSON.parse(store.getItem(k)||'null')??f}catch{return f}};
const write=(k,v)=>{try{store.setItem(k,JSON.stringify(v))}catch(e){console.warn('Local progress could not be saved',e)}};
const K='vm.audit.vic8.diagnostics', M='viorosa.vic8.preview.v1', G='viorosa:vic8:'+topic+':v1', H=location.pathname.replace(/[^/]+$/,file('hub'))+':test-history', R='vm.vic8.'+topic+'.result', D='vm.vic8.'+topic+'.diagnostic.draft', A='vm.vic8.'+topic+'.attempts';
const vulgar={ '½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅚':'5/6','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8' };
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Render trusted supplied math markup, plus ordinary fractions in text. Do not interpret typed responses as markup.
function math(value){
 const t=document.createElement('template');t.innerHTML=String(value??'');
 for(const el of [...t.content.querySelectorAll('*')]){
  if(!['SPAN','SUP','SUB','BR','B','STRONG','EM','I','P'].includes(el.tagName)){el.replaceWith(document.createTextNode(el.textContent));continue}
  for(const a of [...el.attributes])if(!((a.name==='class'&&a.value==='frac')||(a.name==='style'&&/^text-decoration:\s*overline;?$/i.test(a.value))))el.removeAttribute(a.name);
 }
 const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){if(n.parentElement?.closest('.frac,sup,sub'))continue;const s=n.textContent;if(!/(?<![\w\d])[-−]?\d+\/\d+(?![\w\d])|[a-zA-Z0-9)]\^-?\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(s))continue;const frag=document.createElement('template');frag.innerHTML=esc(s).replace(/(?<![\w\d])([-−]?\d+)\/(\d+)(?![\w\d])/g,'<span class="frac"><span>$1</span><span>$2</span></span>').replace(/([a-zA-Z0-9)])\^(-?\d+)/g,'$1<sup>$2</sup>').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+/g,m=>'<sup>'+[...m].map(c=>'0123456789n+-'['⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻'.indexOf(c)]).join('')+'</sup>').replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g,c=>{const [a,b]=vulgar[c].split('/');return '<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'});n.replaceWith(frag.content);}
 return t.innerHTML;
}
function plain(v){const d=document.createElement('template');d.innerHTML=String(v??'');[...d.content.querySelectorAll('.frac')].reverse().forEach(x=>{if(x.children.length===2){const group=v=>/[+−\-*/]/.test(v.slice(1))?'('+v+')':v;const a=x.children[0].textContent,b=x.children[1].textContent;x.replaceWith(group(a)+'/'+group(b))}});d.content.querySelectorAll('sup').forEach(x=>x.replaceWith('^'+x.textContent));return d.content.textContent}
const normalize=x=>plain(x).trim().toLowerCase().replace(/[−–]/g,'-').replace(/\s/g,'');

function canonicalMath(v){return normalize(v).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+/g,m=>'^'+[...m].map(c=>'0123456789n+-'['⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻'.indexOf(c)]).join(''))}
function distinctQuestions(items){const seen=new Set();return items.filter(q=>{const k=canonicalMath(q.prompt)+'|'+canonicalMath(q.answer)+'|'+(q.diagram||'');if(seen.has(k))return false;seen.add(k);return true})}
// For topics with a diagram target, balance exams while keeping selected skills represented.
function balanceExam(items,pool,fraction){
 if(!fraction||!items.length)return items;
 const result=[...items],goal=Math.ceil(result.length*fraction),upper=Math.max(goal,Math.floor(result.length*.6));
 const diagramCount=()=>result.filter(q=>q.diagram).length;
 function swap(wantDiagram){
  const unused=shuffle(pool.filter(q=>Boolean(q.diagram)===wantDiagram&&!result.includes(q)));
  const replaceable=shuffle(result.filter(q=>Boolean(q.diagram)!==wantDiagram));
  if(!unused.length||!replaceable.length)return false;
  let old=null,next=null;
  // First preserve exactly the same skill, then preserve coverage by replacing a repeated skill.
  for(const q of replaceable){const x=unused.find(z=>z.skill===q.skill);if(x){old=q;next=x;break}}
  if(!old){old=replaceable.find(q=>result.filter(z=>z.skill===q.skill).length>1);if(old)next=unused[0]}
  if(!old){old=replaceable[0];next=unused.find(q=>!result.some(z=>z.skill===q.skill))||unused[0]}
  result[result.indexOf(old)]=next;return true;
 }
 while(diagramCount()<goal&&swap(true)){}
 while(diagramCount()>upper&&swap(false)){}
 return shuffle(result);
}

const currencyPattern=/^\$[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
function moneyText(v){return normalize(v).replace(/(?<=\d),(?=\d{3}(?:,|\.|$))/g,'')}
function equal(a,b){a=normalize(a);b=normalize(b);if(a===b)return true;const moneyB=moneyText(b);if(currencyPattern.test(moneyB)){const moneyA=moneyText(a);const lhs=moneyA.replace(/^\$/,'');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(lhs))return false;return Math.abs(Number(lhs)-Number(moneyB.slice(1)))<1e-10}
 const num=x=>{if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?%?$/.test(x))return NaN;let [n,d]=x.replace('%','').split('/').map(Number);return n/(d??1)/(x.endsWith('%')?100:1)};let x=num(a),y=num(b);return Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-10}

const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}, link=(text,href,cls)=>{const n=el('a',text,cls);n.href=href;return n}, button=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n};
function htmlP(value){const p=el('p');p.innerHTML=math(value);return p}
// Keep the existing Victorian garden and mistake book interoperable.
const hub=data.hub, legacyBase='8:'+hub, legacyDiag='viorosa-vic-diagnostic:'+legacyBase, legacyExam='viorosa-vic-test-complete:'+legacyBase, legacyShared='viorosa-vic-shared:'+legacyBase+':';
const raw=k=>{try{return store.getItem(k)}catch{return null}};
const rawWrite=(k,v)=>{try{store.setItem(k,v)}catch{}};
function garden(){
 const rose=data.lessonIds.flatMap((id,i)=>raw('viorosa-vic-preview:'+id)==='1'?['lesson:'+(i+1)]:[]);
 let violet=[];try{for(let i=0;i<store.length;i++){const k=store.key(i);if(k&&k.startsWith(legacyShared)&&raw(k)==='1')violet.push(k)}}catch{}
 const result=read(legacyDiag,null);if(result&&Number.isFinite(result.score)&&Number.isFinite(result.total))while(violet.length<4)violet.push('diagnostic:'+violet.length);
 if(raw(legacyExam)==='1')violet.push('exam:0','exam:1','exam:2','exam:3');
 return {rose,violet};
}
function grow(k,id){if(k==='violet'&&/^(practice|test):/.test(id))rawWrite(legacyShared+id.replace(/^(practice|test):/,''),'1');drawGarden()}
function mistake(q,response,correct,kind){
 if(kind==='Diagnostic')return;
 const key='viorosa-vic-'+(kind==='Skill Practice'?'skill':'test')+'-mistakes:'+legacyBase;
 const stored=read(key,[]),list=(Array.isArray(stored)?stored:[]).filter(x=>x.id!==q.id&&normalize(x.question)!==normalize(q.prompt));
 if(!correct)list.push({id:q.id,question:q.prompt,given:response||'Not answered',answer:q.answer,solution:q.solution,kind,diagram:q.diagram||''});
 write(key,list);
}
function drawGarden(){const s=garden();for(const [kind,id,count] of [['violet','challenge-flower',20],['rose','learning-flower',data.lessonIds.length]]){const root=$(id);if(!root)continue;const learn=kind==='rose',p=Math.min(100,Math.round(s[kind].length/count*100)),h=25+p*2.05,scale=Math.max(.12,p/100);const petals=Array.from({length:learn?6:12},(_,i)=>'<ellipse cy="-13" rx="'+(learn?17:12)+'" ry="'+(learn?21:19)+'" transform="rotate('+(i*360/(learn?6:12))+')" fill="'+(learn?'#9985c4':'#d78ca9')+'" stroke="'+(learn?'#8f76b7':'#c38a9a')+'" stroke-width=".7"/>').join('');
 root.innerHTML='<svg role="img" aria-label="'+(learn?'Learning':'Challenge')+' progress '+p+'%" viewBox="0 0 100 310"><ellipse cx="50" cy="292" rx="23" ry="3" fill="#e6dccc"/><path d="M50 290 Q'+(learn?35:65)+' '+(290-h/2)+' 50 '+(290-h)+'" stroke="#839b74" stroke-width="2" fill="none"/>'+[.25,.5,.75].map((t,i)=>p>=10+i*20?'<path d="M50 '+(290-h*t)+' q'+(i%2?30:-30)+' -32 '+(i%2?34:-34)+' -24 q'+(i%2?-5:5)+' 20 '+(i%2?-34:34)+' 24" fill="#9fb18b"/>':'').join('')+'<g transform="translate(50 '+(290-h)+') scale('+scale+')" opacity="'+(p>=25?1:0)+'">'+petals+'<circle r="5" fill="#e9cb7d"/></g></svg><strong>Grow through '+(learn?'learning':'challenges')+'</strong><p>'+p+'%</p>';
 }
 document.querySelectorAll('[data-lesson-link]').forEach(a=>a.dataset.complete=String(s.rose.includes('lesson:'+a.dataset.lessonLink)));
}
function markLesson(){document.querySelectorAll('input[data-lesson]').forEach(c=>{const n=+c.dataset.lesson,key='viorosa-vic-preview:'+data.lessonIds[n-1];c.checked=raw(key)==='1';if(connection.member)c.disabled=c.checked;c.addEventListener('change',async()=>{if(connection.member){if(!c.checked)return;c.disabled=true;if(!await connection.complete(n)){c.checked=false;c.disabled=false;return}}rawWrite(key,c.checked?'1':'0');drawGarden()})})}
function carry(url){const c=params.get('classroom');return c?url+(url.includes('?')?'&':'?')+'classroom='+encodeURIComponent(c):url}
function routeLegacy(){if(page!=='hub')return false;const m=location.hash.match(/^#vm-(?:explore-)?lesson-(\d+)$/);if(m&&slugs[+m[1]-1]){location.replace(carry(file(slugs[+m[1]-1]))+location.hash.replace('#vm-explore-lesson-','#vm-lesson-'));return true}const map={'#learn':'notes','#notes':'notes','#practice':'practice','#test':'exam','#prep':'exam','#diagnostic':'diagnostic'};if(map[location.hash]){location.replace(carry(file(map[location.hash])));return true}return false}
if(routeLegacy())return;
window.addEventListener('hashchange',routeLegacy);
if(params.has('classroom'))for(const a of document.querySelectorAll('a[href]'))if(a.getAttribute('href').startsWith(prefix))a.href=carry(a.getAttribute('href'));
if(connection.member&&Array.isArray(connection.completed)){for(const [i,id] of data.lessonIds.entries())rawWrite('viorosa-vic-preview:'+id,connection.completed.includes(i+1)?'1':'0');}drawGarden();markLesson();
function questionCard(q,i,ordered,selected,choose,unknown=false){const card=el('article',null,'question-card vm-question');card.dataset.q=q.id;card.append(el('small',q.skill));const h=el('h3');h.innerHTML=(i+1)+'. '+math(q.prompt);card.append(h);if(q.diagram){const d=el('div',null,'diagram');d.innerHTML=q.diagram;card.append(d)}
 for(const [j,v] of (unknown?[...ordered,'I don’t know yet']:ordered).entries()){
 const b=button('',()=>{card.querySelectorAll('.option').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-pressed','false')});b.classList.add('selected');b.setAttribute('aria-pressed','true');choose(v,b)},'option'+(selected===v?' selected':''));b.innerHTML=String.fromCharCode(65+j)+'. '+math(v);b.setAttribute('aria-pressed',String(selected===v));b.dataset.answer=v;card.append(b)}
 return card}
function row(q,r,typed=false){return {...q,response:r??'',given:r??'Not answered',correct:r!=null&&r!==''&&r!=='I don’t know yet'&&(typed?equal(r,q.answer):r===q.answer),ok:r!=null&&r!==''&&r!=='I don’t know yet'&&(typed?equal(r,q.answer):r===q.answer)}}
function cleanRow(r){return {...r,response:r.response??r.given??'',correct:r.correct??r.ok??false}}
function attempt(type,rows,started){return {id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),type,started,submitted:new Date().toISOString(),score:rows.filter(r=>r.correct).length,total:rows.length,results:rows}}
function legacyDiagnosticAttempt(){
 const x=read(legacyDiag,null);if(!x||!Array.isArray(x.ids)||!Array.isArray(x.answers)||x.ids.length!==x.answers.length||!x.ids.length)return null;
 const rows=x.ids.map((id,i)=>{const q=bank.find(z=>z.id===id)||diagnostic.find(z=>z.id===id);if(!q)return null;const choice=x.answers[i];return row(q,Number.isInteger(choice)&&choice>=0?q.options[choice]:null)});
 if(rows.some(r=>!r))return null;
 return {id:'legacy-vic8-'+hub,type:'diagnostic',started:'',submitted:'',score:rows.filter(r=>r.correct).length,total:rows.length,results:rows};
}
async function finish(a){
 const all=read(A,[]);
 if(a.type==='diagnostic'){
  const previous=legacyDiagnosticAttempt();if(previous&&!all.some(x=>x.type==='diagnostic'))all.push(previous);
  write(legacyDiag,{ids:a.results.map(r=>r.id),answers:a.results.map(r=>r.options.indexOf(r.response)),score:a.score,total:a.total,missed:a.results.filter(r=>!r.correct).map(r=>({id:r.id,question:r.prompt,answer:r.answer,solution:r.solution,kind:r.legacyKind||'Diagnostic',diagram:r.diagram||'',given:r.response||'Not answered'}))});
 }else rawWrite(legacyExam,'1');
 all.push(a);write(A,all);try{session.setItem(R,JSON.stringify(a))}catch{};write(R,a);await Promise.race([connection.publish(a.results),new Promise(resolve=>setTimeout(resolve,4000))]);location.href=carry(file('results')+'?type='+a.type+'&attempt='+encodeURIComponent(a.id));
}
function savedDiagnostic(){const x=read(K)[topic];return x?.rows?.length?{type:'diagnostic',started:x.started,submitted:x.date,id:x.id,results:x.rows.map(cleanRow)}:legacyDiagnosticAttempt()}

if(page==='diagnostic'){
 let draftKey=D, retry=params.get('retry')==='1',draft=null;
 if(retry)session.removeItem(draftKey);
 try{draft=JSON.parse(session.getItem(draftKey)||'null')}catch{}
 if(!retry&&!draft&&savedDiagnostic()){location.replace(carry(file('results')+'?type=diagnostic'));return}
 let at=draft?.at||0, responses=draft?.responses||{}, started=draft?.started||new Date().toISOString(),order=draft?.order||diagnostic.map(q=>shuffle(q.options));const size=3;
 function save(){try{session.setItem(draftKey,JSON.stringify({at,responses,started,order}))}catch{}}
 function render(){const end=Math.min(at+size,diagnostic.length);$('count').textContent='Questions '+(at+1)+'–'+end+' of '+diagnostic.length;$('answered').textContent=Object.keys(responses).length+' of '+diagnostic.length+' answered';$('progress').style.width=(end/diagnostic.length*100)+'%';$('tag').textContent='Section '+(Math.floor(at/size)+1)+' of '+Math.ceil(diagnostic.length/size);$('prompt').textContent='';$('kind').textContent='';$('options').replaceChildren(...diagnostic.slice(at,end).map((q,j)=>questionCard(q,at+j,order[at+j],responses[q.id],v=>{responses[q.id]=v;$('answered').textContent=Object.keys(responses).length+' of '+diagnostic.length+' answered';save()},true)));$('prev').disabled=at===0;$('next').textContent=end===diagnostic.length?'Finish diagnostic →':'Next section →';save()}
 $('prev').onclick=()=>{at=Math.max(0,at-size);render();window.scrollTo(0,0)};
 $('next').onclick=()=>{if(at+size<diagnostic.length){at+=size;render();window.scrollTo(0,0);return}if(Object.keys(responses).length<diagnostic.length&&!confirm('Finish with unanswered questions?'))return;$('next').disabled=true;const rows=diagnostic.map(q=>row(q,responses[q.id]));const a=attempt('diagnostic',rows,started),saved=read(K);saved[topic]={id:a.id,date:a.submitted,started,rows};write(K,saved);rows.forEach(r=>mistake(r,r.response,r.correct,'Diagnostic'));for(let i=0;i<4;i++)grow('violet','diagnostic:complete:'+i);session.removeItem(D);finish(a)};render();return;
}
if(page==='practice'){
 const field=$('skill'),diff=$('difficulty');for(const s of ['All',...skills])field.add(new Option(s,s));if(skills.includes(params.get('skill')))field.value=params.get('skill');let current=[];
 function render(){const pool=bank.filter(q=>(field.value==='All'||(q.skills||[q.skill]).includes(field.value))&&(diff.value==='All'||q.level===diff.value));current=shuffle(distinctQuestions(pool)).slice(0,10);$('practice-count').textContent=current.length+' questions in this set';$('questions').replaceChildren();for(const [i,q] of current.entries()){
 let response='',feedback=el('p');feedback.setAttribute('aria-live','polite');const options=q.options?.includes(q.answer)?shuffle(q.options):[];const card=questionCard(q,i,options,null,v=>{response=v;feedback.textContent='';feedback.className=''});
 let input;const numeric=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?%?$/.test(normalize(q.answer))||currencyPattern.test(moneyText(q.answer));const selfCheck=!options.length&&(!numeric||/give a rational|explain|justify|repeated addition|describe/i.test(plain(q.prompt)));if(!options.length){input=el('input');input.type='text';input.placeholder=normalize(q.answer).endsWith('%')?'Your answer (include %)':'Your answer';input.setAttribute('aria-label','Your answer');card.append(input)}
 const check=button('Check answer',()=>{const r=options.length?response:input.value.trim();if(!r){feedback.className='incorrect';feedback.textContent='Enter or choose an answer first.';return}if(selfCheck){solution.open=true;feedback.className='';feedback.textContent='Compare your response and working with the solution below.';grow('rose','bank:'+q.id);return}const marked=row(q,r,!options.length);connection.publish([marked]);feedback.textContent=marked.correct?'Correct!':'Incorrect — review the worked solution or try again.';feedback.className=marked.correct?'correct':'incorrect';mistake(q,r,marked.correct,'Skill Practice');if(marked.correct)grow('violet','practice:'+q.id);solution.open=true},'primary');card.append(check,feedback);const solution=el('details');solution.append(el('summary','Show answer and working'),htmlP(q.answer),htmlP(q.solution));card.append(solution);$('questions').append(card)}
 if(!current.length)$('questions').append(el('p','No questions match these filters. Choose another skill or difficulty.'));
 }
 field.onchange=diff.onchange=$('new-set').onclick=render;render();return
}
if(page==='exam'){
 const area=$('assessment'),setup=$('exam-setup'),picker=$('test-skills'),info=$('test-info'),diff=$('test-difficulty');
 const pool=bank.filter(q=>q.examEligible!==false&&q.options?.length>=2&&q.options.includes(q.answer)),selected=()=>[...picker.querySelectorAll('input:checked')].map(c=>c.value);
 for(const s of skills){const l=el('label'),c=el('input');c.type='checkbox';c.value=s;c.checked=true;l.append(c,document.createTextNode(s));picker.append(l)}
 function count(){$('skills-count').textContent=selected().length+' of '+skills.length+' selected'}picker.onchange=count;$('skills-all').onclick=()=>{picker.querySelectorAll('input').forEach(c=>c.checked=true);count()};$('skills-none').onclick=()=>{picker.querySelectorAll('input').forEach(c=>c.checked=false);count()};count();
 $('timed').onchange=()=>{$('minutes-label').hidden=!$('timed').checked};
 function history(){const root=$('history');root.replaceChildren();const attempts=read(A,[]).filter(a=>a.type==='exam');for(const a of [...attempts].reverse()){const p=el('p');p.append(document.createTextNode(a.score+'/'+a.total+' · '+a.submitted.slice(0,10)+' '),link('Review attempt',carry(file('results')+'?type=exam&attempt='+encodeURIComponent(a.id))));root.append(p)}const legacy=read(H,[]);for(const x of legacy.filter(x=>!x.id).slice(-5).reverse())root.append(el('p',x.score+'/'+x.total+' · '+x.date.slice(0,10)+' (earlier attempt)'));if(!root.children.length)root.append(el('p','No previous practice exams yet.'))}history();
 let current=[],order=[],responses={},at=0,started,deadline=null,tick=null,submitted=false;
 const E='vm.vic8.'+topic+'.exam.draft';
 function saveExam(){try{session.setItem(E,JSON.stringify({current:current.map(q=>q.id),order,responses,at,started,deadline}))}catch{}}

 const size=5;
 function updateTimer(){const t=$('exam-timer');if(!t||!deadline)return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));t.textContent='Time remaining: '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)submit(true)}
 function submit(auto=false){if(submitted)return;if(!auto&&Object.keys(responses).length<current.length&&!confirm('Submit with unanswered questions?'))return;submitted=true;clearInterval(tick);session.removeItem(E);const rows=current.map(q=>row(q,responses[q.id]));rows.forEach(r=>{mistake(r,r.response,r.correct,'Practice Exam');if(r.correct)grow('violet','test:'+r.id)});const a=attempt('exam',rows,started),hist=read(H,[]);hist.push({id:a.id,score:a.score,total:a.total,date:a.submitted});write(H,hist);finish(a)}
 function render(){const end=Math.min(at+size,current.length);area.replaceChildren(el('h2','Practice exam'),el('p','Questions '+(at+1)+'–'+end+' of '+current.length));if(deadline){const t=el('p');t.id='exam-timer';t.setAttribute('role','timer');area.append(t)}const answered=el('p',Object.keys(responses).length+' of '+current.length+' answered');area.append(answered);current.slice(at,end).forEach((q,j)=>area.append(questionCard(q,at+j,order[at+j],responses[q.id],v=>{responses[q.id]=v;answered.textContent=Object.keys(responses).length+' of '+current.length+' answered';saveExam()})));const nav=el('div',null,'exam-nav'),prev=button('← Previous',()=>{at=Math.max(0,at-size);render();area.scrollIntoView()});prev.disabled=!at;nav.append(prev,button(end===current.length?'Submit assessment':'Next section →',()=>{if(end===current.length)submit();else{at+=size;render();area.scrollIntoView()}},'primary'));area.append(nav,button('Cancel exam',()=>{if(confirm('Discard this unfinished practice exam?')){clearInterval(tick);session.removeItem(E);area.replaceChildren();setup.hidden=false;submitted=true}}));saveExam();updateTimer()}
 $('custom-test').onclick=()=>{const s=selected();if(!s.length){info.textContent='Choose at least one skill.';return}const a=distinctQuestions(pool.filter(q=>(q.skills||[q.skill]).some(k=>s.includes(k))&&(diff.value==='All'||q.level===diff.value)));if(!a.length){info.textContent='No multiple-choice questions match these selections.';return}const n=+$('test-length').value;let minutes=+$('minutes').value;if($('timed').checked&&(!Number.isInteger(minutes)||minutes<1||minutes>180)){info.textContent='Enter a time limit from 1 to 180 minutes.';return}
 // Prioritise coverage while preserving existing question IDs and avoiding duplicate questions.
 let seed=[];for(const k of shuffle(s)){const q=shuffle(a.filter(x=>x.skill===k&&!seed.includes(x)))[0];if(q)seed.push(q)}current=balanceExam([...seed,...shuffle(a.filter(q=>!seed.includes(q)))].slice(0,n),a,data.minExamDiagramFraction);order=current.map(q=>shuffle(q.options));at=0;responses={};submitted=false;started=new Date().toISOString();deadline=$('timed').checked?Date.now()+minutes*60000:null;setup.hidden=true;render();if(deadline)tick=setInterval(updateTimer,1000);area.scrollIntoView()};
 try{const draft=JSON.parse(session.getItem(E)||'null');if(draft?.current?.length){const restored=draft.current.map(id=>pool.find(q=>q.id===id));if(restored.every(Boolean)){current=restored;order=draft.order;responses=draft.responses;at=draft.at;started=draft.started;deadline=draft.deadline;setup.hidden=true;render();if(deadline&&!submitted)tick=setInterval(updateTimer,1000)}}}catch{}
 return;
}
if(page==='results'){
 const root=$('content'),type=params.get('type'),id=params.get('attempt');let a=id?read(A,[]).find(x=>x.id===id):null;
 if(!a&&!id&&type==='diagnostic')a=savedDiagnostic();
 if(!a&&!id){const last=read(R,null);if(last&&(!type||last.type===type))a=last}
 if(!a?.results?.length){root.append(el('p','No assessment results yet. Complete an assessment to see your personalised revision plan.'),link('Return to topic',carry(file('hub'))));return}
 const rows=a.results.map(cleanRow),total=rows.length,score=rows.filter(r=>r.correct).length,pct=Math.round(100*score/total);
 $('subtitle').textContent='Victoria · Year 8 · '+title+' · '+(a.type==='diagnostic'?'Diagnostic':'Practice exam');
 const ring=el('div',null,'ring');ring.style.setProperty('--score',pct+'%');const inner=el('div');inner.append(el('strong',pct+'%'),el('span',score+' out of '+total));ring.append(inner);root.append(ring);const encouragement=el('p','Every mistake is an opportunity to grow.');encouragement.style.textAlign='center';root.append(encouragement);
 const stats=el('div',null,'stats'),duration=(Date.parse(a.submitted)-Date.parse(a.started))/60000;for(const [label,value] of [['Correct',score],['Incorrect / unanswered',total-score],['Elapsed time',Number.isFinite(duration)&&duration>=0?(duration<1?'< 1 min':Math.round(duration)+' min'):'Not recorded']]){const n=el('div',null,'stat');n.append(el('strong',value),el('span',label));stats.append(n)}root.append(stats);
 function flowerHeading(text, rose){const h=el('h2'),svg=document.querySelector('header svg');if(svg){const icon=svg.cloneNode(true);if(rose)icon.querySelectorAll('path[fill="#a58bc4"],path[fill="#b8a1d1"]').forEach(p=>p.setAttribute('fill','#d9a0ae'));h.append(icon)}h.append(document.createTextNode(' '+text));return h}
 const groups=new Map(),aliases={'Integer operations':'Order of operations','Recurring decimals':'Recurring decimals and checking'};for(const r of rows){const name=data.legacyDiagnostic?.find(q=>q.id===r.id&&canonicalMath(q.prompt)===canonicalMath(r.prompt))?.skill||bank.find(q=>q.id===r.id)?.skill||diagnostic.find(q=>q.id===r.id)?.skill||aliases[r.skill]||r.skill||'Other skills';const g=groups.get(name)||{right:0,total:0};g.total++;g.right+=Number(r.correct);groups.set(name,g)}
 const good=el('section',null,'panel');good.append(flowerHeading('What’s going well',false));let n=0;for(const [name,g] of groups)if(g.right===g.total){n++;good.append(el('p','✓ '+name+' · '+g.right+'/'+g.total+(g.total===1?' (one question sampled)':'')))}if(!n)good.append(el('p','Keep practising — your next attempt is a chance to build confidence.'));root.append(good,flowerHeading('Your personalised revision plan',true),el('p','Start with the skills where you missed most proportionally. A single question is only limited evidence.','muted'));
 let weak=0;for(const [name,g] of [...groups].sort((a,b)=>a[1].right/a[1].total-b[1].right/b[1].total)){if(g.right===g.total)continue;weak++;const card=el('section',null,'skill'),line=el('div',null,'line'),p=Math.round(g.right/g.total*100);line.append(el('strong',name),el('strong',p+'%'));const bar=el('div',null,'bar'),fill=el('span');fill.style.width=p+'%';bar.append(fill);card.append(line,el('p',g.right+' of '+g.total+' questions correct'+(g.total===1?' · limited evidence':'')),bar);const buttons=el('div',null,'revision-actions'),i=skills.indexOf(name);buttons.append(link('Revise this skill',carry(file(i<0?'notes':slugs[0]))+(i<0?'':'#'+data.skillAnchors[i])),link('Practise this skill',carry(file('practice')+(i<0?'':'?skill='+encodeURIComponent(name))),'practice'));card.append(buttons);root.append(card)}
 if(!weak)root.append(el('p','All sampled questions correct! Try a fresh assessment to consolidate your understanding.'));
 const review=el('section',null,'review');review.append(el('h2','Review your answers'));for(const [i,r] of rows.entries()){const d=el('details'),s=el('summary',(i+1)+'. '+(r.correct?'✓ Correct':'Incorrect')+' · '+r.skill,r.correct?'correct':'incorrect');d.append(s,htmlP(r.prompt));if(r.diagram){const g=el('div',null,'diagram');g.innerHTML=r.diagram;d.append(g)}d.append(htmlP('Your answer: '+(r.response||'Unanswered')),htmlP('Correct answer: '+r.answer),htmlP(r.solution||''));review.append(d)}root.append(review);
 const actions=el('div',null,'actions result-actions');actions.append(link(a.type==='diagnostic'?'Retake diagnostic':'Try another practice exam',carry(file(a.type==='diagnostic'?'diagnostic':'exam')+(a.type==='diagnostic'?'?retry=1':'')),'retry'),link('Course notes',carry(file('notes'))),link('Skill practice',carry(file('practice'))),button('Print / Save results as PDF',()=>window.print()));root.append(actions);const past=read(A,[]).filter(x=>x.type===a.type&&x.id!==a.id);if(past.length){const d=el('details');d.append(el('summary','Previous attempts'));for(const x of [...past].reverse()){const p=el('p');p.append(document.createTextNode(x.score+'/'+x.total+' · '+(x.submitted?x.submitted.slice(0,10):'Earlier attempt')+' '),link('Review attempt',carry(file('results')+'?type='+x.type+'&attempt='+encodeURIComponent(x.id))));d.append(p)}root.append(d)}
}
})();
