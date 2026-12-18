(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const rate = byId('pattern-rate'), start = byId('pattern-start');
  if (!rate || !start) return;
  const ns = 'http://www.w3.org/2000/svg';
  function element(tag, attrs, text) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key,value]) => node.setAttribute(key, String(value)));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function ruleText(m,b) {
    const term = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : (m<0 ? '−'+Math.abs(m) : m)+'x';
    if (!term) return 'y = '+String(b).replace('-', '−');
    return 'y = '+term+(b===0 ? '' : b<0 ? ' − '+Math.abs(b) : ' + '+b);
  }
  function draw() {
    const m = Number(rate.value), b = Number(start.value);
    if (!Number.isInteger(m) || !Number.isInteger(b) || m < -3 || m > 3 || b < -2 || b > 8) return;
    const xs = [0,1,2,3,4], ys = xs.map(x => m*x+b);
    byId('pattern-rate-value').textContent = String(m).replace('-', '−');
    byId('pattern-start-value').textContent = String(b).replace('-', '−');
    byId('pattern-rule').textContent = ruleText(m,b);
    const px=x=>44+x*58, py=y=>246-(y+15)*6;
    const svg=element('svg',{viewBox:'0 0 310 270',role:'img','aria-label':'Discrete graph of '+ruleText(m,b)+'. Points: '+xs.map((x,i)=>'('+x+', '+ys[i]+')').join(', ')});
    const g=element('g',{'font-size':11,fill:'#493843'});
    for(let y=-15;y<=20;y+=5){
      g.append(element('path',{d:'M44 '+py(y)+' H276',stroke:y===0?'#776582':'#e3dce7','stroke-width':y===0?1.5:1}));
      g.append(element('text',{x:35,y:py(y)+4,'text-anchor':'end'},String(y).replace('-','−')));
    }
    xs.forEach(x=>{
      g.append(element('path',{d:'M'+px(x)+' 36 V246',stroke:x===0?'#776582':'#e3dce7','stroke-width':x===0?1.5:1}));
      g.append(element('text',{x:px(x),y:262,'text-anchor':'middle'},String(x)));
    });
    g.append(element('text',{x:289,y:262},'x'),element('text',{x:44,y:22,'text-anchor':'middle'},'y'));
    xs.forEach((x,i)=>g.append(element('circle',{cx:px(x),cy:py(ys[i]),r:5,fill:'#8c5b9c',stroke:'#fff9f3','stroke-width':1.2})));
    svg.append(g);byId('pattern-plot').replaceChildren(svg);
    const table=document.createElement('table');table.setAttribute('aria-label','Updated table of values');
    const body=document.createElement('tbody');
    [['x',xs],['y',ys]].forEach(([label,values])=>{
      const row=document.createElement('tr'),head=document.createElement('th');head.setAttribute('scope','row');head.textContent=label;row.append(head);
      values.forEach(value=>{const cell=document.createElement('td');cell.textContent=String(value).replace('-','−');row.append(cell)});body.append(row);
    });
    table.append(body);byId('pattern-values').replaceChildren(table);
  }
  rate.addEventListener('input',draw);start.addEventListener('input',draw);draw();
})();
