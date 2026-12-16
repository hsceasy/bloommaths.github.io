(function(){
'use strict';
const $=s=>document.getElementById('vm-dice-'+s),run=$('run'),reset=$('reset'),output=$('output');
if(!run||!reset||!output)return;
const pct=v=>(100*v).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'%';
run.addEventListener('click',()=>{
 const n=Number($('count').value),target=Number($('target').value);
 if(![36,100,1000,10000].includes(n)||!Number.isInteger(target)||target<2||target>12)return;
 const counts=Array(13).fill(0);
 for(let i=0;i<n;i++){const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);counts[a+b]++}
 const possibilities=6-Math.abs(7-target),expected=possibilities/36,observed=counts[target]/n;
 let s='<svg role="img" aria-label="Observed and theoretical percentage for each sum of two dice" viewBox="0 0 380 205" style="max-width:520px;width:100%;height:auto"><path d="M32 18V161H369" fill="none" stroke="#705a83"/>';
 const max=Math.max(0.20,...counts.map(c=>c/n));
 for(let k=2;k<=12;k++){const x=36+(k-2)*30,obs=counts[k]/n/max*132,theory=(6-Math.abs(7-k))/36/max*132;s+='<rect x="'+x+'" y="'+(161-obs)+'" width="11" height="'+obs+'" fill="'+(k===target?'#a05c83':'#b99bcd')+'"/><rect x="'+(x+12)+'" y="'+(161-theory)+'" width="11" height="'+theory+'" fill="#8bb8a4"/><text x="'+(x+11)+'" y="176" font-size="11" text-anchor="middle" fill="#523b65">'+k+'</text>';}
 for(let j=0;j<=4;j++){const y=161-j*33;s+='<text x="29" y="'+(y+3)+'" text-anchor="end" font-size="9" fill="#523b65">'+(max*j*25).toFixed(0)+'%</text>'}
 s+='<rect x="45" y="188" width="10" height="10" fill="#b99bcd"/><text x="60" y="197" font-size="10" fill="#523b65">Observed</text><rect x="133" y="188" width="10" height="10" fill="#8bb8a4"/><text x="148" y="197" font-size="10" fill="#523b65">Theoretical</text></svg>';
 output.innerHTML='<p><strong>Target sum: '+target+'</strong> · '+counts[target]+' matches out of '+n+' trials.</p><p>Observed: <span class="frac"><span>'+counts[target]+'</span><span>'+n+'</span></span> = '+pct(observed)+'<br>Theoretical: <span class="frac"><span>'+possibilities+'</span><span>36</span></span> = '+pct(expected)+'</p>'+s;
});
reset.addEventListener('click',()=>{output.textContent='Choose your settings, then run the simulation.';});
})();
