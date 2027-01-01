(()=> {
  const params=new URLSearchParams(location.search);
  const member=params.get('classroom');
  // Preserve an explicitly selected classroom only on internal course links.
  if(member){
    for(const a of document.querySelectorAll('a[data-vm-notes-route]')){
      const url=new URL(a.getAttribute('href'),document.baseURI);
      if(url.origin!==location.origin) continue;
      url.searchParams.set('classroom',member);
      a.href=url.href;
    }
  }
  if(!/^year12_advanced_.*_hub\.html$/.test(location.pathname.split('/').pop()))return;
  const panels={notes:'p0',diagnostic:'p1',skills:'p2',exam:'p5'};
  const view=params.get('view');
  if(!Object.hasOwn(panels,view))return;
  const panel=document.getElementById(panels[view]);
  const button=document.querySelector('button[data-panel="'+panels[view]+'"]');
  if(panel?.hidden&&button)button.click();
})();
