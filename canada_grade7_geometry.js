(()=>{'use strict';const d=JSON.parse(document.getElementById('algebra-data').textContent),h=document.querySelector('.growth-layout'),topic=h.dataset.topic,key='ca:geometry:'+h.dataset.province+':'+topic;let state={};try{state=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{};function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{};caGrowth.record(topic,1,50*((state.lessons||[]).length+(state.skills||[]).length)/d.groups.length);caGrowth.record(topic,0,50*(Number(!!state.diag)+Number(!!state.test)))}function add(k,i){state[k]=[...new Set([...(state[k]||[]),i])];save()}document.querySelectorAll('[data-lesson]').forEach(e=>{const i=+e.dataset.lesson;e.checked=(state.lessons||[]).includes(i);e.onchange=()=>{if(e.checked)add('lessons',i);else{state.lessons=(state.lessons||[]).filter(x=>x!==i);save()}}});function plain(html){const t=document.createElement('div');t.innerHTML=html;t.querySelectorAll('.frac').forEach(f=>f.replaceWith([...f.children].map(x=>x.textContent).join('/')));return t.textContent.trim()}const norm=s=>s.toLowerCase().trim().replace(/\s+/g,'').replace(/^x=/,'').replace(/−/g,'-');function equivalent(v,e,p){
 const clean=s=>String(s).toLowerCase().trim().replace(/−/g,'-').replace(/\s*([/:%,;$])\s*/g,'$1').replace(/\s+/g,' ');
 v=clean(v);e=clean(e);p=String(p);if(!v)return false;if(v===e)return true;
 const strict=/simplif|simplest|lowest terms|reduced form/i.test(p);
 const frac=s=>{let m=s.match(/^(-?)(?:(\d+) )?(\d+)\/(\d+)$/);if(!m||BigInt(m[4])===0n)return null;let d=BigInt(m[4]);return [(m[1]?-1n:1n)*(BigInt(m[2]||0)*d+BigInt(m[3])),d,!!m[2]]};
 let a=frac(v),b=frac(e);if(a&&b)return !strict&&a[2]===b[2]&&a[0]*b[1]===b[0]*a[1];
 const ratio=/^(\d+):(\d+)$/;a=v.match(ratio);b=e.match(ratio);if(a&&b)return !strict&&+a[2]>0&&+b[2]>0&&BigInt(a[1])*BigInt(b[2])===BigInt(b[1])*BigInt(a[2]);
 const quantity=/^([+-]?\$?|\$[+-]?)(\d+(?:\.\d*)?|\.\d+)(?:\s*([a-z%°][a-z0-9/%²³° ]*))?$/;
 a=v.match(quantity);b=e.match(quantity);if(a&&b){const sign=m=>m[1].includes('-')?-1:1;return a[1].includes('$')===b[1].includes('$')&&(a[3]||'')===(b[3]||'')&&sign(a)*Number(a[2])===sign(b)*Number(b[2]);}

 // Compare linear expressions symbolically; never evaluate student code.
 function symbolic(s){
 s=s.replace(/\s+/g,'').replace(/\bpi\b/g,'π').replace(/×/g,'*');
 if(s.length>120)return null;
 const m=s.match(/^([a-z])=(.+)$/);const lhs=m?m[1]:'';if(m)s=m[2];
 const u=s.match(/(cm²|cm³|mm²|mm³|m²|m³|cm|mm|km|m)$/);const unit=u?u[0]:'';if(u)s=s.slice(0,-unit.length);
 const t=s.match(/\d+(?:\.\d+)?|[a-zπ]|[()+*\-]/g)||[];if(t.join('')!==s)return null;
 let i=0;const add=(a,b,k=1)=>{let r={...a};for(const x in b)r[x]=(r[x]||0)+k*b[x];return r};
 const mul=(a,b)=>{let r={};for(const x in a)for(const y in b){if(x&&y)throw 0;const z=x||y;r[z]=(r[z]||0)+a[x]*b[y]}return r};
 function atom(){let x=t[i++];if(x==='-')return mul({'':-1},atom());if(x==='+')return atom();if(x==='('){let a=sum();if(t[i++]!==')')throw 0;return a}if(/^\d/.test(x||''))return {'':Number(x)};if(/^[a-zπ]$/.test(x||''))return {[x]:1};throw 0}
 function product(){let a=atom();while(i<t.length&&(t[i]==='*'||/^[a-zπ(]$/.test(t[i]))){if(t[i]==='*')i++;a=mul(a,atom())}return a}
 function sum(){let a=product();while(t[i]==='+'||t[i]==='-'){let k=t[i++]==='+'?1:-1;a=add(a,product(),k)}return a}
 try{let a=sum();if(i!==t.length||Object.values(a).some(x=>!Number.isFinite(x)))return null;return {a,lhs,unit}}catch{return null}
 }
 const sv=symbolic(v),se=symbolic(e);
 if(sv&&se&&sv.unit===se.unit&&sv.lhs===se.lhs&&/[a-zπ]/.test(e.replace(/(?:cm|mm|km|m)[²³]?$/,''))){
 const form=/expand|simplif|collect like|factor/i.test(p);
 const flat=s=>/^[+-]?(?:\d+(?:\.\d+)?\*?)?[a-zπ]?(?:[+-](?:\d+(?:\.\d+)?\*?)?[a-zπ]?)*$/.test(s.replace(/\s/g,''));
 if(!form||(!/factor/i.test(p)&&flat(v)&&flat(e)&&v.replace(/[^a-zπ]/g,'').length===e.replace(/[^a-zπ]/g,'').length&&v.replace(/\s/g,'').replace(/^[+-]/,'').split(/[+-]/).length===e.replace(/\s/g,'').replace(/^[+-]/,'').split(/[+-]/).length)){
 if([...new Set([...Object.keys(sv.a),...Object.keys(se.a)])].every(k=>Math.abs((sv.a[k]||0)-(se.a[k]||0))<1e-10))return true;
 }
 }
 const list=s=>{let a=s.match(/^\(?\s*([+-]?\d+(?:\.\d+)?(?:\s*[,;]\s*[+-]?\d+(?:\.\d+)?)+)\s*\)?$/);return a?a[1].split(/[,;]/).map(Number):null};
 const lv=list(v),le=list(e);if(lv&&le&&lv.length===le.length&&lv.every((x,i)=>x===le[i]))return true;
 return false;
}
function render(root,qs,done){if(root.closest("#activity2"))return window.caOneSkill(root,qs,done,equivalent,plain);if(root.id==='activity1')return caPagedDiagnostic(root,qs,done,equivalent,plain);root.replaceChildren();const f=document.createElement('form');const inputs=qs.map((q,i)=>{const box=document.createElement('div');box.className='fdp-question';const prompt=document.createElement('div');prompt.innerHTML=(i+1)+'. '+q.prompt;const assessment=root.id==='activity1'||root.id==='activity3';let a;if(assessment&&q.options){a=caChoice(q.options,plain,root.id==='activity1')}else{a=document.createElement(q.options?'select':'input');if(q.options){a.append(new Option('Choose an answer',''));q.options.forEach(v=>a.append(new Option(v,v)))}else{a.type='text';a.placeholder='Enter coordinates as (x, y); leave blank to skip';}}a.setAttribute('aria-label','Answer '+(i+1));box.append(prompt,a);f.append(box);return a});const b=document.createElement('button');b.textContent='Submit answers';f.append(b);root.append(f);f.onsubmit=e=>{e.preventDefault();if(b.disabled)return;let n=0;qs.forEach((q,i)=>{const a=inputs[i],v=norm(a.value),expected=norm(plain(q.answer));const ok=equivalent(a.value,plain(q.answer),plain(q.prompt));n+=+ok;if(!ok){try{window.caSaveMistake?.(q,a.value)}catch{}}a.disabled=true;const feedback=document.createElement('div');feedback.innerHTML=(ok?'<strong style="color:#23633d">Correct!</strong> ':'<strong style="color:#a32638">Incorrect</strong><br>Correct answer: '+q.answer+'. ')+q.solution;a.after(feedback)});b.disabled=true;const status=document.createElement('p');status.setAttribute('role','status');status.textContent=`Score: ${n}/${qs.length}. Compare equivalent answers with the worked solutions.`;f.append(status);if(root.id==='activity1'||inputs.every(a=>a.value.trim()))done(n,qs.length);const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.onclick=()=>render(root,qs,done);f.append(retry)}}render(document.getElementById('activity1'),d.diagnostic,(n,total)=>{state.diag=true;save()});d.groups.forEach((g,i)=>{const el=document.createElement('details'),s=document.createElement('summary'),body=document.createElement('div');s.textContent=g.title;el.append(s,body);document.getElementById('activity2').append(el);render(body,g.questions.slice(1,-1),(n,t)=>{if(n===t)add('skills',i)})});caBuildTest(document.getElementById('activity3'),d,()=>{state.test=true;save()},equivalent);})();
