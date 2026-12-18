(() => {
 const byId=k=>document.getElementById('coordinate-explorer-'+k);
 const x=byId('x'),y=byId('y'),choice=byId('rule');
 if(!x||!y||!choice)return;
 const rules={
  ccw:{move:(x,y)=>[-y,x],label:'(x, y) → (−y, x)'},
  cw:{move:(x,y)=>[y,-x],label:'(x, y) → (y, −x)'},
  half:{move:(x,y)=>[-x,-y],label:'(x, y) → (−x, −y)'},
  tx:{move:(x,y)=>[x+2,y-1],label:'(x, y) → (x + 2, y − 1)'},
  rx:{move:(x,y)=>[x,-y],label:'(x, y) → (x, −y)'},
  ry:{move:(x,y)=>[-x,y],label:'(x, y) → (−x, y)'}
 };
 const pos=(a,b)=>[160+21*a,160-21*b];
 const set=(node,attrs)=>Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));
 const fmt=n=>String(n).replace('-','−');
 const labelPos=(a,b)=>{const [px,py]=pos(a,b),left=a>=-1.5&&a<0;return {x:px+(left?-7:7),y:py+(b>=-1&&b<0?15:-7),'text-anchor':left?'end':'start'}};
 const pair=(a,b)=>'('+fmt(a)+', '+fmt(b)+')';
 function update(){
  const a=Number(x.value),b=Number(y.value),rule=rules[choice.value]||rules.ccw,[c,d]=rule.move(a,b);
  byId('x-value').textContent=fmt(a);byId('y-value').textContent=fmt(b);
  const [px,py]=pos(a,b),[qx,qy]=pos(c,d),same=px===qx&&py===qy;
  set(byId('p'),{cx:px,cy:py});
  set(byId('image'),{cx:qx,cy:qy,visibility:same?'hidden':'visible'});
  set(byId('p-label'),labelPos(a,b));byId('p-label').textContent=same?'P = P′':'P';
  set(byId('image-label'),{...labelPos(c,d),visibility:same?'hidden':'visible'});
  set(byId('join'),{d:'M'+px+' '+py+' L'+qx+' '+qy,visibility:same?'hidden':'visible'});
  byId('plot').setAttribute('aria-label','P at '+pair(a,b)+'; image P prime at '+pair(c,d));
  byId('result').textContent='P'+pair(a,b)+' → P′'+pair(c,d)+'. Rule: '+rule.label+'.'+(same?' This point stays fixed.':'');
 }
 for(const input of [x,y,choice]){input.addEventListener('input',update);input.addEventListener('change',update)}
 update();
})();
