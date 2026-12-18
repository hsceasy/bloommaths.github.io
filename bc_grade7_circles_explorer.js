(() => {
 const get=k=>document.getElementById('circle-explorer-'+k);
 const input=get('input');
 if(!input)return;
 function update(){
  const r=Number(input.value),d=r*2,px=13*r;
  get('radius').textContent=r+' cm';
  get('diameter').textContent=d+' cm';
  get('circumference').textContent=d+'π cm ≈ '+(Math.PI*d).toFixed(2)+' cm';
  get('area').textContent=r*r+'π cm² ≈ '+(Math.PI*r*r).toFixed(2)+' cm²';
  get('circle').setAttribute('r',String(px));
  get('diameter-line').setAttribute('d','M'+(160-px)+' 125 H'+(160+px));
  get('radius-line').setAttribute('d','M160 125 V'+(125-px));
  get('radius-label').setAttribute('y',String(125-px/2-5));
  get('radius-label').textContent='r = '+r+' cm';
  get('diameter-label').textContent='d = '+d+' cm';
  get('diameter-label').setAttribute('y',String(125+Math.min(px+17,22)));
  get('svg').setAttribute('aria-label','Circle with radius '+r+' centimetres and diameter '+d+' centimetres');
 }
 input.addEventListener('input',update);
 input.addEventListener('change',update);
 update();
})();
