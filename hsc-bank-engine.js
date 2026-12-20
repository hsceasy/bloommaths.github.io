/* Viorosa mixed practice: read canonical hub files, never execute their scripts. */
const topics = [{"year": 11, "topic": "exponential-and-logarithmic-functions", "file": "year11_advanced_exponential-and-logarithmic-functions_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "graph-transformations", "file": "year11_advanced_graph-transformations_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "introduction-to-differentiation", "file": "year11_advanced_introduction-to-differentiation_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "probability-and-data", "file": "year11_advanced_probability-and-data_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "trigonometric-identities-and-equations", "file": "year11_advanced_trigonometric-identities-and-equations_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "trigonometry-and-measure-of-angles", "file": "year11_advanced_trigonometry-and-measure-of-angles_hub.html", "mode": "json", "template": null}, {"year": 11, "topic": "working-with-functions", "file": "year11_advanced_working-with-functions_hub.html", "mode": "json", "template": null}, {"year": 12, "topic": "applications-of-calculus", "file": "year12_advanced_applications-of-calculus_hub.html", "mode": "html", "template": "app-bank"}, {"year": 12, "topic": "differential-calculus", "file": "year12_advanced_differential-calculus_hub.html", "mode": "html", "template": "diff-bank"}, {"year": 12, "topic": "financial-mathematics", "file": "year12_advanced_financial-mathematics_hub.html", "mode": "html", "template": "fm-exam-bank"}, {"year": 12, "topic": "further-graph-transformations-and-modelling", "file": "year12_advanced_further-graph-transformations-and-modelling_hub.html", "mode": "array", "template": "fgm-bank"}, {"year": 12, "topic": "integral-calculus", "file": "year12_advanced_integral-calculus_hub.html", "mode": "html", "template": "int-bank"}, {"year": 12, "topic": "random-variables", "file": "year12_advanced_random-variables_hub.html", "mode": "html", "template": "rv-exam-bank"}, {"year": 12, "topic": "sequences-and-series", "file": "year12_advanced_sequences-and-series_hub.html", "mode": "array", "template": "seq-bank"}];
function arrayAfter(source, pattern) {
  const m=pattern.exec(source); if(!m) throw Error('Missing bank array');
  const start=m.index+m[0].length-1; let depth=0, quoted=false, escaped=false;
  for(let i=start;i<source.length;i++){const c=source[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}if(c==='"')quoted=true;else if(c==='[')depth++;else if(c===']'&&--depth===0)return JSON.parse(source.slice(start,i+1));}throw Error('Incomplete bank array');
}
function valid(q){return q.prompt&&q.solution&&q.options.length===4&&new Set(q.options.map(x=>x.trim())).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4;}
function parse(source,t){
 if(t.mode==='json')return arrayAfter(source,/\bconst bank\s*=\s*\[/).map(q=>({id:t.topic+':'+q.id,topic:t.topic,year:t.year,prompt:q.q,options:q.options||[],correct:q.correct,solution:q.a,figureHtml:q.figureHtml,graph:q.graph,format:'legacy'})).filter(valid);
 const doc=new DOMParser().parseFromString(source,'text/html');
 const alternateTemplates={'financial-mathematics':'seq-bank','random-variables':'seq-bank'};
 const template=doc.getElementById(t.template)||(alternateTemplates[t.topic]&&doc.getElementById(alternateTemplates[t.topic]));
 if(!template)throw Error('Missing question template');
 const articles=[...template.content.querySelectorAll('article')];
 // Newer sequences pages embed radio options in the template (and also
 // contain extended-response articles). Only use a separate options array
 // for the older templates that do not have embedded MCQ choices.
 const hasEmbeddedOptions=articles.some(a=>a.querySelector('label input[type=radio]'));
 const options=t.mode==='array'&&!hasEmbeddedOptions?arrayAfter(source,/\boptions\s*=\s*\[(?=\[)/):null;
 if(options&&options.length!==articles.length)throw Error('Question/option count mismatch');
 return articles.map((a,i)=>{const d=a.querySelector('details'), labels=[...a.querySelectorAll('label')].filter(l=>l.querySelector('input[type=radio]'));const opts=options?options[i]:labels.map(l=>{const c=l.cloneNode(true);c.querySelectorAll('input').forEach(n=>n.remove());return c.innerHTML;});const copy=a.cloneNode(true);copy.querySelectorAll('details').forEach(n=>n.remove());copy.querySelectorAll('label').forEach(n=>{if(n.querySelector('input[type=radio]'))n.remove()});copy.querySelectorAll('[class$="-options"]').forEach(n=>n.remove());const first=copy.firstElementChild;if(first&&/^Question(?:\s+\d+)?(?:\s*·|$)/i.test(first.textContent.trim()))first.remove();const sol=d?.cloneNode(true);sol?.querySelector('summary')?.remove();return {id:t.topic+':'+(a.dataset.questionId||a.id||i),topic:t.topic,year:t.year,prompt:copy.innerHTML,options:opts,correct:options?0:labels.findIndex(l=>l.querySelector('input').value==='0'),solution:sol?.innerHTML,format:'html'};}).filter(valid);
}
function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function select(banks,count,rng=Math.random){if(!Number.isInteger(count)||count<1)throw Error('Invalid count');const pools=shuffle(banks,rng).map(b=>shuffle(b,rng)),seen=new Set(),out=[];while(out.length<count&&pools.some(p=>p.length)){for(const p of pools){while(p.length&&out.length<count){const q=p.pop(),key=q.prompt.replace(/\s+/g,' ').trim()+'|'+(q.figureHtml||'')+'|'+JSON.stringify(q.graph||null);if(seen.has(key))continue;seen.add(key);out.push({...q,order:shuffle([0,1,2,3],rng)});break;}}}if(out.length!==count)throw Error('Not enough distinct questions');return shuffle(out,rng);}
async function fetchSource(file){const r=await fetch(file,{cache:'no-cache'});if(!r.ok)throw Error('Cannot load '+file);return r.text();}
async function load(selected){
 return Promise.all(selected.map(async t=>{
  try{
   let source=await fetchSource(t.file);
   if(t.mode==='json'&&!/\bconst bank\s*=\s*\[/.test(source)){
    const engineFile=t.file.replace(/_hub\.html$/,'_engine.js');
    source=await fetchSource(engineFile);
   }
   const bank=parse(source,t);
   if(!bank.length)throw Error('No readable multiple-choice questions');
   return bank;
  }catch(err){
   throw Error('Year '+t.year+' '+t.topic.replace(/-/g,' ')+': '+err.message);
  }
 }));
}
function grade(questions,answers){let score=0,unanswered=0;questions.forEach((q,i)=>{const a=answers[i];if(a==null)unanswered++;else if(a===q.correct)score++;});return {score,unanswered};}
function remainingSeconds(deadline,now){return Math.max(0,Math.ceil((deadline-now)/1000));}
export {topics,parse,select,load,arrayAfter,grade,remainingSeconds};
