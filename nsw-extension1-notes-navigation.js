(() => {
 const params=new URLSearchParams(location.search),member=params.get('classroom');
 if(member)for(const a of document.querySelectorAll('a[data-vm-ext1-route]')){
  const url=new URL(a.getAttribute('href'),document.baseURI);
  if(url.origin!==location.origin)continue;
  url.searchParams.set('classroom',member);a.href=url.href;
 }
 if(!/^year(?:11|12)_extension1_[a-z-]+_hub\.html$/.test(location.pathname.split('/').pop()))return;
 const open=panel=>{
  const b=document.querySelector('button[data-panel="'+panel+'"]');
  if(b&&b.getAttribute('aria-pressed')!=='true')b.click();
 };
 const panel={notes:'p0',diagnostic:'p1',skills:'p2',exam:'p5'}[params.get('view')];
 if(panel)open(panel);
 function openHash(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target?.classList.contains('classroom-lesson-anchor'))return;
  open('p0');
  for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
 }
 openHash();window.addEventListener('hashchange',openHash);
 // Keep the original numeric "done" array synchronized after back/forward cache navigation.
 // Online classroom mode is handled by its existing authenticated progress module.
 const key=document.querySelector('meta[name="viorosa-notes-key"]')?.content;
 function refreshLocal(){
  if(!key||member)return;
  try {
   if(localStorage.getItem('sb-srzfbojjtrbmflhsgczt-auth-token'))return;
   const a=JSON.parse(localStorage.getItem(key)||'[]');
   if(!Array.isArray(a))return;
   for(const c of document.querySelectorAll('#p0 .ext-complete[data-i]')){
    c.checked=a.includes(Number(c.dataset.i));
    const f=c.closest('details')?.querySelector('.vm-lesson-flower');if(f)f.hidden=!c.checked;
   }
  }catch{}
 }
 window.addEventListener('pageshow',refreshLocal);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refreshLocal()});
})();
