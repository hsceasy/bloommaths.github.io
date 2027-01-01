(async () => {
'use strict';
const data=window.vmCa8Topic, {province,provinceName,topic,title,skills,slugs,bank,diagnostic}=data, page=document.body.dataset.page, prefix=province+'_grade8_'+topic+'_';
const file=p=>prefix+p+'.html', $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
if(province!=='ontario')return;
const {connectOntario}=await import('./on8-bloom-classroom.js?v=bloom20261219');
const connection=await connectOntario(data,params),store=connection.storage,session=connection.session;
if(connection.member&&!params.has('classroom'))params.set('classroom',connection.member.id);
const read=(k,f={})=>{try{return JSON.parse(store.getItem(k)||'null')??f}catch{return f}};
const write=(k,v)=>{try{store.setItem(k,JSON.stringify(v))}catch(e){console.warn('Local progress could not be saved',e)}};
const baseKey='viorosa:canada:'+province+':grade8:', stateKey=data.stateKey, growthKey=baseKey+'growth:v1', diagnosticKey=baseKey+'diagnostic:v1', mistakeKey=baseKey+'mistakes:v1', own='vm.ca8.'+province+'.'+topic, K=own+'.diagnostics', H='/'+file('hub')+':test-history', R=own+'.result', D=own+'.diagnostic.draft', A=own+'.attempts';
const vulgar={ '½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅚':'5/6','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8' };
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Render trusted supplied math markup, plus ordinary fractions in text. Do not interpret typed responses as markup.
function legacyMath(v){return String(v??'').replace(/\\frac\{([+-]?\d+)\}\{(\d+)\}/g,'$1/$2').replace(/\\[()]/g,'').replace(/\\times/g,' × ')}
function math(value){
 const t=document.createElement('template');t.innerHTML=legacyMath(value);
 for(const el of [...t.content.querySelectorAll('*')]){
  if(!['SPAN','SUP','SUB','BR','B','STRONG','EM','I','P'].includes(el.tagName)){el.replaceWith(document.createTextNode(el.textContent));continue}
  for(const a of [...el.attributes])if(!((a.name==='class'&&a.value==='frac')||(a.name==='style'&&/^text-decoration:\s*overline;?$/i.test(a.value))))el.removeAttribute(a.name);
 }
 const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){if(n.parentElement?.closest('.frac,sup,sub'))continue;const s=n.textContent;if(!/\([a-zA-Z0-9 +−-]+\)\/\d+|[a-zA-Z]\/\d+|(?<![\w\d])[-−]?\d+\/\d+(?![\w\d])|[a-zA-Z0-9)]\^-?\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(s))continue;const frag=document.createElement('template');frag.innerHTML=esc(s).replace(/\(([a-zA-Z0-9 +−-]+)\)\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>').replace(/(?<![\w\d])([a-zA-Z])\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>').replace(/(?<![\w\d])([-−]?\d+)\/(\d+)(?![\w\d])/g,'<span class="frac"><span>$1</span><span>$2</span></span>').replace(/([a-zA-Z0-9)])\^(-?\d+)/g,'$1<sup>$2</sup>').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+/g,m=>'<sup>'+[...m].map(c=>'0123456789n+-'['⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻'.indexOf(c)]).join('')+'</sup>').replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g,c=>{const [a,b]=vulgar[c].split('/');return '<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'});n.replaceWith(frag.content);}
 return t.innerHTML;
}
function plain(v){const d=document.createElement('template');d.innerHTML=legacyMath(v);[...d.content.querySelectorAll('.frac')].reverse().forEach(x=>{if(x.children.length===2){const group=v=>/[+−\-*/]/.test(v.slice(1))?'('+v+')':v;const a=x.children[0].textContent,b=x.children[1].textContent;x.replaceWith(group(a)+'/'+group(b))}});d.content.querySelectorAll('sup').forEach(x=>x.replaceWith('^'+x.textContent));return d.content.textContent}
const normalize=x=>plain(x).trim().toLowerCase().replace(/[−–]/g,'-').replace(/\s/g,'');

function canonicalMath(v){return normalize(plain(v).replace(/(\d+)\s+(\d+\/\d+)/g,'$1~$2')).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+/g,m=>'^'+[...m].map(c=>'0123456789n+-'['⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻'.indexOf(c)]).join(''))}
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
function equal(a,b){a=normalize(a).replace(/(?<=\d),(?=\d{3}(?:,|\.|$))/g,'');b=normalize(b).replace(/(?<=\d),(?=\d{3}(?:,|\.|$))/g,'');if(a===b)return true;const moneyB=moneyText(b);if(currencyPattern.test(moneyB)){const moneyA=moneyText(a);const lhs=moneyA.replace(/^\$/,'');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(lhs))return false;return Math.abs(Number(lhs)-Number(moneyB.slice(1)))<1e-10}
 const num=x=>{if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?%?$/.test(x))return NaN;let [n,d]=x.replace('%','').split('/').map(Number);return n/(d??1)/(x.endsWith('%')?100:1)};let x=num(a),y=num(b);return Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-10}

// Ontario FDP answer forms are marked as forms, not just equivalent values.
// Exact structural comparison of linear algebraic expressions, without evaluating user code.
function algebraTerms(v,expanded=false){
 v=plain(v).toLowerCase().replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/\s+/g,'').replace(/cm(?:²|\^2)$/,'');
 if(v.length>160)return null;
 const strip=()=>{while(v.startsWith('(')&&v.endsWith(')')){let d=0,full=true;for(let i=0;i<v.length;i++){if(v[i]==='(')d++;if(v[i]===')')d--;if(d===0&&i<v.length-1){full=false;break}}if(!full)break;v=v.slice(1,-1)}};strip();
 if(expanded){
  const terms=v.match(/[+-]?[^+-]+/g);if(!terms||terms.join('')!==v)return null;const out={};
  for(const t of terms){let m=t.match(/^([+-]?)(?:(\d+(?:\.\d+)?|\.\d+)\*?)?([a-z])$/),key,val;
   if(m){key=m[3];val=(m[1]==='-'?-1:1)*Number(m[2]||1)}
   else if((m=t.match(/^([+-]?)([a-z])\*(\d+(?:\.\d+)?)$/))){key=m[2];val=(m[1]==='-'?-1:1)*Number(m[3])}
   else if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t)){key='';val=Number(t)}
   else return null;
   if(Object.prototype.hasOwnProperty.call(out,key)||(!val&&(key!==''||terms.length>1)))return null;out[key]=val;
  }return out;
 }
 const tokens=v.match(/\d+(?:\.\d+)?|\.\d+|[a-z]|[-+*/()]/g);if(!tokens||tokens.join('')!==v)return null;let k=0;
 const scalar=n=>({'':n}),plus=(a,b,m=1)=>{let o={...a};for(const [x,y] of Object.entries(b))o[x]=(o[x]||0)+m*y;return o},scale=(a,m)=>Object.fromEntries(Object.entries(a).map(([x,y])=>[x,y*m])),constant=a=>Object.entries(a).every(([x,y])=>!x||Math.abs(y)<1e-12);
 const mul=(a,b)=>{if(constant(a))return scale(b,a['']||0);if(constant(b))return scale(a,b['']||0);throw 0};
 function atom(){const t=tokens[k++];if(t==='+')return atom();if(t==='-')return scale(atom(),-1);if(t==='('){let a=add();if(tokens[k++]!==')')throw 0;return a}if(/^[a-z]$/.test(t||''))return {[t]:1};if(/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(t||''))return scalar(Number(t));throw 0}
 function product(){let a=atom();while(k<tokens.length){const t=tokens[k];if(t==='*'){k++;a=mul(a,atom())}else if(t==='/'){k++;const b=atom();if(!constant(b)||!(b['']))throw 0;a=scale(a,1/b[''])}else if(t==='('||/^[a-z]$/.test(t)){a=mul(a,atom())}else break}return a}
 function add(){let a=product();while(tokens[k]==='+'||tokens[k]==='-'){const t=tokens[k++];a=plus(a,product(),t==='+'?1:-1)}return a}
 try{const a=add();return k===tokens.length&&Object.values(a).every(Number.isFinite)?a:null}catch{return null}
}
function sameAlgebra(a,b,expanded){const x=algebraTerms(a,expanded),y=algebraTerms(b,false);return !!x&&!!y&&[...new Set([...Object.keys(x),...Object.keys(y)])].every(k=>Math.abs((x[k]||0)-(y[k]||0))<1e-10)}
function formMatch(response,expected,form){
 const clean=v=>plain(v).trim().toLowerCase().replace(/[−–]/g,'-').replace(/\s*\/\s*/g,'/').replace(/\s*%/g,'%').replace(/\s+/g,' ');
 const a=clean(response),b=clean(expected);
 if(form==='algebraExpression'||form==='algebraExpanded')return sameAlgebra(response,expected,form==='algebraExpanded');
 if(form==='exactPi'){
  // An exact circle answer contains pi, not a decimal approximation. Compare expressions
  // symbolically as linear polynomials in pi, and reject a supplied wrong unit.
  const parse=v=>{let t=plain(v).toLowerCase().replace(/pi/g,'π').replace(/\s+|\u00a0/g,'').replace(/[−–]/g,'-').replace(/[×·]/g,'*');const m=t.match(/(mm|cm|km|m)(?:\^?[23]|[²³])?$/);let unit='';if(m){unit=m[0].replace(/\^?2$/,'²').replace(/\^?3$/,'³');t=t.slice(0,-m[0].length)}if(!t.includes('π')||!/^[\d.π+*/()\-]+$/.test(t))return null;return {expr:t.replace(/π/g,'p'),unit}};
  const x=parse(response),y=parse(expected);return !!x&&!!y&&(!x.unit||x.unit===y.unit)&&sameAlgebra(x.expr,y.expr,false);
 }
 if(form==='moneyValue'){
  // Accept a numeric amount, optional currency symbol, and optional matching currency code.
  const parse=v=>{const m=v.match(/^([+-]?)\s*(\$|€|£)?\s*([+-]?)\s*((?:\d{1,3}(?:[ ,]\d{3})+|\d+)(?:\.\d+)?|\.\d+)\s*(cad|usd|eur|gbp)?$/);if(!m||m[1]&&m[3])return null;const sym=({ '€':'eur','£':'gbp' })[m[2]]||'';if(sym&&m[5]&&sym!==m[5])return null;if(m[2]==='$'&&['eur','gbp'].includes(m[5]))return null;return {value:((m[1]==='-'||m[3]==='-')?-1:1)*Number(m[4].replace(/[ ,]/g,'')),code:m[5]||sym||'',dollar:m[2]==='$'}};
  const x=parse(a),y=parse(b);if(!x||!y)return false;const target=y.code||'cad';return (!x.code||x.code===target)&&(!x.dollar||['cad','usd'].includes(target))&&Math.abs(x.value-y.value)<1e-9;
 }
 if(form==='degreeValue'){const parse=v=>v.trim().replace(/\s*(?:°|deg(?:ree)?s?)$/i,'');const x=parse(a),y=parse(b);return /^[+-]?\d+(?:\.\d+)?$/.test(x)&&equal(x,y)}
 if(form==='measurementValue'){
  const parse=v=>{const m=v.match(/^([+-]?(?:\d{1,3}(?:[,\s]\d{3})+|\d+)(?:\.\d+)?|[+-]?\.\d+)\s*(.*)$/);return m?[m[1].replace(/[,\s]/g,''),m[2].replace(/\s+/g,'').replace(/\^?2$/,'²').replace(/\^?3$/,'³')]:null};
  const x=parse(a),y=parse(b);return !!x&&!!y&&equal(x[0],y[0])&&(!x[1]||x[1]===y[1]);
 }
 if(form==='coordinatePair'){
  const parse=v=>{v=v.trim();if(v.startsWith('(')&&v.endsWith(')'))v=v.slice(1,-1).trim();else if(v.startsWith('(')||v.endsWith(')'))return null;const x=v.split(/\s*,\s*/);return x.length===2&&x.every(z=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?$/.test(z))?x:null};
  const x=parse(a),y=parse(b);return !!x&&!!y&&x.every((v,i)=>equal(v,y[i]));
 }
 if(form==='quadrant'){
  const standard=v=>{const t=v.replace(/^quadrant\s*/,'').replace(/\s+/g,'').replace(/–/g,'-');return ({'1':'i','2':'ii','3':'iii','4':'iv','xaxis':'x-axis','yaxis':'y-axis','theorigin':'origin'})[t]||t};
  return standard(a)===standard(b);
 }
 if(form==='equationValue'){
  const target=b.match(/^([a-z])\s*=\s*(.+)$/),got=a.match(/^(?:([a-z])\s*=\s*)?([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?)$/);
  return !!target&&!!got&&(!got[1]||got[1]===target[1])&&equal(got[2],target[2]);
 }
 if(form==='inequality'){
  const parse=v=>{const t=String(v).trim().toLowerCase().replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&le;/gi,'≤').replace(/&ge;/gi,'≥').replace(/[−–]/g,'-').replace(/<=/g,'≤').replace(/>=/g,'≥').replace(/\s+/g,'');const n='([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:/\\d+)?)';let m=t.match(new RegExp('^([a-z])([<>≤≥])'+n+'$'));if(m)return [m[1],m[2],m[3]];m=t.match(new RegExp('^'+n+'([<>≤≥])([a-z])$'));return m?[m[3],({'<':'>','>':'<','≤':'≥','≥':'≤'})[m[2]],m[1]]:null};
  const x=parse(response),y=parse(expected);return !!x&&!!y&&x[0]===y[0]&&x[1]===y[1]&&equal(x[2],y[2]);
 }
 if(form==='linearRule'){const parts=b.split('=');if(parts.length!==2)return false;const r=a.split('=');if(r.length>2||r.length===2&&r[0].trim()!==parts[0].trim())return false;return sameAlgebra(r[r.length-1],parts[1],false)}
 if(form==='sequence'){const parse=v=>v.split(/\s*[,;]\s*/);const x=parse(a),y=parse(b);return x.length===y.length&&x.every((v,i)=>/^[-+]?\d+(?:\.\d+)?$/.test(v)&&equal(v,y[i]))}
 if(form==='ratio'){
  const parse=v=>/^\d+(?:\.\d+)?(?:\s*:\s*\d+(?:\.\d+)?)+$/.test(v)?v.split(':').map(Number):null;const x=parse(a),y=parse(b);return !!x&&!!y&&x.length===y.length&&x.every((n,i)=>n===y[i]);
 }
 if(form==='sharePair'){
  const parse=v=>v.replace(/\s*(?:tickets|stickers)\s*$/,'').replace(/\$/g,'').split(/\s*(?:\band\b|,|;)\s*/);const x=parse(a),y=parse(b);return x.length===2&&y.length===2&&x.every((n,i)=>/^\d+(?:\.\d+)?$/.test(n)&&equal(n,y[i]));
 }
 if(form==='unitValue'){
  const parse=v=>v.match(/^\$?([+-]?\d+(?:\.\d+)?)\s*(.*)$/);const x=parse(a),y=parse(b);const unit=t=>t.replace(/^(mm|cm|km|m)\s*\^?2$/,'$1²');return !!x&&!!y&&equal(x[1],y[1])&&(!x[2]||unit(x[2])===unit(y[2]));
 }
 if(form==='bestBuyPair'){
  const parse=v=>v.match(/^(?:pack\s+)?([ab])\s*[,; ]\s*(?:\$)?([\d.]+)(?:\s*per notebook)?$/);const x=parse(a),y=parse(b);return !!x&&!!y&&x[1]===y[1]&&equal(x[2],y[2]);
 }
 if(form==='choiceText')return a===b||('pack '+a===b);
 if(form==='pair'){
  const split=v=>v.split(/\s*(?:;|,|\band\b)\s*/);const aa=split(a),bb=split(b);
  return aa.length===bb.length&&bb.every((x,i)=>formMatch(aa[i],x,x.endsWith('%')?'percent':x.includes('/')?'simplestFraction':'decimal'));
 }
 if(form==='yesNo')return a===b;
 if(form==='students')return equal(a.replace(/\s*students?$/,''),b.replace(/\s*students?$/,''));
 if(form==='percent')return /^[-+]?\d+(?:\.\d+)?%$/.test(a)&&equal(a,b);
 if(form==='decimal')return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(a)&&equal(a,b);
 if(form==='mixed'){
  const match=v=>v.match(/^(-?)(\d+) (\d+)\/(\d+)$/);const x=match(a),y=match(b);if(!x||!y)return false;
  const value=m=>{const d=BigInt(m[4]),n=BigInt(m[3]);if(d===0n||n>=d)return null;return [(m[1]?-1n:1n)*(BigInt(m[2])*d+n),d]};const u=value(x),v=value(y);return !!u&&!!v&&u[0]*v[1]===v[0]*u[1];
 }
 if(form==='fraction'||form==='simplestFraction'){
  const m=a.match(/^([+-]?\d+)\/(\d+)$/);if(!m||Number(m[2])===0)return false;
  if(form==='simplestFraction'){let n=BigInt(m[1]);if(n<0n)n=-n;let d=BigInt(m[2]);while(d){[n,d]=[d,n%d]}if(n!==1n)return false}
  return equal(a,b);
 }
 return equal(a,b);
}
function answerEqual(q,r){return q.answerForm?formMatch(r,q.answer,q.answerForm):equal(r,q.answer)}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}, link=(text,href,cls)=>{const n=el('a',text,cls);n.href=href;return n}, button=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n};
function htmlP(value){const p=el('p');p.innerHTML=math(value);return p}
// Preserve the existing province-specific garden, diagnostics, and mistake book.
const state=()=>read(stateKey,{}), growSaved=()=>read(growthKey,{});
function setState(s){write(stateKey,s);const g=growSaved();g.topics=g.topics||{};const old=g.topics[topic]||{}, lessons=(s.lessons||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<data.lessonIds.length), passed=(s.skills||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<skills.length);
g.topics[topic]={0:Math.max(Number(old[0])||0,50*(Number(!!s.diag)+Number(!!s.test))),1:Math.max(Number(old[1])||0,Math.min(100,Math.round(50*new Set(lessons).size/data.lessonIds.length+50*new Set(passed).size/skills.length)))};
write(growthKey,g);drawGarden()}
function garden(){const s=state(),g=growSaved().topics?.[topic]||{};return {lessons:s.lessons||[],challenge:Math.max(Number(g[0])||0,50*(Number(!!s.diag)+Number(!!s.test))),learning:Math.max(Number(g[1])||0,Math.round(50*new Set(s.lessons||[]).size/data.lessonIds.length+50*new Set(s.skills||[]).size/skills.length))}}
function grow(k,id){if(!id.startsWith('practice:'))return;const q=bank.find(x=>x.id===id.slice(9));if(!q)return;const s=state(),i=skills.indexOf(q.skill);const done=s.practiceCorrect||{};done[i]=[...new Set([...(done[i]||[]),q.id])];s.practiceCorrect=done;if(done[i].length>=5)s.skills=[...new Set([...(s.skills||[]),i])];setState(s)}
function mistake(q,response,correct,kind){const source=kind==='Practice Exam'?'Practice Test':kind==='Skill Practice'?'Skills Practice':kind,visual=q.diagram||'',prompt=plain(q.prompt);const optionKey=opts=>JSON.stringify((opts||[]).map(v=>plain(v)).sort()), answer=plain(q.answer);const stored=read(mistakeKey,[]),list=(Array.isArray(stored)?stored:[]).filter(x=>x.topic!==topic||x.source!==source||!(x.questionId===q.id||(x.prompt===prompt&&(x.visual||'')===visual&&x.answer===answer&&optionKey(x.options)===optionKey(q.options))));
if(!correct)list.unshift({source,topic,questionId:q.id,prompt,answer,solution:plain(q.solution||''),selected:response?plain(response):'Not answered',options:q.options?.map(plain),visual});write(mistakeKey,list.slice(0,200))}
function drawGarden(){const s=garden();for(const [learn,id,p0] of [[false,'challenge-flower',s.challenge],[true,'learning-flower',s.learning]]){const root=$(id);if(!root)continue;const p=Math.max(0,Math.min(100,p0)),h=25+p*2.05,scale=Math.max(.12,p/100);const petals=Array.from({length:learn?6:12},(_,i)=>'<ellipse cy="-13" rx="'+(learn?17:12)+'" ry="'+(learn?21:19)+'" transform="rotate('+(i*360/(learn?6:12))+')" fill="'+(learn?'#9985c4':'#d78ca9')+'" stroke="'+(learn?'#8f76b7':'#c38a9a')+'" stroke-width=".7"/>').join('');
root.innerHTML='<svg role="img" aria-label="'+(learn?'Learning':'Challenge')+' progress '+p+'%" viewBox="0 0 100 310"><ellipse cx="50" cy="292" rx="23" ry="3" fill="#e6dccc"/><path d="M50 290 Q'+(learn?35:65)+' '+(290-h/2)+' 50 '+(290-h)+'" stroke="#839b74" stroke-width="2" fill="none"/>'+[.25,.5,.75].map((t,i)=>p>=10+i*20?'<path d="M50 '+(290-h*t)+' q'+(i%2?30:-30)+' -32 '+(i%2?34:-34)+' -24 q'+(i%2?-5:5)+' 20 '+(i%2?-34:34)+' 24" fill="#9fb18b"/>':'').join('')+'<g transform="translate(50 '+(290-h)+') scale('+scale+')" opacity="'+(p>=25?1:0)+'">'+petals+'<circle r="5" fill="#e9cb7d"/></g></svg><strong>Grow through '+(learn?'learning':'challenges')+'</strong><p>'+p+'%</p>'}
document.querySelectorAll('[data-lesson-link]').forEach(a=>a.dataset.complete=String(s.lessons.includes(+a.dataset.lessonLink-1)))}
function markLesson(){document.querySelectorAll('input[data-lesson]').forEach(c=>{const i=+c.dataset.lesson-1;c.checked=(state().lessons||[]).includes(i);if(connection.member)c.disabled=c.checked;c.addEventListener('change',async()=>{if(connection.member){if(!c.checked)return;c.disabled=true;if(!await connection.complete(i+1)){c.checked=false;c.disabled=false;return}}const s=state();s.lessons=(s.lessons||[]).filter(x=>x!==i);if(c.checked)s.lessons.push(i);setState(s)})})}
window.vmCaMarkClassroomLesson=(i,checked)=>{const s=state();s.lessons=(s.lessons||[]).filter(x=>x!==i);if(checked)s.lessons.push(i);setState(s)};
function carry(url){const c=params.get('classroom');if(!c)return url;const i=url.indexOf('#'),hash=i<0?'':url.slice(i),base=i<0?url:url.slice(0,i),j=base.indexOf('?'),path=j<0?base:base.slice(0,j),query=new URLSearchParams(j<0?'':base.slice(j+1));query.set('classroom',c);return path+'?'+query.toString()+hash}
function routeLegacy(){if(page!=='hub')return false;const m=location.hash.match(/^#vm-(?:explore-)?lesson-(\d+)$/);if(m&&slugs[+m[1]-1]){location.replace(carry(file(slugs[+m[1]-1]))+location.hash.replace('#vm-explore-lesson-','#vm-lesson-'));return true}if(m&&data.legacyLessonRoutes?.[m[1]]){location.replace(carry(file(data.legacyLessonRoutes[m[1]]))+'#vm-explore-lesson-'+m[1]);return true}const map={'#learn':'notes','#notes':'notes','#practice':'practice','#test':'exam','#prep':'exam','#diagnostic':'diagnostic'};if(map[location.hash]){location.replace(carry(file(map[location.hash])));return true}return false}
if(routeLegacy())return;
window.addEventListener('hashchange',routeLegacy);
const openExtension=()=>{const match=location.hash.match(/^#vm-explore-lesson-(\d+)$/);if(match){const target=document.getElementById('vm-explore-lesson-'+match[1]);if(target?.tagName==='DETAILS')target.open=true}};openExtension();window.addEventListener('hashchange',openExtension);
if(params.has('classroom'))for(const a of document.querySelectorAll('a[href]'))if(a.getAttribute('href').startsWith('ontario_grade8_'))a.href=carry(a.getAttribute('href'));
if(connection.member&&Array.isArray(connection.completed)){const st=state();st.lessons=connection.completed.map(n=>n-1);setState(st);}drawGarden();markLesson();
// Scope each displayed plot's clipPath independently, including old saved attempts.
let plotSequence=0;
function scopedDiagram(markup){return String(markup).replace(/<svg\b[\s\S]*?<\/svg>/gi,svg=>{if(!svg.includes('id="plot"'))return svg;const id='vm-dynamic-plot-'+(++plotSequence);return svg.replaceAll('id="plot"','id="'+id+'"').replaceAll('url(#plot)','url(#'+id+')')})}
const mistakesRoot=$('ca-topic-mistakes');if(mistakesRoot){const stored=read(mistakeKey,[]), rows=(Array.isArray(stored)?stored:[]).filter(x=>x.topic===topic);const legacy=read('ca:grade8:'+province+':mistakes',[]);if(Array.isArray(legacy))for(const item of legacy){if(item.topic!==topic||!Array.isArray(item.q))continue;const [prompt,answer,solution]=item.q;if(!rows.some(x=>x.prompt===plain(prompt)))rows.push({topic,source:'Earlier practice',prompt:plain(prompt),answer:plain(answer),solution:plain(solution),selected:item.answer==='__not_learned__'?'I don’t know yet':plain(item.answer||'Not answered')})}if(!rows.length)mistakesRoot.append(el('p','No recorded mistakes yet.'));for(const type of ['Diagnostic','Skills Practice','Practice Test','Earlier practice']){const group=rows.filter(x=>x.source===type);if(!group.length)continue;const box=el('details');box.append(el('summary',type+' ('+group.length+')'));for(const r of group){const item=el('details');item.append(Object.assign(el('summary'),{innerHTML:math(esc(r.prompt))}),Object.assign(htmlP('Your answer: '+esc(r.selected)),{className:'incorrect'}),htmlP('Correct answer: '+esc(r.answer)),htmlP(esc(r.solution||'')));if(r.visual){const v=el('div',null,'diagram');v.innerHTML=scopedDiagram(r.visual);item.append(v)}box.append(item)}mistakesRoot.append(box)}}
function questionCard(q,i,ordered,selected,choose,unknown=false){const card=el('article',null,'question-card vm-question');card.dataset.q=q.id;card.append(el('small',q.skill));const h=el('h3');h.innerHTML=(i+1)+'. '+math(q.prompt);card.append(h);if(q.diagram){const d=el('div',null,'diagram');d.innerHTML=scopedDiagram(q.diagram);card.append(d)}
 for(const [j,v] of (unknown?[...ordered,'I don’t know yet']:ordered).entries()){
 const b=button('',()=>{card.querySelectorAll('.option').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-pressed','false')});b.classList.add('selected');b.setAttribute('aria-pressed','true');choose(v,b)},'option'+(selected===v?' selected':''));b.innerHTML=String.fromCharCode(65+j)+'. '+math(v);b.setAttribute('aria-pressed',String(selected===v));b.dataset.answer=v;card.append(b)}
 return card}
function row(q,r,typed=false){return {...q,response:r??'',given:r??'Not answered',correct:r!=null&&r!==''&&r!=='I don’t know yet'&&(typed?answerEqual(q,r):r===q.answer),ok:r!=null&&r!==''&&r!=='I don’t know yet'&&(typed?answerEqual(q,r):r===q.answer)}}
function cleanRow(r){return {...r,response:r.response??r.given??'',correct:r.correct??r.ok??false}}
function attempt(type,rows,started){return {id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),type,started,submitted:new Date().toISOString(),score:rows.filter(r=>r.correct).length,total:rows.length,results:rows}}
function savedDiagnostic(){const x=read(K)[topic];return x?.rows?.length?{type:'diagnostic',started:x.started,submitted:x.date,id:x.id,results:x.rows.map(cleanRow)}:null}
async function finish(a){const all=read(A,[]),st=state();if(a.type==='diagnostic'){const scores=read(diagnosticKey);scores[topic]={score:a.score,total:a.total};write(diagnosticKey,scores);st.diag=true}else st.test=true;setState(st);all.push(a);write(A,all);try{session.setItem(R,JSON.stringify(a))}catch{};write(R,a);
const go=()=>{location.href=carry(file('results')+'?type='+a.type+'&attempt='+encodeURIComponent(a.id))};
try{await Promise.race([Promise.allSettled([connection.publish(a.results),connection.record(a.type,a.score,a.total)]),new Promise(resolve=>setTimeout(resolve,4000))])}catch{}
go()}
if(page==='diagnostic'){
 const draftKey=D,retry=params.get('retry')==='1';let draft=null;
 if(retry){try{session.removeItem(draftKey)}catch{};params.delete('retry');try{const u=new URL(location.href);u.searchParams.delete('retry');history.replaceState(null,'',u.href)}catch{}}
 try{draft=JSON.parse(session.getItem(draftKey)||'null')}catch{}
 if(!retry&&!draft&&savedDiagnostic()){location.replace(carry(file('results')+'?type=diagnostic'));return}
 const older=read(diagnosticKey)[topic],notice=$('ca-previous-score');
 if(notice&&older&&!savedDiagnostic()){notice.textContent='Earlier diagnostic: '+older.score+'/'+older.total+'. Complete this updated diagnostic to see skill-by-skill results.';notice.hidden=false}
 const size=3,validOrder=(d)=>Array.isArray(d?.order)&&d.order.length===diagnostic.length&&d.order.every((choices,i)=>Array.isArray(choices)&&choices.length===diagnostic[i].options.length&&new Set(choices).size===choices.length&&choices.every(v=>diagnostic[i].options.includes(v)));
 let at=Math.floor(Math.max(0,Math.min(diagnostic.length-1,Number(draft?.at)||0))/size)*size;
 let responses={};for(const q of diagnostic){const selected=draft?.responses?.[q.id];if(q.options.includes(selected)||selected==='I don’t know yet')responses[q.id]=selected}
 const prior=Date.parse(draft?.started),started=Number.isFinite(prior)&&prior<=Date.now()?draft.started:new Date().toISOString();
 let order=validOrder(draft)?draft.order:diagnostic.map(q=>shuffle(q.options)),showTimer=Boolean(draft?.showTimer),submitted=false,tick=null;
 const timer=$('on8-elapsed'),toggle=$('on8-show-timer');
 function save(){try{session.setItem(draftKey,JSON.stringify({at,responses,started,order,showTimer}))}catch{}}
 function updateElapsed(){if(!timer)return;const secs=Math.max(0,Math.floor((Date.now()-Date.parse(started))/1000));timer.textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')}
 function timerState(){if(!timer||!toggle)return;toggle.checked=showTimer;timer.hidden=!showTimer;clearInterval(tick);if(showTimer){updateElapsed();tick=setInterval(updateElapsed,1000)}}
 if(toggle)toggle.onchange=()=>{showTimer=toggle.checked;timerState();save()};timerState();
 function progress(){const answered=Object.keys(responses).length,pct=Math.round(answered/diagnostic.length*100);$('answered').textContent=answered+' of '+diagnostic.length+' answered';$('progress').style.width=pct+'%';$('on8-progress')?.setAttribute('aria-valuenow',String(pct))}
 function render(){const end=Math.min(at+size,diagnostic.length);$('count').textContent='Questions '+(at+1)+'–'+end+' of '+diagnostic.length;$('tag').textContent='Section '+(Math.floor(at/size)+1)+' of '+Math.ceil(diagnostic.length/size);$('prompt').textContent='';$('kind').textContent='';$('options').replaceChildren(...diagnostic.slice(at,end).map((q,j)=>questionCard(q,at+j,order[at+j],responses[q.id],v=>{if(submitted)return;responses[q.id]=v;progress();save()},true)));$('prev').disabled=at===0;$('next').textContent=end===diagnostic.length?'Finish diagnostic →':'Next section →';progress();save()}
 function goTop(){window.scrollTo(0,0);$('count').setAttribute('tabindex','-1');$('count').focus({preventScroll:true})}
 $('prev').onclick=()=>{if(submitted)return;at=Math.max(0,at-size);render();goTop()};
 $('next').onclick=()=>{if(submitted)return;if(at+size<diagnostic.length){at+=size;render();goTop();return}if(Object.keys(responses).length<diagnostic.length&&!confirm('Finish with unanswered questions?'))return;submitted=true;clearInterval(tick);$('next').disabled=true;$('prev').disabled=true;$('options').querySelectorAll('button').forEach(b=>b.disabled=true);$('next').textContent='Saving results…';const rows=diagnostic.map(q=>row(q,responses[q.id])),a=attempt('diagnostic',rows,started),saved=read(K);saved[topic]={id:a.id,date:a.submitted,started,rows};write(K,saved);rows.forEach(r=>mistake(r,r.response,r.correct,'Diagnostic'));try{session.removeItem(D)}catch{};finish(a)};
 render();return;
}
if(page==='practice'){
 const field=$('skill'),diff=$('difficulty');for(const s of ['All',...skills])field.add(new Option(s,s));if(skills.includes(params.get('skill')))field.value=params.get('skill');let current=[];
 function render(){const pool=bank.filter(q=>(field.value==='All'||(q.skills||[q.skill]).includes(field.value))&&(diff.value==='All'||q.level===diff.value));current=shuffle(distinctQuestions(pool)).slice(0,10);const marks=new Map();$('practice-count').textContent=current.length+' questions in this set';$('questions').replaceChildren();for(const [i,q] of current.entries()){
 let response='',feedback=el('p');feedback.setAttribute('aria-live','polite');const options=q.options?.includes(q.answer)?shuffle(q.options):[];const card=questionCard(q,i,options,null,v=>{response=v;feedback.textContent='';feedback.className=''});
 let input;const numeric=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+(?:\.\d+)?)?%?$/.test(normalize(q.answer).replace(/(?<=\d),(?=\d{3}(?:,|\.|$))/g,''))||currencyPattern.test(moneyText(q.answer));const selfCheck=!options.length&&((!numeric&&!q.answerForm)||/give a rational|explain|justify|repeated addition|describe/i.test(plain(q.prompt)));if(!options.length){input=el('input');input.type='text';input.placeholder=({algebraExpression:'Your expression, e.g. 3x+4',algebraExpanded:'Simplified expression, e.g. 3x+4',linearRule:'Your rule, e.g. y = 3x + 4',equationValue:'Your answer, e.g. x = 4',coordinatePair:'Ordered pair, e.g. (−2, 3)',exactPi:'Exact answer, e.g. 6pi cm',quadrant:'Quadrant or axis',inequality:'Your inequality, e.g. x <= 4',sequence:'Separate the values with commas',ratio:'Ratio, e.g. 2:3',sharePair:'Enter both shares, e.g. 12 and 18',unitValue:'Your answer',measurementValue:'Your answer, e.g. 120 cm³',degreeValue:'Your answer in degrees',moneyValue:'Amount, e.g. 12.50',bestBuyPair:'Pack and difference, e.g. A, 1.50',choiceText:'Your answer',mixed:'e.g. 2 1/3',simplestFraction:'Simplified fraction, e.g. 3/4',fraction:'Fraction, e.g. 3/4',pair:'Separate answers with a semicolon',percent:'Your answer (include %)',decimal:'Your decimal answer',yesNo:'Yes or no'})[q.answerForm]||(normalize(q.answer).endsWith('%')?'Your answer (include %)':'Your answer');input.setAttribute('aria-label','Your answer');card.append(input)}
 const check=button('Check answer',()=>{const r=options.length?response:input.value.trim();if(!r){feedback.className='incorrect';feedback.textContent='Enter or choose an answer first.';return}if(selfCheck){solution.open=true;feedback.className='';feedback.textContent='Compare your response and working with the solution below.';grow('rose','bank:'+q.id);return}const marked=row(q,r,!options.length);connection.publish([marked]);feedback.textContent=marked.correct?'Correct!':'Incorrect — review the worked solution or try again.';feedback.className=marked.correct?'correct':'incorrect';mistake(q,r,marked.correct,'Skill Practice');if(marked.correct)grow('violet','practice:'+q.id);marks.set(q.id,marked.correct);if(marks.size===current.length&&field.value!=='All')window.vmCaClassroomAssessment?.('skills_practice',[...marks.values()].filter(Boolean).length,current.length,skills.indexOf(field.value));solution.open=true},'primary');card.append(check,feedback);const solution=el('details');solution.append(el('summary','Show answer and working'),htmlP(q.answer),htmlP(q.solution));card.append(solution);$('questions').append(card)}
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
 const E=own+'.exam.draft';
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
 $('subtitle').textContent=provinceName+' · Grade 8 · '+title+' · '+(a.type==='diagnostic'?'Diagnostic':'Practice exam');
 const ring=el('div',null,'ring');ring.style.setProperty('--score',pct+'%');const inner=el('div');inner.append(el('strong',pct+'%'),el('span',score+' out of '+total));ring.append(inner);root.append(ring);const encouragement=el('p','Every mistake is an opportunity to grow.');encouragement.style.textAlign='center';root.append(encouragement);
 const stats=el('div',null,'stats'),duration=(Date.parse(a.submitted)-Date.parse(a.started))/60000;for(const [label,value] of [['Correct',score],['Incorrect / unanswered',total-score],['Elapsed time',Number.isFinite(duration)&&duration>=0?(duration<1?'< 1 min':Math.round(duration)+' min'):'Not recorded']]){const n=el('div',null,'stat');n.append(el('strong',value),el('span',label));stats.append(n)}root.append(stats);
 const reviewJump=link('Review answers','#on8-review','on8-review-button'),quick=el('div',null,'on8-quick-actions');quick.append(reviewJump,link(a.type==='diagnostic'?'Retake diagnostic':'Try another practice exam',carry(file(a.type==='diagnostic'?'diagnostic':'exam')+(a.type==='diagnostic'?'?retry=1':'')),'retry'));root.append(quick);
 const flowerHeading=(text,kind)=>{const h=document.createElement("h2");const t=document.createElement("template");t.innerHTML=kind===true?'<svg class="result-flower" viewBox="-43 -43 86 90" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path d="M0 42 Q-8 23 0 0" fill="none" stroke="#829678" stroke-width="2"/><path d="M-2 32 Q-28 8 -30 17 Q-21 34 -2 32 M-1 23 Q23 1 26 10 Q20 25 -1 23" fill="#a9b79a" stroke="#829678" stroke-width=".8"/><path d="M-23 0 Q-35 -21 -12 -28 Q0 -39 13 -27 Q35 -23 24 0 Q16 24 0 25 Q-20 20 -23 0" fill="#d9a0ae" stroke="#ad7589"/><path d="M-18 -7 Q-8 14 10 10 Q24 -4 9 -16 Q-7 -26 -14 -10 Q-15 2 3 3 Q12 -2 3 -9" fill="none" stroke="#ad7589" stroke-width="1.3"/><path d="M-23 0 Q0 23 24 0 M-12 -28 Q-4 -12 13 -27" fill="none" stroke="#b98091"/></svg>':'<svg class="result-flower" viewBox="-43 -43 86 90" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path d="M0 42 Q-8 23 0 0" fill="none" stroke="#829678" stroke-width="2"/><path d="M-2 32 Q-28 8 -30 17 Q-21 34 -2 32 M-1 23 Q23 1 26 10 Q20 25 -1 23" fill="#a9b79a" stroke="#829678" stroke-width=".8"/></svg>';h.append(t.content.cloneNode(true),document.createTextNode(" "+text));return h};
 const groups=new Map(),aliases={'Integer operations':'Order of operations','Recurring decimals':'Recurring decimals and checking'};for(const r of rows){const name=(skills.includes(r.skill)?r.skill:null)||data.legacyDiagnostic?.find(q=>q.id===r.id&&canonicalMath(q.prompt)===canonicalMath(r.prompt))?.skill||[...diagnostic,...bank].find(q=>q.id===r.id&&canonicalMath(q.prompt)===canonicalMath(r.prompt))?.skill||aliases[r.skill]||r.skill||'Other skills';const g=groups.get(name)||{right:0,total:0};g.total++;g.right+=Number(r.correct);groups.set(name,g)}
 const good=el('section',null,'panel');good.append(flowerHeading('What’s going well',false));let n=0;for(const [name,g] of groups)if(g.right===g.total){n++;good.append(el('p','✓ '+name+' · '+g.right+'/'+g.total+(g.total===1?' (one question sampled)':'')))}if(!n)good.append(el('p','Keep practising — your next attempt is a chance to build confidence.'));root.append(good,flowerHeading('Your personalised revision plan',true),el('p','Start with the skills where you missed most proportionally. A single question is only limited evidence.','muted'));
 let weak=0;for(const [name,g] of [...groups].sort((a,b)=>a[1].right/a[1].total-b[1].right/b[1].total)){if(g.right===g.total)continue;weak++;const card=el('section',null,'skill'),line=el('div',null,'line'),p=Math.round(g.right/g.total*100);line.append(el('strong',name),el('strong',p+'%'));const bar=el('div',null,'bar'),fill=el('span');fill.style.width=p+'%';bar.append(fill);card.append(line,el('p',g.right+' of '+g.total+' questions correct'+(g.total===1?' · limited evidence':'')),bar);const buttons=el('div',null,'revision-actions'),i=skills.indexOf(name);buttons.append(link('Revise this skill',carry(file(i<0?'notes':slugs[i]))),link('Practise this skill',carry(file('practice')+(i<0?'':'?skill='+encodeURIComponent(name))),'practice'));card.append(buttons);root.append(card)}
 if(!weak)root.append(el('p','All sampled questions correct! Try a fresh assessment to consolidate your understanding.'));
 const review=el('details',null,'review on8-review');review.id='on8-review';review.append(el('summary','Review your answers and worked solutions'));reviewJump.onclick=e=>{e.preventDefault();review.open=true;review.scrollIntoView({block:'start'});review.querySelector('summary')?.focus({preventScroll:true})};for(const [i,r] of rows.entries()){const d=el('details'),s=el('summary',(i+1)+'. '+(r.correct?'✓ Correct':'Incorrect')+' · '+r.skill,r.correct?'correct':'incorrect');d.append(s,htmlP(r.prompt));if(r.diagram){const g=el('div',null,'diagram');g.innerHTML=scopedDiagram(r.diagram);d.append(g)}const answer=htmlP('Your answer: '+(r.response||'Unanswered'));answer.className=r.correct?'correct':'incorrect';const correct=htmlP('Correct answer: '+r.answer);correct.className='on8-correct-answer';const solution=htmlP(r.solution||'');solution.className='on8-worked-solution';d.append(answer,correct,solution);review.append(d)}root.append(review);
 const actions=el('div',null,'actions result-actions');actions.append(link(a.type==='diagnostic'?'Retake diagnostic':'Try another practice exam',carry(file(a.type==='diagnostic'?'diagnostic':'exam')+(a.type==='diagnostic'?'?retry=1':'')),'retry'),link('Course notes',carry(file('notes'))),link('Skill practice',carry(file('practice'))),button('Print / Save results as PDF',()=>window.print()));root.append(actions);const past=read(A,[]).filter(x=>x.type===a.type&&x.id!==a.id);if(past.length){const d=el('details');d.append(el('summary','Previous attempts'));for(const x of [...past].reverse()){const p=el('p');p.append(document.createTextNode(x.score+'/'+x.total+' · '+(x.submitted?x.submitted.slice(0,10):'Earlier attempt')+' '),link('Review attempt',carry(file('results')+'?type='+x.type+'&attempt='+encodeURIComponent(x.id))));d.append(p)}root.append(d)}
}
// Optional two-fair-coin experiment, isolated to the probability lesson.
for(const sim of document.querySelectorAll('.vm-prob-sim')){
 const outcomes=['HH','HT','TH','TT'];let counts={HH:0,HT:0,TH:0,TT:0},total=0;
 const draw=()=>Math.random()<.5?'H':'T';
 const pct=n=>total?(100*n/total).toFixed(1).replace(/\.0$/,'')+'%':'—';
 function render(){
  sim.querySelector('[data-prob-total]').textContent=total+' trials completed';
  for(const o of outcomes){sim.querySelector('[data-prob-count="'+o+'"]').textContent=counts[o];sim.querySelector('[data-prob-frequency="'+o+'"]').textContent=pct(counts[o]);}
  sim.querySelector('[data-prob-onehead]').textContent='Exactly one head: '+pct(counts.HT+counts.TH);
 }
 for(const b of sim.querySelectorAll('[data-prob-run]'))b.addEventListener('click',()=>{const n=Number(b.dataset.probRun);if(n!==20&&n!==100)return;for(let i=0;i<n;i++)counts[draw()+draw()]++;total+=n;render()});
 sim.querySelector('[data-prob-reset]').addEventListener('click',()=>{counts={HH:0,HT:0,TH:0,TT:0};total=0;render()});
 render();
}

// Fictional budget exercise: amounts are local to this exercise and never stored.
for(const box of document.querySelectorAll('.vm-budget-sim')){
 const inputs=[...box.querySelectorAll('[data-budget]')];
 const result=box.querySelector('[data-budget-result]');
 function render(){
  if(inputs.some(x=>x.value.trim()===''||!Number.isFinite(Number(x.value))||Number(x.value)<0||Number(x.value)>1000000)){result.textContent='Enter a non-negative amount in every field.';return}
  const v=Object.fromEntries(inputs.map(x=>[x.dataset.budget,Math.round(Number(x.value)*100)]));
  const left=v.income-v.needs-v.wants-v.savings,amt='$'+(Math.abs(left)/100).toFixed(2);
  result.textContent=left<0?'Remaining balance: −'+amt+' (shortfall)':'Remaining balance: '+amt;
 }
 for(const input of inputs)input.addEventListener('input',render);
 box.querySelector('[data-budget-reset]').addEventListener('click',()=>{for(const input of inputs)input.value=({income:'120',needs:'55',wants:'25',savings:'30'})[input.dataset.budget];render()});
 render();
}
/* A deliberately limited pseudocode interpreter; never executes JavaScript. */
function runPracticeCode(source){
 const fail=msg=>{throw new Error(msg)};
 if(source.length>4000)fail('Keep your program under 4,000 characters.');
 const lines=source.split(/\r?\n/).map((s,i)=>({s:s.trim(),i:i+1})).filter(x=>x.s);
 if(lines.length>160)fail('Keep your program to 160 lines or fewer.');
 let pos=0,steps=0;const vars=new Map(),output=[],trace=[];
 const finite=x=>{if(!Number.isFinite(x)||Math.abs(x)>1e9)fail('Number is too large or undefined. Check your arithmetic.');return x===0?0:x};
 function expr(raw){
  const s=raw.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/'),t=s.match(/(?:\d+(?:\.\d+)?|\.\d+)|[A-Za-z_][A-Za-z0-9_]*|[()+\-*/]/g)||[];
  if(t.join('')!==s.replace(/\s/g,'')||!t.length)fail('Invalid arithmetic: '+raw);
  let j=0;
  function atom(depth=0){if(depth>40)fail('Too many nested expressions.');let a=t[j++];if(a==='('){let v=sum(depth+1);if(t[j++]!==')')fail('Missing closing parenthesis.');return v}if(a==='-'||a==='+')return finite((a==='-'?-1:1)*atom(depth+1));if(a&&/^\d|^\./.test(a))return finite(Number(a));if(a&&/^[A-Za-z_]/.test(a)){if(!vars.has(a))fail('Variable '+a+' has not been set.');return vars.get(a)}fail('Expected a number, variable or expression.')}
  function product(d){let v=atom(d);while(t[j]==='*'||t[j]==='/'){let op=t[j++],b=atom(d);if(op==='/'&&b===0)fail('Cannot divide by zero.');v=finite(op==='*'?v*b:v/b)}return v}
  function sum(d){let v=product(d);while(t[j]==='+'||t[j]==='-'){let op=t[j++],b=product(d);v=finite(op==='+'?v+b:v-b)}return v}
  const v=sum(0);if(j!==t.length)fail('Unexpected part of expression: '+t.slice(j).join(' '));return v
 }
 function condition(raw){const m=raw.match(/^(.+?)\s*(>=|<=|!=|==|≥|≤|≠|=|>|<)\s*(.+)$/);if(!m)fail('Use a comparison such as x ≥ 5.');const a=expr(m[1]),b=expr(m[3]);switch(m[2]){case '>':return a>b;case '<':return a<b;case '≥':case '>=':return a>=b;case '≤':case '<=':return a<=b;case '≠':case '!=':return a!==b;default:return a===b}}
 function block(stops=[],depth=0){
  if(depth>16)fail('Too many nested blocks.');const nodes=[];
  while(pos<lines.length){
   const {s,i}=lines[pos],u=s.toUpperCase();
   if(stops.includes(u))return nodes;
   pos++;let m,node={i};
   if((m=s.match(/^REPEAT\s+(.+?)\s+TIMES$/i))){node={...node,k:'repeat',x:m[1],body:block(['END REPEAT'],depth+1)};if(lines[pos]?.s.toUpperCase()!=='END REPEAT')fail('Line '+i+': missing END REPEAT.');pos++}
   else if((m=s.match(/^IF\s+(.+?)(?:\s+THEN)?$/i))){node={...node,k:'if',x:m[1],body:block(['ELSE','END IF'],depth+1),other:[]};if(lines[pos]?.s.toUpperCase()==='ELSE'){pos++;node.other=block(['END IF'],depth+1)}if(lines[pos]?.s.toUpperCase()!=='END IF')fail('Line '+i+': missing END IF.');pos++}
   else if((m=s.match(/^WHILE\s+(.+)$/i))){node={...node,k:'while',x:m[1].replace(/\s+DO$/i,''),body:block(['END WHILE'],depth+1)};if(lines[pos]?.s.toUpperCase()!=='END WHILE')fail('Line '+i+': missing END WHILE.');pos++}
   else if((m=s.match(/^OUTPUT\s+(.+)$/i)))node={...node,k:'output',x:m[1]};
   else if((m=s.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(?:←|<-)\s*(.+)$/)))node={...node,k:'assign',name:m[1],x:m[2]};
   else fail('Line '+i+': instruction not recognised. Check the supported instructions.');
   nodes.push(node);
  }
  return nodes
 }
 const tick=()=>{if(++steps>600)fail('Program stopped at the step limit. Check whether your loop can finish.')};
 const fmt=n=>String(Number(n.toPrecision(12)));
 function execute(nodes){
  for(const n of nodes){
   tick();
   if(n.k==='assign'){const v=expr(n.x);vars.set(n.name,v);trace.push('Line '+n.i+': '+n.name+' = '+fmt(v))}
   else if(n.k==='output'){if(output.length>=100)fail('The program produced too many outputs.');const v=fmt(expr(n.x));output.push(v);trace.push('Line '+n.i+': OUTPUT '+v)}
   else if(n.k==='repeat'){const count=expr(n.x);if(!Number.isInteger(count)||count<0||count>100)fail('REPEAT needs a whole number from 0 to 100.');for(let i=0;i<count;i++){tick();execute(n.body)}}
   else if(n.k==='if')execute(condition(n.x)?n.body:n.other);
   else if(n.k==='while'){while(condition(n.x)){tick();execute(n.body)}}
  }
 }
 execute(block());return {output,trace}
}
/* Isolated lesson activities; none changes student progress or runs outside the page. */
for(const box of document.querySelectorAll('.vm-code-runner')){
 const source=box.querySelector('[data-code-source]'),status=box.querySelector('[data-code-status]'),output=box.querySelector('[data-code-output]'),trace=box.querySelector('.vm-code-trace'),list=box.querySelector('[data-code-trace]');
 const clear=()=>{output.hidden=true;output.textContent='';trace.hidden=true;trace.open=false;list.replaceChildren()};
 box.querySelector('[data-code-run]').addEventListener('click',()=>{clear();try{const result=runPracticeCode(source.value);status.textContent=result.output.length?'Program finished.':'Program finished without an OUTPUT instruction.';output.textContent=result.output.join('\n');output.hidden=!result.output.length;for(const step of result.trace){const li=document.createElement('li');li.textContent=step;list.append(li)}trace.hidden=!result.trace.length}catch(err){status.textContent=err.message}});
 box.querySelector('[data-code-reset]').addEventListener('click',()=>{source.value=source.defaultValue;clear();status.textContent='Example reset. Run the code to see the output.'});
}
for(const box of document.querySelectorAll('.vm-code-events')){
 const input=box.querySelector('[data-event-amount]'),program=box.querySelector('[data-event-program]'),result=box.querySelector('[data-event-score]');let score=0,clicks=0;
 const valid=()=>input.value.trim()!==''&&Number.isInteger(Number(input.value))&&Math.abs(Number(input.value))<=100;
 const render=()=>{program.textContent='score ← 0\nPROCEDURE addPoints(amount)\n  score ← score + amount\nON BUTTON CLICK\n  CALL addPoints('+(valid()?Number(input.value):'?')+')';result.textContent=valid()?'Score: '+score+' · Clicks: '+clicks:'Enter a whole number from −100 to 100.'};
 input.addEventListener('input',render);box.querySelector('[data-event-click]').addEventListener('click',()=>{if(valid()){score+=Number(input.value);clicks++}render()});box.querySelector('[data-event-reset]').addEventListener('click',()=>{score=0;clicks=0;input.value='3';render()});render();
}
for(const box of document.querySelectorAll('.vm-code-rotation')){
 const x=box.querySelector('[data-rotate-x]'),y=box.querySelector('[data-rotate-y]'),dir=box.querySelector('[data-rotate-direction]'),program=box.querySelector('[data-rotate-program]'),result=box.querySelector('[data-rotate-result]');
 const valid=i=>i.value.trim()!==''&&Number.isInteger(Number(i.value))&&Math.abs(Number(i.value))<=1000;
 const refresh=()=>{program.textContent=dir.value==='cw'?'RETURN [y, −x]':'RETURN [−y, x]';result.textContent='Run the transformation to see the new coordinates.'};
 x.addEventListener('input',refresh);y.addEventListener('input',refresh);dir.addEventListener('change',refresh);
 box.querySelector('[data-rotate-run]').addEventListener('click',()=>{if(!valid(x)||!valid(y)){result.textContent='Enter two whole numbers from −1000 to 1000.';return}const a=Number(x.value),b=Number(y.value),[c,d]=dir.value==='cw'?[b,-a]:[-b,a];result.textContent='('+a+', '+b+') → ('+c+', '+d+')'});refresh();
}
})();
