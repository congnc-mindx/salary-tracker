import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePayroll} from '../src/pages/SalaryPage/reconciliation/parser.js';
import {comparePayroll} from '../src/pages/SalaryPage/reconciliation/model.js';
const header=['STT','Centre shortname','Type','Class name','Teacher email','Class role/Office hour type','Status','Slot time','Slot duration','Student count','Price/h','Total'];
const fixture=[['13281','26',14,9,3,170000],['13282','23',14,26,4,200000],['13291','16',14,16,1,110000],['13292','16',9,39,3,170000]];
const cells=fixture.map(([id,day,hour,sec,students,total])=>[id,'98NVC','OFFICE_HOURS','','teacher@example.test','Fixed','CHECKED',`2026-11-${day} ${String(hour).padStart(2,'0')}:00:${String(sec).padStart(2,'0')}`,3,students,total,total]);
const parse=(rows)=>parsePayroll([header,...rows].map(r=>r.join('\t')).join('\n'));
test('four November Fixed rows without classes preserve all 650000 dong',()=>{
 const p=parse(cells);assert.deepEqual(p.errors,[]);assert.equal(p.rows.length,4);assert.equal(p.rows.reduce((n,r)=>n+r.total,0),650000);assert.ok(p.rows.every(r=>r.type==='trial'&&r.trialMode==='OFF'&&r.rawClass===''));assert.equal(p.rows[3].time,'09:00');
});
test('required fields report precise column and source identifiers',()=>{
 const r=[...cells[0]];r[5]='Makeup';const p=parse([r]);assert.equal(p.errors[0].stt,'13281');assert.equal(p.errors[0].centre,'98NVC');assert.match(p.errors[0].message,/Class name/);assert.doesNotMatch(p.errors[0].message,/Teacher email/);
 for(const index of [1,4]){const bad=[...cells[0]];bad[index]='';assert.equal(parse([bad]).errors.length,1);}
});
test('blank-class trial matches unique same-campus/date/time/mode; ambiguity is not auto linked',()=>{
 const r=parse(cells).rows[0];const e={...r,id:'extra:1',campus:'NVC',classKey:'TRIAL',title:'Trải nghiệm'};
 const one=comparePayroll([r],[e]);assert.equal(one[0].expected?.id,e.id);assert.ok(!one[0].issues.includes('Khác mã lớp'));
 const two=comparePayroll([r],[e,{...e,id:'extra:2'}]);assert.ok(!two.find(i=>i.source)?.expected);
 const online=comparePayroll([r],[{...e,trialMode:'ONL'}]);assert.ok(!online.find(i=>i.source)?.expected);
});
