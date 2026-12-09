// Display-only formatting: never interpret question content as HTML.
export function formatMath(node, value) {
 const text=String(value??'');
 node.replaceChildren();
 const pattern=/\\\(\\frac\{([+-]?\d+)\}\{(\d+)\}\\\)|(?<![\w/.:])([+-]?\d+)\/(\d+)(?![\w/.:])|(?<=[\w)])\^\(?([+-]?\d+)\)?(?![\d.])/gu;
 let end=0;
 for(const m of text.matchAll(pattern)){
  node.append(document.createTextNode(text.slice(end,m.index)));
  if(m[5]!==undefined){const sup=document.createElement('sup');sup.textContent=m[5];node.append(sup);}
  else {const frac=document.createElement('span');frac.style.cssText='display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.15;margin:0 .12em;white-space:nowrap';const n=document.createElement('span'),d=document.createElement('span');n.textContent=m[1]??m[3];d.textContent=m[2]??m[4];n.style.cssText='border-bottom:1px solid currentColor;padding:0 .12em';d.style.padding='0 .12em';frac.setAttribute('role','math');frac.setAttribute('aria-label',`${n.textContent} over ${d.textContent}`);frac.append(n,d);node.append(frac);}
  end=m.index+m[0].length;
 }
 node.append(document.createTextNode(text.slice(end)));return node;
}
export function mathElement(tag,text){return formatMath(document.createElement(tag),text);}

// Only same-site raster assets in the classroom visual directory.
export function visualElement(visual){
 const box=document.createElement('div');
 if(visual==null)return box;
 if(visual.type!=='image'||typeof visual.path!=='string'||!/^classroom\/visuals\/[a-zA-Z0-9_-]+\.(png|webp|jpg)$/.test(visual.path)||typeof visual.alt!=='string'||!visual.alt.trim()){
  box.textContent='Diagram unavailable. Please tell your teacher.';return box;
 }
 const img=document.createElement('img');img.alt=visual.alt;img.style.cssText='display:block;max-width:100%;height:auto;max-height:480px;object-fit:contain;margin:12px auto';
 img.addEventListener('error',()=>{box.textContent='Diagram could not load. Please tell your teacher.';},{once:true});
 img.src=new URL('./'+visual.path.slice('classroom/'.length),import.meta.url).href;box.append(img);return box;
}
