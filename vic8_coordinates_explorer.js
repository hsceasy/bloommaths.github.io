(() => {
 const root=document.getElementById('coordinate-explorer');
 if(!root)return;
 const fields=['ax','ay','az','bx','by','bz'].map(id=>root.querySelector('#coord-'+id));
 const angle=root.querySelector('#coord-angle'),screen=root.querySelector('#coord-view'),caption=root.querySelector('#coord-caption');
 const colors=['#78569a','#a65578','#4d8266'];
 const clamp=v=>Math.max(-4,Math.min(4,Math.round(Number(v)||0)));
 const value=()=>fields.map(f=>clamp(f.value));
 const init=[2,1,0,2,1,4];
 const line=(a,b,color,width=1.4,dash=false)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="5 4"':''}/>`;
 const label=(x,y,t,color='#4e3c58',size=12)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="600">${t}</text>`;
 const render=()=>{
  const v=value(),A=v.slice(0,3),B=v.slice(3,6),theta=Number(angle.value)*Math.PI/180,scale=25;
  const project=([x,y,z])=>[240+scale*(x*Math.cos(theta)-y*Math.sin(theta)),205+scale*(.50*(x*Math.sin(theta)+y*Math.cos(theta))-z)];
  let body='<rect x="1" y="1" width="478" height="398" rx="14" fill="#fffdf8" stroke="#e6dce9"/>';
  for(let i=-4;i<=4;i++)if(i!==0)body+=line(project([i,-4,0]),project([i,4,0]),'#e5dce9',.7)+line(project([-4,i,0]),project([4,i,0]),'#e5dce9',.7);
  for(let j=0;j<3;j++){
   const a=[0,0,0],b=[0,0,0];a[j]=-4;b[j]=4.55;
   const p=project(a),q=project(b),m=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/m,dy=(q[1]-p[1])/m;
   body+=line(p,q,colors[j],2.2)+`<path d="M${q[0]-8*dx+4*dy} ${q[1]-8*dy-4*dx}L${q[0]} ${q[1]}L${q[0]-8*dx-4*dy} ${q[1]-8*dy+4*dx}" stroke="${colors[j]}" fill="none"/>`;
   for(let i=-4;i<=4;i++)if(i!==0){const a=[0,0,0];a[j]=i;const [x,y]=project(a);body+=line([x-3*dy,y+3*dx],[x+3*dy,y-3*dx],colors[j],1);if(Math.abs(i)%2===0)body+=label(x+(j===2?12:8*(-dy)),y+(j===2?4:12),i,colors[j],10);}
   body+=label(q[0]+14*dx,q[1]+14*dy+4,'xyz'[j],colors[j],14);
  }
  body+=label(246,218,'O','#4e3c58',11);
  for(const [i,p] of [A,B].entries()){
   const seg=[[0,0,0],[p[0],0,0],[p[0],p[1],0],p],col=i?'#a65578':'#78569a';
   for(let j=0;j<3;j++)if(seg[j].some((v,k)=>v!==seg[j+1][k]))body+=line(project(seg[j]),project(seg[j+1]),col,1.7,true);
   const [x,y]=project(p);body+=`<circle cx="${x}" cy="${y}" r="6" fill="${col}" stroke="#fffdf8" stroke-width="1.5"/>`+label(x+(i?13:-13),y-11,i?'B':'A',col,14);
  }
  screen.innerHTML=`<svg role="img" aria-label="Interactive three-dimensional graph, point A at (${A.join(', ')}) and point B at (${B.join(', ')})" viewBox="0 0 480 400" style="width:100%;max-width:480px;height:auto;display:block;margin:auto">${body}</svg>`;
  const dif=B.map((b,i)=>b-A[i]),same=dif.filter(d=>d===0).length;
  caption.textContent=`A = (${A.join(', ')}), B = (${B.join(', ')}). Movement A → B: (${dif.join(', ')}).`+(same===2?` They are ${Math.max(...dif.map(Math.abs))} units apart along the ${'xyz'[dif.findIndex(d=>d!==0)]}-axis.`:same===3?' The points coincide.':'');
 };
 for(const f of fields){f.addEventListener('input',render);f.addEventListener('change',()=>{f.value=clamp(f.value);render()})}
 angle.addEventListener('input',render);
 root.querySelector('#coord-reset').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=init[i]);angle.value=45;render()});
 render();
})();
