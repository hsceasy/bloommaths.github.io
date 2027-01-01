(()=>{
  const key=document.querySelector('meta[name="viorosa-notes-key"]')?.content;
  const box=document.querySelector('#p0 input[type=checkbox][data-lesson]');
  if(!key||!box)return;
  const number=String(box.dataset.lesson);
  function read(){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(v)?v.map(String):[])}catch{return new Set()}}
  function flower(){const f=box.closest('details')?.querySelector('summary .vm-lesson-flower');if(f)f.toggleAttribute('hidden',!box.checked)}
  box.checked=read().has(number);
  flower();
  box.addEventListener('change',()=>{
    // Read/modify the full existing topic state; do not erase sibling lessons.
    if(!box.dataset.classroomConnected){
      const done=read();if(box.checked)done.add(number);else done.delete(number);
      try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}
    }
    flower();
  });
  box.addEventListener('vm-classroom-progress',flower);
  window.addEventListener('storage',e=>{if(e.key===key&&!box.dataset.classroomConnected){box.checked=read().has(number);flower()}});
})();
