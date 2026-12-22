// Display only: leave stored question data and answer identifiers unchanged.
// Narrow nonbreaking spaces avoid confusing thousands with coordinate commas.
export function groupNumeral(value) {
 const s=String(value);
 const m=s.match(/^([+−-]?)(\d+)(\.\d+)?$/u);
 if(!m||m[2].length<4||m[2][0]==='0')return s;
 return m[1]+m[2].replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+(m[3]||'');
}
export function groupNumbers(value){
 const s=String(value??'');
 return s.replace(/(?<![\p{L}\d.])(?:\d{1,3}(?:,\d{3})+(?!\d)|\d{4,})(?:\.\d+)?(?!\d)/gu,(n,offset,whole)=>{
   const before=whole.slice(Math.max(0,offset-35),offset),after=whole.slice(offset+n.length,offset+n.length+35);
   // Leave dates, clock-like strings, codes and pre-grouped numerals alone.
   if(/\d[\s\u202f\u00a0]$/.test(before)&&/^\d{3}$/.test(n))return n;
   if(/(?:\d[/-]|\d[/-]\d{1,2}[/-])$/.test(before)||/^[/-]\d{1,2}[/-]\d/.test(after))return n;
   if(/^(?:19|20)\d\d$/.test(n)&&(/\b(?:year|in|since|during|from|until|between)\s*$/i.test(before)&&/^(?:\s*(?:[,.]|$|and\s+(?:19|20)\d\d|to\s+(?:19|20)\d\d|CE\b|AD\b))/.test(after)))return n;
   if(/\b(?:binary(?:\s+(?:number|code))?|code|PIN|postcode|zip code)\s*[:=]?\s*$/i.test(before)||/\b(?:binary|base\s*2)\b/i.test(after.slice(0,16)))return n;
   return groupNumeral(n);
 });
}
