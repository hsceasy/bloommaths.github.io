(()=>{'use strict';
const key='viorosa:topic-bloom:v1:'+location.pathname.split('/').pop();
let state={};try{state=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const pct=x=>Math.max(0,Math.min(100,Math.round(Number(x)||0)));
const panel=document.createElement('div');panel.className='ca-topic-blooms';panel.setAttribute('aria-label','Topic progress');
const hero=document.querySelector('header.hero');hero.after(panel);
function flower(p,rose){const color=rose?'#d99aab':'#b9a0ce',height=12+p*.46,y=76-height;return `<svg viewBox="0 0 64 86" aria-hidden="true"><ellipse cx="32" cy="78" rx="14" ry="3" fill="#e6dccc"/>${p===0?'<ellipse cx="32" cy="75" rx="5" ry="3" fill="#bba48d"/>':`<path d="M32 76 Q27 54 32 ${y}" fill="none" stroke="#78936c" stroke-width="2"/><path d="M31 68 Q12 55 16 64 Q23 72 31 68" fill="#a2b38c"/><g transform="translate(32 ${y}) scale(${.25+.75*p/100})">${Array.from({length:rose?5:6},(_,i)=>`<ellipse cy="-8" rx="5" ry="9" transform="rotate(${i*360/(rose?5:6)})" fill="${color}"/>`).join('')}<circle r="4" fill="#e5bf69"/></g>`}</svg>`}
function draw(){const knowledge=pct(state.skills),confidence=pct((pct(state.diagnostic)+pct(state.test))/2);panel.innerHTML=[[knowledge,true,'Knowledge'],[confidence,false,'Confidence']].map(([p,r,label])=>`<div class="ca-topic-bloom" role="img" aria-label="${label}: ${p}%">${flower(p,r)}<span>${label} · ${p}%</span></div>`).join('')}
window.caTopicBloom={record(source,n,total){if(!['skills','diagnostic','test'].includes(source)||!Number.isFinite(n)||!Number.isFinite(total)||total<=0)return;state[source]=Math.max(pct(state[source]),pct(100*n/total));try{localStorage.setItem(key,JSON.stringify(state))}catch{}draw()}};
draw();})();
