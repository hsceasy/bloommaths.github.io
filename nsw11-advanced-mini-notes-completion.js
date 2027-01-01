(()=>{
 const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content;
 const key=meta('viorosa-notes-key'),kind=meta('viorosa-notes-kind'),pos=meta('viorosa-notes-index');
 const box=document.querySelector('#p0 .classroom-lesson-anchor + input[type=checkbox]');
 if(!key||!box||!['object','indices','bool-array'].includes(kind)||pos==null)return;
 const i=kind==='object'?pos:Number(pos);
 if(kind!=='object'&&(!Number.isInteger(i)||i<0))return;
 function read(){
  try{const v=JSON.parse(localStorage.getItem(key)|| (kind==='object'?'{}':'[]'));
   if(kind==='object')return v&&typeof v==='object'&&!Array.isArray(v)?v:{};
   return Array.isArray(v)?v:[];
  }catch{return kind==='object'?{}:[]}
 }
 function checked(v){return kind==='indices'?v.includes(i):v[i]===true}
 function render(){
  const complete=document.querySelector('.vm-y11-complete-feedback');
  if(complete)complete.hidden=!box.checked;
  const status=document.querySelector('#p0 .vm-section-status');
  if(status)status.textContent=box.checked?'✓ Complete':'';
 }
 box.checked=checked(read());render();
 box.addEventListener('change',()=>{
  // Update one value, not every checkbox in the legacy group. Online completion
  // is independently scoped to the selected classroom and never changes anonymous history.
  if(!box.dataset.classroomConnected){
    let v=read();
    if(kind==='indices'){v=v.filter(n=>n!==i);if(box.checked)v.push(i);v.sort((a,b)=>a-b)}
    else if(kind==='bool-array'){while(v.length<=i)v.push(false);v[i]=box.checked}
    else v[i]=box.checked;
    try{localStorage.setItem(key,JSON.stringify(v))}catch{}
  }
  render();
 });
 box.addEventListener('vm-classroom-progress',render);
 window.addEventListener('storage',e=>{if(e.key===key&&!box.dataset.classroomConnected){box.checked=checked(read());render()}});
})();
