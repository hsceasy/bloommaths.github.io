import {toMathML} from './assessment-mathml.js?v=20261228-advanced-final1';
import {groupNumbers} from './assessment-number-format.js?v=20261228-advanced-final1';
// All formatting is display-only. Never interpret bank content as HTML.
const glyphs={'¼':[1,4],'½':[1,2],'¾':[3,4],'⅐':[1,7],'⅑':[1,9],'⅒':[1,10],'⅓':[1,3],'⅔':[2,3],'⅕':[1,5],'⅖':[2,5],'⅗':[3,5],'⅘':[4,5],'⅙':[1,6],'⅚':[5,6],'⅛':[1,8],'⅜':[3,8],'⅝':[5,8],'⅞':[7,8],'↉':[0,3]};
const fracGlyph=/[¼½¾⅐-⅞↉]/gu;
const superDigits='⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺';
const subDigits='₀₁₂₃₄₅₆₇₈₉₋₊';
const normalDigits='0123456789-+';
const scriptToNormal=(s,alphabet)=>[...s].map(c=>alphabet.includes(c)?normalDigits[alphabet.indexOf(c)]:c).join('');
const slash=/[/⁄∕]/g;
const knownUnit=/^(?:mm|cm|km|m|L|mL|l|ml|kg|g|mg|t|s|h|hr|hrs|min|ms|m²|m³|cm²|cm³|km²|km³|s²|h²|kmh|kWh|MW|W|J|kJ|N|Pa|USD|CAD|AUD|NZD|pages?|units?|people|students?|cents?|dollars?|second[s]?|minute[s]?|hour[s]?|day[s]?|week[s]?|month[s]?|year[s]?)$/;
const mathWord=/^(?:[a-zA-Zα-ωΑ-ΩπθΔ□]|[a-z]{1,3}|[A-Z]{1,2}|d[A-Za-zθ]|[0-9]*[a-zA-Zα-ωΑ-ΩπθΔ□]{1,4})[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]*$/u;
const func=/(?:sin|cos|tan|sec|csc|cot|ln|log)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]*$/;
const mathFuncRight=/^(?:sin|cos|tan|sec|csc|cot|ln|log)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]*[ \t]+(?:[−+-]?(?:\d+(?:\.\d+)?°?|[a-zA-Zα-ωΑ-Ωπθ]))(?![\p{L}\d])/u;
function balanced(text,i,dir){
 const end=dir===1?')':'(',start=dir===1?'(' : ')';let depth=0;
 for(let p=i;p>=0&&p<text.length&&Math.abs(p-i)<160;p+=dir){
  if(text[p]===start)depth++;else if(text[p]===end&&!--depth)return p;
  if(/[\n;=]/.test(text[p]))break;
 }
 return -1;
}
function leftOperand(text,end){
 let i=end;while(i>0&&/[ \t]/.test(text[i-1]))i--;const stop=i;
 if(i<=0)return null;
 const trig=text.slice(0,i).match(/(?:\b(?:\d+(?:\.\d+)?[ \t]+)?(?:sin|cos|tan|sec|csc|cot|ln|log)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]*[ \t]+[−+-]?(?:\d+(?:\.\d+)?°?|[a-zA-Zα-ωΑ-Ωπθ]))$/u);
 if(trig)return {start:i-trig[0].length,end:i,value:trig[0]};
 // An exponent belongs to its base, including an entire parenthesised group.
 const ex=text.slice(0,i).match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$|\^\(?[−+-]?\d+\)?$/u);
 if(ex)i-=ex[0].length;
 if(text[i-1]===')'){
  const p=balanced(text,i-1,-1);if(p<0)return null;i=p;
  const f=text.slice(0,i).match(func);if(f)i-=f[0].length;
  if(text[i-1]==='√')i--;
 }else{
  const m=text.slice(0,i).match(/(?:\d+(?:[,\u0020\u202f\u00a0]\d{3})*(?:\.\d+)?|[\p{L}□πθΔ√·0-9]+)$/u);
  if(!m)return null;i-=m[0].length;
  if(text[i-1]==='√')i--;
  // A prefixed trig or log function consumes its argument, not the surrounding prose.
  const f=text.slice(0,i).match(/(?:\b(?:sin|cos|tan|sec|csc|cot|ln|log)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]*[ \t]+)$/);
  if(f)i-=f[0].length;
 }
 let value=text.slice(i,stop);
 if(!/[()√πθΔ□·⁰¹²³⁴⁵⁶⁷⁸⁹]/u.test(value)&&!/^[0-9.,\u0020\u202f\u00a0]+$/.test(value)&&!mathWord.test(value)&&!(/^(?:sin|cos|tan|sec|csc|cot|ln|log)\b/.test(value)))return null;
 return {start:i,end:stop,value};
}
function rightOperand(text,start,symbolicNumerator=false){
 let i=start;while(i<text.length&&/[ \t]/.test(text[i]))i++;const begin=i;
 if(i===text.length)return null;
 if(/[−+-]/.test(text[i]))i++;
 if(text[i]==='√'){i++;}
 if(text[i]==='('){
  const p=balanced(text,i,1);if(p<0)return null;i=p+1;
 }else{
  const f=text.slice(i).match(mathFuncRight);
  if(f)i+=f[0].length;
  else{
   const n=text.slice(i).match(/^\d+(?:[\u0020\u202f\u00a0,]\d{3})*(?:\.\d+)?/);
   if(n){i+=n[0].length;
    if(symbolicNumerator){
     const variable=text.slice(i).match(/^[a-zA-Zα-ωΑ-ΩπθΔ]{1,3}(?![\p{L}\d])/u);
     if(variable&&(!knownUnit.test(variable[0])||variable[0].length===1))i+=variable[0].length;
    }
   }else{
    const word=text.slice(i).match(/^[\p{L}□πθΔ]+/u);if(!word||!mathWord.test(word[0]))return null;i+=word[0].length;
   }
  }
 }
 const ex=text.slice(i).match(/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+|^\^\(?[−+-]?\d+\)?/u);
 if(ex)i+=ex[0].length;
 if(i<=begin)return null;
 return {start:begin,end:i,value:text.slice(begin,i)};
}
function fractions(text){
 const result=[];
 for(const match of text.matchAll(slash)){
  const at=match.index;let l=leftOperand(text,at),r=l?rightOperand(text,at+1,/[a-zA-Zα-ωΑ-ΩπθΔ□]/u.test(l.value)&&!knownUnit.test(l.value)):null;
  if(!l||!r)continue;
  const prefix=text.slice(0,at),open=Math.max(prefix.lastIndexOf('('),prefix.lastIndexOf('[')),closed=Math.max(prefix.lastIndexOf(')'),prefix.lastIndexOf(']'));
  if(open>closed){
   // A comma inside a coordinate/list separates entries, even with no space.
   if(/^\d+,\d+$/.test(l.value)){const n=l.value.lastIndexOf(',')+1;l={...l,start:l.start+n,value:l.value.slice(n)};}
   if(/^\d+,\d+(?:\.\d+)?$/.test(r.value)){const n=r.value.indexOf(',');r={...r,end:r.start+n,value:r.value.slice(0,n)};}
  }
  if(result.some(x=>l.start<x.end))continue;
  // Do not reinterpret recurring slashes/dates, units, source codes, or prices per unit.
  if(/[/⁄∕]/.test(text[l.start-1]||'')||/[/⁄∕]/.test(text[r.end]||''))continue;
  const before=text.slice(0,l.start),after=text.slice(r.end);
  if(knownUnit.test(l.value)&&knownUnit.test(r.value))continue;
  if(/^(?:L|mL|km|m|cm|kg|g|s|h|W|J|USD|CAD|AUD|NZD)$/.test(l.value)&&/^\d/.test(r.value)&&/^\s+(?:km|m|cm|g|kg|L|s|h)\b/.test(after))continue;
  if(knownUnit.test(r.value)&&(/\$$/.test(before)||/^\d/.test(l.value)&&!/^[xypqrθΔ]/.test(r.value)))continue;
  if(/^[\p{L}]{2,}$/u.test(l.value)&&/^[\p{L}]{2,}$/u.test(r.value)&&!/^d[A-Za-z]/.test(l.value)&&!/^d[A-Za-z]/.test(r.value))continue;
  // A leading coefficient such as 1/3x denotes one third times x, not 1/(3x).
  // Treat short compact symbolic numerators and bracketed denominators as written.
  // Signs remain outside the fraction unless explicitly part of the denominator.
  if(/\.$/.test(l.value))continue;
  result.push({start:l.start,end:r.end,num:l.value,den:r.value});
 }
 return result;
}
function appendPlainText(node,text){
 const p=/\^\(?([−+-]?\d+)\)?(?![\d.])/gu;
 let end=0;
 for(const m of text.matchAll(p)){
  node.append(document.createTextNode(groupNumbers(text.slice(end,m.index))));
  const sup=document.createElement('sup');sup.textContent=m[1];node.append(sup);end=m.index+m[0].length;
 }
 node.append(document.createTextNode(groupNumbers(text.slice(end))));
}
function makeFraction(num,den){
 const frac=document.createElement('span');frac.className='assessment-stacked-fraction';frac.style.cssText='display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.2;margin:.12em .15em;white-space:nowrap;font-variant-numeric:tabular-nums';
 const n=document.createElement('span'),d=document.createElement('span');
 n.style.cssText='border-bottom:1.5px solid currentColor;padding:0 .18em';d.style.cssText='padding:0 .18em';
 formatPlain(n,num);formatPlain(d,den);
 frac.setAttribute('role','math');frac.setAttribute('aria-label',num+' over '+den);frac.append(n,d);return frac;
}
function formatPlain(node,value){
 // Unicode superscript / subscript fractions are converted before parsing.
 const text=String(value??'').replace(/\b90m2\/9m\b/g,'90m²/9m').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)[/⁄∕]([₀₁₂₃₄₅₆₇₈₉₋₊]+)/gu,(_,n,d)=>scriptToNormal(n,superDigits)+'/'+scriptToNormal(d,subDigits));
 const items=fractions(text);
 for(const m of text.matchAll(fracGlyph)){
  const [num,den]=glyphs[m[0]]||[];if(num!==undefined)items.push({start:m.index,end:m.index+1,num:String(num),den:String(den)});
 }
 items.sort((a,b)=>a.start-b.start);
 let end=0;
 for(const f of items){if(f.start<end)continue;appendPlainText(node,text.slice(end,f.start));node.append(makeFraction(f.num,f.den));end=f.end;}
 appendPlainText(node,text.slice(end));return node;
}
export function formatMath(node,value){
 const text=String(value??'');node.replaceChildren();
 // Spreadsheet formula options must retain valid copyable syntax, including slashes.
 if(/^\s*=/.test(text)&&/\b(?:[A-Z]{1,3}[0-9]+|SUM|AVERAGE|COUNT|IF)\b/.test(text)){node.append(document.createTextNode(text));return node;}
 // Existing explicit TeX and display math use the same native MathML parser.
 const pattern=/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
 let end=0;
 for(const pos of text.matchAll(pattern)){
  formatPlain(node,text.slice(end,pos.index));
  const math=toMathML(pos[1]??pos[2]);if(math)node.append(math);else formatPlain(node,pos[0]);
  end=pos.index+pos[0].length;
 }
 formatPlain(node,text.slice(end));return node;
}
export function mathElement(tag,text){return formatMath(document.createElement(tag),text);}
export function visualElement(visual){
 const box=document.createElement('div');
 if(visual==null)return box;
 if(visual.type!=='image'||typeof visual.path!=='string'||!/^classroom\/visuals\/[a-zA-Z0-9_-]+\.(png|webp|jpg)$/.test(visual.path)||typeof visual.alt!=='string'||!visual.alt.trim()){
  box.textContent='Diagram unavailable. Please tell your teacher.';return box;
 }
 const img=document.createElement('img');img.alt=groupNumbers(visual.alt);img.style.cssText='display:block;max-width:100%;height:auto;max-height:480px;object-fit:contain;margin:12px auto';
 img.addEventListener('error',()=>{box.textContent='Diagram could not load. Please tell your teacher.';},{once:true});
 img.src=new URL('./'+visual.path.slice('classroom/'.length),import.meta.url).href;box.append(img);return box;
}
