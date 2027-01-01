import {groupNumeral,groupNumbers} from './assessment-number-format.js?v=20261228-advanced-final1';
// Small, bounded TeX-to-MathML renderer for the notation used in the authored
// Viorosa question bank. No HTML injection, remote scripts or eval.
const NS='http://www.w3.org/1998/Math/MathML';
const commands={pi:'π',theta:'θ',Delta:'Δ',infty:'∞',le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',times:'×',cdot:'·',div:'÷',pm:'±',Rightarrow:'⇒',to:'→',perp:'⊥',approx:'≈',cup:'∪',cap:'∩',circ:'°',prime:'′',sin:'sin',cos:'cos',tan:'tan',sec:'sec',csc:'csc',cot:'cot',log:'log',ln:'ln',lim:'lim'};
const funcs=new Set(['sin','cos','tan','sec','csc','cot','log','ln','lim']);
function m(tag,text){const n=document.createElementNS(NS,tag);if(text!==undefined)n.textContent=text;return n;}
function branch(tag,...children){const n=m(tag);n.append(...children);return n;}
export function toMathML(tex){
 if(typeof document.createElementNS!=='function')return null;
 let i=0,steps=0,depth=0;
 const original=String(tex);if(original.length>12000)return null;
 // Some older authored TeX used a literal slash rather than \frac.
 // Rewrite the unambiguous slash notation actually used in the bank, including
 // powers, log arguments and parenthesised numerators, without changing values.
 const src=original
   .replace(/\\ln\s*7\s*\/\s*\\ln\s*4/g,'\\frac{\\ln 7}{\\ln 4}')
   .replace(/\\ln\s*7\s*\/\s*\(2\s*\\ln\s*2\)/g,'\\frac{\\ln 7}{2\\ln 2}')
   .replace(/(\d+)\s*\/\s*(\\(?:sin|cos|tan)\s*\d+\^\\circ)/g,(_,n,d)=>'\\frac{'+n+'}{'+d+'}')
   .replace(/(\([^(){}]*\)(?:\^\{[^{}]*\}|\^\d+)?)\s*\/\s*(\d+)(?!\d)/g,(_,n,d)=>'\\frac{'+n+'}{'+d+'}')
   .replace(/(?<![\p{L}\d\\^])([+-]?\d+|[xyztabrpθπ])\s*\/\s*(\d+)(?!\d)/gu,(_,n,d)=>'\\frac{'+n+'}{'+d+'}');
 const tag=(c)=>/^[0-9.]+$/.test(c)?'mn':/^[A-Za-zα-ωΑ-Ω]$/.test(c)?'mi':'mo';
 function ws(){while(/\s/.test(src[i]||'')&&i<src.length)i++;}
 function literalGroup(){ws();if(src[i]!=='{')return src[i++]||'';let start=++i,level=1;while(i<src.length&&level){if(src[i]==='{')level++;if(src[i]==='}')level--;i++;}return src.slice(start,level?i:i-1);}
 function arg(){ws();if(src[i]==='{'){i++;return seq('}');}if(/[0-9]/.test(src[i]||''))return m('mn',src[i++]);return atom()||m('mtext','');}
 function subparse(t){const tree=toMathML(t);return tree?.firstElementChild||m('mtext',t);}
 function cases(){
  const marker='\\end{cases}',end=src.indexOf(marker,i);if(end<0)return m('mtext','cases');
  const content=src.slice(i,end);i=end+marker.length;
  const table=m('mtable');table.setAttribute('columnalign','left left');
  for(const row of content.split(/\\\\/).slice(0,30)){
   const tr=m('mtr');for(const cell of row.split('&').slice(0,4))tr.append(branch('mtd',subparse(cell)));table.append(tr);
  }
  return branch('mrow',m('mo','{'),table);
 }
 function atom(){
  ws();if(i>=src.length)return null;if(++steps>20000)throw Error('Math expression too long');
  const c=src[i++];
  if(c==='{')return seq('}');
  if(c==='\\'){
   const match=src.slice(i).match(/^[A-Za-z]+/);let op=match?match[0]:src[i++]||'';if(match)i+=op.length;
   if(['frac','dfrac','tfrac'].includes(op))return branch('mfrac',arg(),arg());
   if(op==='sqrt'){
    ws();if(src[i]==='['){i++;const index=seq(']');return branch('mroot',arg(),index);}return branch('msqrt',arg());
   }
   if(op==='text')return m('mtext',groupNumbers(literalGroup()));
   if(op==='mathbb'){const t=literalGroup();return m('mi',({R:'ℝ',N:'ℕ',Z:'ℤ',Q:'ℚ'})[t]||t);}
   if(op==='begin'){const env=literalGroup();return env==='cases'?cases():m('mtext',env);}
   if(op==='left'||op==='right'){ws();if(src[i]==='.'){i++;return m('mrow');}return atom();}
   if(op==='quad'||op===','||op===';'||op===' '||op==='!'){const space=m('mspace');space.setAttribute('width',op==='quad'?'1em':'.2em');return space;}
   if(op in commands){const n=m(funcs.has(op)?'mi':'mo',commands[op]);if(funcs.has(op))n.setAttribute('mathvariant','normal');return n;}
   if(op==='{'||op==='}'||op==='|'||op==='%')return m('mo',op);
   return m('mtext','\\'+op);
  }
  // Join adjacent digits, but never swallow a superscript or subscript.
  if(/[0-9]/.test(c)){const match=src.slice(i).match(/^[0-9.]*/)[0];i+=match.length;return m('mn',groupNumeral(c+match));}
  if(c==='-')return m('mo','−');
  return m(tag(c),c);
 }
 function seq(stop=''){
  if(++depth>64)throw Error('Math expression too deeply nested');
  const r=m('mrow');
  while(i<src.length){ws();if(i>=src.length)break;if(stop&&src[i]===stop){i++;break;}
   let a=atom();if(!a)break;ws();
   let sub=null,sup=null;
   for(let j=0;j<2&&(src[i]==='^'||src[i]==='_');j++){const op=src[i++];const value=arg();if(op==='^')sup=value;else sub=value;ws();}
   if(sub&&sup)a=branch('msubsup',a,sub,sup);else if(sub)a=branch('msub',a,sub);else if(sup)a=branch('msup',a,sup);
   r.append(a);
  }
  depth--;return r;
 }
 try{const math=m('math');math.setAttribute('display','inline');math.setAttribute('displaystyle','true');math.setAttribute('aria-label',original);math.append(seq());return math;}catch{return null;}
}
