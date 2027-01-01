(()=>{
 const member=new URLSearchParams(location.search).get('classroom');
 if(!member)return;
 for(const a of document.querySelectorAll('a[data-vm-y11-notes-route]')){
  const url=new URL(a.getAttribute('href'),document.baseURI);
  if(url.origin!==location.origin)continue;
  url.searchParams.set('classroom',member);a.href=url.href;
 }
})();
