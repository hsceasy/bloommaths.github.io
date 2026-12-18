(() => {
 'use strict';
 const $=id=>document.getElementById(id), ids=['a','b','c'], controls=ids.map(k=>$('data-count-'+k)), svg=$('data-pie-svg'), rows=$('data-pie-rows');
 if(!svg||!rows||controls.some(v=>!v))return;
 const colours=['#d7c4e8','#f3d4cc','#d9e6ce'], labels=['A','B','C'];
 const fmt=v=>String(Number(v.toFixed(2)));
 function render(){
  const counts=controls.map(x=>Number(x.value)), total=counts.reduce((a,b)=>a+b,0);
  if(counts.some(v=>!Number.isInteger(v)||v<1||v>20))return;
  let angle=-Math.PI/2;
  const center=[94,113], radius=74, coord=a=>[center[0]+radius*Math.cos(a),center[1]+radius*Math.sin(a)].map(v=>v.toFixed(4)).join(' ');
  let graphic='<g font-family="system-ui,sans-serif" font-size="13" fill="#493843"><text x="180" y="19" text-anchor="middle" font-weight="700">Circle graph from frequencies</text>', table='', description=[];
  counts.forEach((n,i)=>{
   $('data-count-'+ids[i]+'-value').textContent=String(n);
   const share=n/total, d=share*2*Math.PI, next=angle+d, deg=fmt(share*360), pct=fmt(share*100), label=labels[i];
   graphic+='<path data-share="'+share.toFixed(12)+'" d="M94 113 L'+coord(angle)+' A74 74 0 '+(d>Math.PI+1e-10?1:0)+' 1 '+coord(next)+' Z" fill="'+colours[i]+'" stroke="#78618c" stroke-width="1.2"/><rect x="185" y="'+(57+31*i)+'" width="15" height="15" rx="2" fill="'+colours[i]+'" stroke="#78618c"/><text x="208" y="'+(69+31*i)+'">'+label+' — '+deg+'°</text>';
   table+='<tr><th scope="row">'+label+'</th><td>'+n+'</td><td>'+pct+'%</td><td>'+deg+'°</td></tr>';description.push(label+': '+n+' responses, '+pct+' percent, '+deg+' degrees');angle=next;
  });
  svg.innerHTML=graphic+'</g>';svg.setAttribute('aria-label','Circle graph from frequencies. '+description.join('; ')+'. Total '+total+' responses.');
  rows.innerHTML=table+'<tr><th scope="row">Total</th><td>'+total+'</td><td>100%</td><td>360°</td></tr>';
 }
 controls.forEach(v=>v.addEventListener('input',render));render();
})();
