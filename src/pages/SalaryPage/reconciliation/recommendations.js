import {canonicalClass} from './model.js';
const code = row => canonicalClass(row.classKey || row.rawClass || row.title || '');
export function similarClass(a, b) {
  const x=canonicalClass(a), y=canonicalClass(b);
  if (!x || !y) return false;
  if (x===y) return true;
  const left=x.split('-').at(-1), right=y.split('-').at(-1);
  // Suggest nearby numbers within the same course family; never auto-link these.
  return /^[A-Z]+/.exec(left)?.[0] === /^[A-Z]+/.exec(right)?.[0]
    && !!/^[A-Z]+/.exec(left) && Math.abs(left.length-right.length)<=1;
}
export function recommendedSessions(rows, reference, selected=[]) {
  return rows.filter(row => selected.includes(row.id) || (
    row.campus===reference.campus && row.type===reference.type &&
    (reference.type==='trial' ? (!row.trialMode || !reference.trialMode || row.trialMode===reference.trialMode) : similarClass(code(row),code(reference)))
  )).sort((a,b)=>{
    const score=r=> (selected.includes(r.id)?100:0)+(code(r)===code(reference)?20:0)+(r.date===reference.date?10:0)+(r.time===reference.time?5:0);
    return score(b)-score(a) || Math.abs(Date.parse(a.date)-Date.parse(reference.date))-Math.abs(Date.parse(b.date)-Date.parse(reference.date));
  });
}
