/* Keep native topic panels and assigned classroom workflows intact. */
(()=> {
 const script=document.currentScript||[...document.scripts].find(x=>x.dataset.diagnostic);
 const dest=script?.dataset.diagnostic;if(!dest)return;
 const params=new URLSearchParams(location.search);
 const legacy=params.has('legacyDiagnostic')||params.has('classroom');
 const diagButton=()=>[...document.querySelectorAll('button')].find(b=>/^Diagnostic Test$/i.test(b.textContent.trim()));
 const skillButton=()=>[...document.querySelectorAll('button')].find(b=>/^Skills? (?:Quiz|Practice)$/i.test(b.textContent.trim()));
 const navigate=()=>location.assign(dest);
 // Native buttons continue to operate normally for classroom and legacy routes.
 if(!legacy){
  document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b&&b===diagButton()){ev.preventDefault();ev.stopImmediatePropagation();navigate()}},true);
  if(params.get('view')==='diagnostic')navigate();
 }
 if(legacy&&params.get('view')==='diagnostic'){const open=()=>diagButton()?.click();if(document.readyState==='complete')open();else window.addEventListener('load',open,{once:true});}
 if(params.has('seniorPractice')){
  const open=()=>{const b=skillButton();if(b)b.click();const requested=params.get('seniorPractice').toLowerCase();
   const panel=b&&(document.getElementById(b.getAttribute('aria-controls')||b.dataset.panel)||document.querySelector('section:not([hidden])'));
   if(!panel)return;
   for(const sel of panel.querySelectorAll('select')){const opts=[...sel.options];const exact=opts.find(o=>o.textContent.trim().toLowerCase()===requested);if(exact){sel.value=exact.value;sel.dispatchEvent(new Event('change',{bubbles:true}));break}}
   panel.scrollIntoView({block:'start'});
  };if(document.readyState==='complete')open();else window.addEventListener('load',open,{once:true});
 }
})();
