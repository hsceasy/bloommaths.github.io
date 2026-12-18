(() => {
 const get=k=>document.getElementById('prism-explorer-'+k);
 const l=get('l'),w=get('w'),h=get('h');
 if(!l||!w||!h)return;
 const pt=(x,y,z)=>[44+24*x+14*y,225-10*y-24*z];
 const polygon=(p,fill)=>'<polygon points="'+p.map(a=>pt(...a).join(',')).join(' ')+'" fill="'+fill+'" stroke="#78618c" stroke-width="1.2" stroke-linejoin="round"/>';
 const label=(x,y,txt,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+txt+'</text>';
 const integer=(v,min,max)=>Math.max(min,Math.min(max,Math.round(Number(v))||min));
 function update(){
  const L=integer(l.value,1,6),W=integer(w.value,1,6),H=integer(h.value,1,5),area=L*W;
  for(const [k,v] of [['l',L],['w',W],['h',H]])get(k+'-value').textContent=v+' cm';
  get('area').textContent=L+' × '+W+' = '+area+' cm²';
  get('layers').textContent=String(H);
  get('volume').textContent=area+' × '+H+' = '+area*H+' cm³';
  const svg=[];
  for(let y=0;y<W;y++)for(let z=0;z<H;z++)svg.push(polygon([[L,y,z],[L,y+1,z],[L,y+1,z+1],[L,y,z+1]],'#cbbdda'));
  for(let x=0;x<L;x++)for(let z=0;z<H;z++)svg.push(polygon([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],'#e7d9ec'));
  for(let x=0;x<L;x++)for(let y=0;y<W;y++)svg.push(polygon([[x,y,H],[x+1,y,H],[x+1,y+1,H],[x,y+1,H]],'#d5e5cd'));
  svg.push('<g font-size="14" font-family="system-ui,sans-serif" fill="#594864" font-weight="600">'+label(44+12*L,245,L+' cm')+label(44+24*L+7*W+10,225-5*W+7,W+' cm','start')+label(35,225-12*H,H+' cm','end')+'</g>');
  get('shape').innerHTML=svg.join('');
  get('svg').setAttribute('aria-label','Rectangular prism of unit cubes, length '+L+' centimetres, width '+W+' centimetres, height '+H+' centimetres. Volume '+area*H+' cubic centimetres.');
 }
 for(const input of [l,w,h]){input.addEventListener('input',update);input.addEventListener('change',update)}
 update();
})();
