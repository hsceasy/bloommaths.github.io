(()=> {
'use strict';
const script=document.currentScript, code=script.dataset.code, hub=script.dataset.hub;
const prefix=new URL(hub,document.baseURI).pathname+':bulk2:';
const kinds=['Diagnostic','Skills Practice','Exam Practice'];
const legacy=code==='wf'?'viorosa-wf-mistakes-v1':'vm-'+code+'-mistakes-v1';
const history=code==='pd'?'viorosa-pd-diagnostic-v2-history-v1':'viorosa-'+code+'-diagnostic-history-v1';
const migrated=prefix+'mistakes-migration-v2';
const read=key=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x:[]}catch{return []}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
const remove=key=>{try{localStorage.removeItem(key);return true}catch{return false}};
const sig=x=>JSON.stringify([x.prompt,x.selected,x.answer]);
const text=x=>Array.isArray(x)?x.join(' '):String(x??'');
function normal(x) {
 const q=x.q&&typeof x.q==='object'?x.q:null;
 return {...(x.figureHtml||q?.figureHtml?{figureHtml:x.figureHtml||q.figureHtml}:{}),
  prompt:text(x.prompt??x.question??q?.q),
  selected:text(x.selected??x.chosen??x.response??'Unanswered'),
  answer:text(x.answer??(typeof x.correct==='string'?x.correct:undefined)??q?.options?.[q.correct]),
  solution:text(x.solution??x.explanation??q?.a)};
}
function combine(a,b){const seen=new Set();return [...a,...b].filter(x=>{const k=sig(x);if(seen.has(k))return false;seen.add(k);return true})}
function diagnosticHistory(){return read(history).flatMap(a=>Array.isArray(a.rows)?a.rows.filter(r=>r.ok===false):[]).map(normal).filter(r=>r.prompt)}
function migration(){
 const rows=read(legacy), groups=Object.fromEntries(kinds.map(k=>[k,[]]));
 const prior=diagnosticHistory(), known=new Set(prior.map(sig));
 for(const old of rows){const r=normal(old);if(!r.prompt)continue;let kind=old.source;
  if(!kinds.includes(kind))kind=code==='wf'&&known.has(sig(r))?'Diagnostic':'Skills Practice';
  groups[kind].push(r);
 }
 // Older non-WF diagnostics recorded attempt history but never fed the mistake book.
 // Import once, never after the user has cleared the book.
 let first=false;try{first=localStorage.getItem(migrated)!=='1'}catch{}
 if(first&&code!=='wf')groups.Diagnostic=combine(groups.Diagnostic,prior);
 let ok=true;
 for(const k of kinds){if(groups[k].length){const p=prefix+k;ok=write(p,combine(read(p),groups[k]))&&ok}}
 if(ok){if(rows.length)remove(legacy);try{localStorage.setItem(migrated,'1')}catch{}}
 return groups;
}
function get(kind){const pending=migration();return combine(read(prefix+kind),pending[kind]||[])}
function add(kind,items){if(!kinds.includes(kind))return false;const existing=get(kind), rows=items.map(normal).filter(x=>x.prompt);
 // Diagnostic book keeps the most recent incorrect response per question (old behaviour).
 const keep=kind==='Diagnostic'?existing.filter(x=>!rows.some(r=>r.prompt===x.prompt)):existing;
 return write(prefix+kind,combine(rows,keep));
}
function recordDiagnostic(rows){return add('Diagnostic',rows.filter(r=>(r.ok===false||r.correct===false)).map(normal))}
function clear(){
 let ok=true;for(const k of kinds)ok=remove(prefix+k)&&ok;ok=remove(legacy)&&ok;
 try{localStorage.setItem(migrated,'1')}catch{ok=false}return ok;
}
window.vmAdvancedMistakes={get,add,recordDiagnostic,clear};
})();