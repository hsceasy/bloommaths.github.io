(function(){
'use strict';
const button=document.getElementById('vm-sampling-repeat'),plot=document.getElementById('vm-sampling-plot'),summary=document.getElementById('vm-sampling-summary');
if(!button||!plot||!summary)return;
function sample(n){let k=0;for(let j=0;j<n;j++)if(Math.random()<0.5)k++;return 100*k/n}
function run(){
 const data=[10,100].map(n=>Array.from({length:20},()=>sample(n)));
 const width=360,x=p=>30+3*p;
 let s='<svg viewBox="0 0 360 256" role="img" aria-label="Dot plots of 20 simulated sample percentages for sample sizes ten and one hundred" style="width:100%;max-width:500px;height:auto">';
 data.forEach((vals,i)=>{
  const base=109+i*120,counts=new Map();
  s+='<text x="30" y="'+(base-85)+'" fill="#523b65" font-size="13">Sample size '+[10,100][i]+'</text><path d="M30 '+base+'H330" stroke="#705a83" stroke-width="1.4"/>';
  for(let k=0;k<=100;k+=20)s+='<path d="M'+x(k)+' '+base+'v5" stroke="#705a83"/><text x="'+x(k)+'" y="'+(base+18)+'" text-anchor="middle" fill="#523b65" font-size="10">'+k+'%</text>';
  // Common 5-percentage-point bins; stacks remain visible even if all 20 fall in one bin.
  vals.forEach(v=>{let b=Math.round(v/5)*5,c=counts.get(b)||0;counts.set(b,c+1);s+='<circle cx="'+x(b)+'" cy="'+(base-3-c*3.35)+'" r="1.55" fill="'+['#8a5fa6','#b95d80'][i]+'"/>'});
 });
 plot.innerHTML=s+'</svg><p style="font-size:.83rem">Dots grouped into nearest 5 percentage points for display; ranges below use exact values.</p>';
 summary.textContent=data.map((a,i)=>'Sample size '+[10,100][i]+': '+Math.min(...a)+'%–'+Math.max(...a)+'% (range '+(Math.max(...a)-Math.min(...a))+' percentage points)').join(' · ');
}
button.addEventListener('click',run);run();
})();
