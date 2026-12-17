/* A deliberately limited pseudocode interpreter; never executes JavaScript. */
function runPracticeCode(source){
 const fail=msg=>{throw new Error(msg)};
 if(source.length>4000)fail('Keep your program under 4,000 characters.');
 const lines=source.split(/\r?\n/).map((s,i)=>({s:s.trim(),i:i+1})).filter(x=>x.s);
 if(lines.length>160)fail('Keep your program to 160 lines or fewer.');
 let pos=0,steps=0;const vars=new Map(),output=[],trace=[];
 const finite=x=>{if(!Number.isFinite(x)||Math.abs(x)>1e9)fail('Number is too large or undefined. Check your arithmetic.');return x===0?0:x};
 function expr(raw){
  const s=raw.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/'),t=s.match(/(?:\d+(?:\.\d+)?|\.\d+)|[A-Za-z_][A-Za-z0-9_]*|[()+\-*/]/g)||[];
  if(t.join('')!==s.replace(/\s/g,'')||!t.length)fail('Invalid arithmetic: '+raw);
  let j=0;
  function atom(depth=0){if(depth>40)fail('Too many nested expressions.');let a=t[j++];if(a==='('){let v=sum(depth+1);if(t[j++]!==')')fail('Missing closing parenthesis.');return v}if(a==='-'||a==='+')return finite((a==='-'?-1:1)*atom(depth+1));if(a&&/^\d|^\./.test(a))return finite(Number(a));if(a&&a.toUpperCase()==='ABS'&&t[j]==='('){j++;const v=sum(depth+1);if(t[j++]!==')')fail('Missing closing parenthesis after ABS.');return finite(Math.abs(v))}if(a&&/^[A-Za-z_]/.test(a)){if(!vars.has(a))fail('Variable '+a+' has not been set.');return vars.get(a)}fail('Expected a number, variable or expression.')}
  function product(d){let v=atom(d);while(t[j]==='*'||t[j]==='/'||t[j]?.toUpperCase()==='MOD'){let op=t[j++].toUpperCase(),b=atom(d);if(op==='/'&&b===0)fail('Cannot divide by zero.');if(op==='MOD'){if(!Number.isInteger(v)||!Number.isInteger(b)||b<=0)fail('MOD needs whole-number operands and a positive divisor.');v=finite(((v%b)+b)%b)}else v=finite(op==='*'?v*b:v/b)}return v}
  function sum(d){let v=product(d);while(t[j]==='+'||t[j]==='-'){let op=t[j++],b=product(d);v=finite(op==='+'?v+b:v-b)}return v}
  const v=sum(0);if(j!==t.length)fail('Unexpected part of expression: '+t.slice(j).join(' '));return v
 }
 function condition(raw){const m=raw.match(/^(.+?)\s*(>=|<=|!=|==|≥|≤|≠|=|>|<)\s*(.+)$/);if(!m)fail('Use a comparison such as x ≥ 5.');const a=expr(m[1]),b=expr(m[3]);switch(m[2]){case '>':return a>b;case '<':return a<b;case '≥':case '>=':return a>=b;case '≤':case '<=':return a<=b;case '≠':case '!=':return a!==b;default:return a===b}}

 function literalList(raw,arity){
  let s=raw.trim().replace(/−/g,'-');
  if(!s.startsWith('[')||!s.endsWith(']'))fail('FOR EACH requires a list in square brackets.');
  s=s.slice(1,-1).trim();if(!s)return [];
  const number='[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
  const num=new RegExp('^'+number+'$');
  const read=t=>{t=t.trim();if(!num.test(t))fail('Lists must contain literal numbers.');return finite(Number(t))};
  let entries;
  if(arity===1)entries=s.split(',').map(t=>[read(t)]);
  else{
   const pair='\\(\\s*'+number+'\\s*,\\s*'+number+'\\s*\\)';
   if(!new RegExp('^'+pair+'(?:\\s*,\\s*'+pair+')*$').test(s))fail('Use pairs such as [(1, 4), (2, 7)].');
   entries=[...s.matchAll(new RegExp(pair,'g'))].map(v=>v[0].slice(1,-1).split(',').map(read));
  }
  if(entries.length>100)fail('A list can contain at most 100 entries.');return entries;
 }
 function block(stops=[],depth=0){
  if(depth>16)fail('Too many nested blocks.');const nodes=[];
  while(pos<lines.length){
   const {s,i}=lines[pos],u=s.toUpperCase();
   if(stops.includes(u))return nodes;
   pos++;let m,node={i};
   if((m=s.match(/^REPEAT\s+(.+?)\s+TIMES$/i))){node={...node,k:'repeat',x:m[1],body:block(['END REPEAT'],depth+1)};if(lines[pos]?.s.toUpperCase()!=='END REPEAT')fail('Line '+i+': missing END REPEAT.');pos++}
   else if((m=s.match(/^FOR EACH\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*,\s*([A-Za-z_][A-Za-z0-9_]*))?\s+IN\s+(\[.*\])$/i))){
    const names=m[2]?[m[1],m[2]]:[m[1]];if(names.length===2&&names[0]===names[1])fail('Use two different variables for a pair.');
    node={...node,k:'foreach',names,values:literalList(m[3],names.length),body:block(['END FOR'],depth+1)};
    if(lines[pos]?.s.toUpperCase()!=='END FOR')fail('Line '+i+': missing END FOR.');pos++;
   }
   else if((m=s.match(/^IF\s+(.+?)(?:\s+THEN)?$/i))){node={...node,k:'if',x:m[1],body:block(['ELSE','END IF'],depth+1),other:[]};if(lines[pos]?.s.toUpperCase()==='ELSE'){pos++;node.other=block(['END IF'],depth+1)}if(lines[pos]?.s.toUpperCase()!=='END IF')fail('Line '+i+': missing END IF.');pos++}
   else if((m=s.match(/^WHILE\s+(.+)$/i))){node={...node,k:'while',x:m[1].replace(/\s+DO$/i,''),body:block(['END WHILE'],depth+1)};if(lines[pos]?.s.toUpperCase()!=='END WHILE')fail('Line '+i+': missing END WHILE.');pos++}
   else if((m=s.match(/^OUTPUT\s+(.+)$/i)))node={...node,k:'output',x:m[1]};
   else if((m=s.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(?:←|<-)\s*(.+)$/)))node={...node,k:'assign',name:m[1],x:m[2]};
   else fail('Line '+i+': instruction not recognised. Check the supported instructions.');
   nodes.push(node);
  }
  return nodes
 }
 const tick=()=>{if(++steps>600)fail('Program stopped at the step limit. Check whether your loop can finish.')};
 const fmt=n=>String(Number(n.toPrecision(12)));
 function execute(nodes){
  for(const n of nodes){
   tick();
   if(n.k==='assign'){const v=expr(n.x);vars.set(n.name,v);trace.push('Line '+n.i+': '+n.name+' = '+fmt(v))}
   else if(n.k==='output'){if(output.length>=100)fail('The program produced too many outputs.');const label=n.x.match(/^"([^"\r\n]{1,80})"$/);const v=label?label[1]:fmt(expr(n.x));output.push(v);trace.push('Line '+n.i+': OUTPUT '+v)}
   else if(n.k==='repeat'){const count=expr(n.x);if(!Number.isInteger(count)||count<0||count>100)fail('REPEAT needs a whole number from 0 to 100.');for(let i=0;i<count;i++){tick();execute(n.body)}}
   else if(n.k==='foreach'){for(const values of n.values){tick();n.names.forEach((name,i)=>vars.set(name,values[i]));trace.push('Line '+n.i+': '+n.names.map((name,i)=>name+' = '+fmt(values[i])).join(', '));execute(n.body)}}
   else if(n.k==='if')execute(condition(n.x)?n.body:n.other);
   else if(n.k==='while'){while(condition(n.x)){tick();execute(n.body)}}
  }
 }
 execute(block());return {output,trace}
}
/* Isolated lesson activities; none changes student progress or runs outside the page. */
for(const box of document.querySelectorAll('.vm-code-runner')){
 const source=box.querySelector('[data-code-source]'),status=box.querySelector('[data-code-status]'),output=box.querySelector('[data-code-output]'),trace=box.querySelector('.vm-code-trace'),list=box.querySelector('[data-code-trace]');
 const clear=()=>{output.hidden=true;output.textContent='';trace.hidden=true;trace.open=false;list.replaceChildren()};
 box.querySelector('[data-code-run]').addEventListener('click',()=>{clear();try{const result=runPracticeCode(source.value);status.textContent=result.output.length?'Program finished.':'Program finished without an OUTPUT instruction.';output.textContent=result.output.join('\n');output.hidden=!result.output.length;for(const step of result.trace){const li=document.createElement('li');li.textContent=step;list.append(li)}trace.hidden=!result.trace.length}catch(err){status.textContent=err.message}});
 box.querySelector('[data-code-reset]').addEventListener('click',()=>{source.value=source.defaultValue;clear();status.textContent='Example reset. Run the code to see the output.'});
}
