import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePayroll,canonicalClass} from '../src/pages/SalaryPage/reconciliation/model.js';
import {recommendedSessions} from '../src/pages/SalaryPage/reconciliation/recommendations.js';
const source={id:'s1',stt:'14868',email:'me',centre:'HN-VHRS',rawClass:'VHRS-CSB01-HB',type:'class',date:'2026-11-22',time:'19:00',hours:2,total:320000,price:160000,students:4,status:'CHECKED'};
const web={id:'w1',campus:'VHRS',classKey:'VHRS-CSB01',type:'class',date:source.date,time:source.time,hours:2,total:320000,price:160000,students:9,status:'confirmed'};
test('HB and curriculum labels resolve to same class, no student comparison for class/substitute',()=>{
 assert.equal(canonicalClass('NVC-C4K-PTB17-HB'),'NVC-PTB17');
 for(const type of ['class','substitute']){const result=comparePayroll([{...source,type}],[{...web,type}]);assert.equal(result.length,1);assert.equal(result[0].group,'matched');}
});
test('judge fixed fee does not compare hourly rate or students',()=>{
 const result=comparePayroll([{...source,type:'judge',total:300000}],[{...web,type:'judge',total:300000,price:150000}]);assert.equal(result[0].group,'matched');
});
test('makeup students and actual money mismatch still need review',()=>{
 const result=comparePayroll([{...source,type:'makeup'}],[{...web,type:'makeup',total:240000}]);assert.ok(result[0].issues.includes('Khác số học sinh'));assert.ok(result[0].issues.includes('Khác tổng tiền'));
});
test('same class alone never pairs wrong day or another campus; duplicate slots remain ambiguous',()=>{
 assert.equal(comparePayroll([source],[{...web,date:'2026-11-29'}])[0].expected,null);
 assert.equal(comparePayroll([source],[{...web,campus:'NVC'}])[0].expected,null);
 assert.equal(comparePayroll([source],[web,{...web,id:'w2'}])[0].expected,null);
});
test('recommendations prefer same code and date, omit unrelated families and campuses',()=>{
 const reference={...source,campus:'VHRS',classKey:canonicalClass(source.rawClass)};
 const result=recommendedSessions([{...web,id:'other',classKey:'VHRS-JSI06'}, {...web,id:'next',date:'2026-11-29'},web,{...web,id:'campus',campus:'NVC'}],reference);
 assert.deepEqual(result.map(r=>r.id),['w1','next']);
});
