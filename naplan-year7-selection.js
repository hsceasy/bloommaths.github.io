/* Viorosa practice blueprint, not official NAPLAN adaptive scoring. */
(function(root){
'use strict';
const strands=['Number','Algebra','Measurement','Space and geometry','Statistics','Probability'];
const weights=[.30,.18,.17,.15,.12,.08];
// Largest remainder allocation, with fixed remainder count.
function allocate(n,w){const a=w.map(x=>Math.floor(x*n));const r=n-a.reduce((s,x)=>s+x,0);const order=w.map((x,i)=>[i,x*n-a[i]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<r;i++)a[order[i][0]]++;return a;}
function generate(bank,opts={}){
 const count=opts.count??48, nonCalculator=opts.nonCalculator??8, random=opts.random??Math.random;
 if(!Number.isInteger(count)||!Number.isInteger(nonCalculator)||count<1||nonCalculator<0||nonCalculator>count)throw Error('Invalid test size');
 const excluded=new Set(opts.excludeIds??[]), used=new Set(), prompts=new Set(), skills=new Map();
 const pool=bank.filter(q=>q.verification==='verified'&&!excluded.has(q.id));
 function section(n,calc){
 const candidates=pool.filter(q=>q.calculator===calc);if(candidates.length<n)throw Error('Insufficient verified questions');
 const sq=allocate(n,weights), dq=allocate(n,calc?[.15,.35,.35,.15]:[.25,.60,.15,0]);
 const out=[], sc=Array(6).fill(0), dc=Array(4).fill(0), tc={};
 for(let i=0;i<n;i++){
 let best=null, score=-Infinity;
 for(const q of candidates){if(used.has(q.id))continue;const s=strands.indexOf(q.strand),d=q.difficulty-1;if(s<0||d<0||d>3)continue;
 const key=q.strand+'|'+q.skill;
 const v= 12*(sq[s]-sc[s]>0)+10*(dq[d]-dc[d]>0)-8*Math.max(0,sc[s]-sq[s]+1)-7*Math.max(0,dc[d]-dq[d]+1)-5*(skills.get(key)||0)-18*Number(prompts.has(q.prompt))-3*(tc[q.type]||0)-12*Number(q.type==='drag'||q.type==='hotspot')+random()*3;
 if(v>score){score=v;best=q;}}
 if(!best)throw Error('Unable to fill test');
 used.add(best.id);prompts.add(best.prompt);const key=best.strand+'|'+best.skill;skills.set(key,(skills.get(key)||0)+1);sc[strands.indexOf(best.strand)]++;dc[best.difficulty-1]++;tc[best.type]=(tc[best.type]||0)+1;out.push(best);
 }
 return out.sort((a,b)=>a.difficulty-b.difficulty);
 }
 return [...section(nonCalculator,false),...section(count-nonCalculator,true)];
}
root.ViorosaNaplanSelection={generate};
})(typeof window!=='undefined'?window:globalThis);
