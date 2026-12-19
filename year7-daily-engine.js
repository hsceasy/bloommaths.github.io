(function(g){
const key=q=>q.topic+'|'+q.skill;
const level=q=>({foundation:0,core:1,intermediate:1,advanced:2,extension:2}[q.level]??1);
function choose(bank,evidence,history,day,random=Math.random,studiedTopics=[]){
 const studied=new Set(studiedTopics);
 const stats=new Map();for(const e of evidence){if(!e.skill||typeof e.correct!=='boolean'||(e.date&&String(e.date).slice(0,10)>day))continue;const k=key(e);if(!stats.has(k))stats.set(k,[]);stats.get(k).push(e)}
 const status=q=>{const a=(stats.get(key(q))||[]).slice(-5);if(!a.length)return 'explore';const p=a.filter(e=>e.correct).length/a.length;return a.length>=3&&p>=.8?'secure':p<.65?'revise':'develop'};
 const past=history.filter(h=>h.date<day).sort((a,b)=>a.date.localeCompare(b.date));const used=new Set(past.slice(-7).flatMap(h=>h.questions.map(q=>q.id)));const last=new Map();for(const h of past)for(const q of h.questions)last.set(q.id,h.date);
 const chosen=[],skills=new Set(),topics=new Set();const min=new Map();for(const q of bank)min.set(key(q),Math.min(min.get(key(q))??9,level(q)));
 const age=d=>d?Math.max(0,(Date.parse(day)-Date.parse(d.slice(0,10)))/86400000)||0:30;
 function pick(role){const pool=bank.filter(q=>!chosen.some(x=>x.id===q.id)&& (role==='retrieve'?status(q)==='secure':role==='revise'?status(q)==='revise':role==='develop'?status(q)==='develop':role==='stretch'?status(q)==='secure'&&level(q)>min.get(key(q)):status(q)==='explore'&&level(q)===0));if(!pool.length)return false;
 const fresh=pool.filter(q=>!used.has(q.id));if(!fresh.length&&role!=='explore')return false;const scored=(fresh.length?fresh:pool).map(q=>{const a=stats.get(key(q))||[],recent=a.slice(-5),success=recent.filter(e=>e.correct).length;const target=role==='stretch'?Math.min(2,Math.max(1,min.get(key(q))+1)):role==='revise'||role==='explore'?min.get(key(q)):role==='develop'&&success<3?min.get(key(q)):Math.min(1,Math.max(min.get(key(q)),0));const s=random()+(role==='explore'&&studied.has(q.topic)?8:0)+(!used.has(q.id)?12:0)+(!skills.has(key(q))?5:0)+(!topics.has(q.topic)?2:0)-3*Math.abs(level(q)-target)+Math.min(3,age(last.get(q.id))/7)+(role==='retrieve'?Math.min(5,age(a.at(-1)?.date)/4):0);return {q,s}}).sort((a,b)=>b.s-a.s);const q=scored[0].q;chosen.push({...q,role});skills.add(key(q));topics.add(q.topic);return true}
 const known=stats.size, secure=bank.some(q=>status(q)==='secure'), weak=bank.some(q=>status(q)==='revise');const roles=!known?Array(5).fill('explore'):known<5?(weak?['revise','develop','revise','explore','retrieve']:['retrieve','develop','stretch','explore','explore']):['retrieve','revise','retrieve','revise', (past.length%3===0&&bank.some(q=>status(q)==='explore'&&level(q)===0))?'explore':'stretch'];
 for(const role of roles){if(!pick(role))for(const fallback of (weak?['develop','explore','retrieve','revise','stretch']:secure?['retrieve','stretch','develop','explore']:['develop','explore','retrieve','stretch']))if(pick(fallback))break;}
 while(chosen.length<5){const q=bank.filter(q=>!chosen.some(x=>x.id===q.id)).sort((a,b)=>Number(used.has(a.id))-Number(used.has(b.id))||level(a)-level(b))[0];if(!q)break;chosen.push({...q,role:status(q)==='secure'?'retrieve':status(q)});}
 return chosen;
}
g.vmDailyEngine={choose,key};if(typeof module!=='undefined')module.exports=g.vmDailyEngine;
})(typeof window!=='undefined'?window:globalThis);
