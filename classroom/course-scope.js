// Course-specific class routing. Keep all existing grade values and classes intact.
const advancedOrder=['working-with-functions','trigonometry-and-measure-of-angles','trigonometric-identities-and-equations','graph-transformations','introduction-to-differentiation','exponential-and-logarithmic-functions','probability-and-data'];
export function advancedTopicOrder(key){return advancedOrder.indexOf(String(key).replace('year11_advanced_',''));}
export const ADVANCED_11_GRADE='11 Advanced';
export function isAdvanced11(classroom){
 return /^nsw$/i.test(String(classroom?.curriculum||'').trim())&&/^(?:year\s*)?11\s+(?:mathematics\s+)?advanced$/i.test(String(classroom?.grade||'').trim());
}
export function gradeValue(classroom){
 if(isAdvanced11(classroom))return ADVANCED_11_GRADE;
 return /10\s*a/i.test(String(classroom?.grade))?'10A':String(classroom?.grade||'').match(/\d+/)?.[0]||'';
}
export function gradeLabel(region,grade){
 if(region==='NSW'&&grade===ADVANCED_11_GRADE)return 'Year 11 Mathematics Advanced';
 const prefix=['Ontario','British Columbia'].includes(region)?'Grade ':'Year ';
 const g=String(grade).replace(/^(?:year|grade)\s*/i,'');
 return prefix+g+(region==='NSW'&&g==='11'?' (all courses)':'');
}
export function gradeChoices(catalog,region){
 const grades=[...new Set(catalog.filter(t=>t.region===region).map(t=>String(t.grade)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 if(region==='NSW'&&grades.includes('11'))grades.splice(grades.indexOf('11')+1,0,ADVANCED_11_GRADE);
 return grades.map(g=>[g,gradeLabel(region,g)]);
}
export function topicsForClass(catalog,region,grade){
 if(isAdvanced11({curriculum:region,grade}))return catalog.filter(t=>t.region==='NSW'&&t.grade===11&&t.course==='Advanced').sort((a,b)=>advancedTopicOrder(a.assessmentTopic)-advancedTopicOrder(b.assessmentTopic));
 return catalog.filter(t=>t.region===region&&String(t.grade)===String(grade));
}
