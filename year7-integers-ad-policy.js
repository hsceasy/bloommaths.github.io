/* Prototype only: no ad provider, requests, cookies or visible slots. */
(()=>{ 'use strict'; const page=document.currentScript.dataset.page;
const limits=Object.freeze({hub:[2,1],notes:[3,2],lesson:[3,2]});
const limit=limits[page]||[0,0];
window.vmIntegersAdPolicy=Object.freeze({enabled:false,page,desktopLimit:limit[0],mobileLimit:limit[1],placements:Object.freeze(['after-introduction','desktop-sidebar','after-content'].slice(0,limit[0]))});
})();
