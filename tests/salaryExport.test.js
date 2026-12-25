import test from 'node:test';
import assert from 'node:assert/strict';
import {rolldown} from 'rolldown';
import {resolve} from 'node:path';
const entry=`export {buildSalaryExports} from '${resolve('src/services/salaryExport.js')}'; export {defaultSettings} from '${resolve('src/config/income.js')}'; export {payrollValue} from '${resolve('src/pages/SalaryPage/reconciliation/payrollLedger.js')}';`;
const bundle=await rolldown({input:'virtual:e',plugins:[{name:'f',resolveId:id=>id==='virtual:e'?id:undefined,load:id=>id==='virtual:e'?entry:undefined}]});
const out=await bundle.generate({format:'esm'});await bundle.close();
const {buildSalaryExports,defaultSettings:settings,payrollValue}=await import('data:text/javascript;base64,'+Buffer.from(out.output[0].code).toString('base64'));
const session=(date,amount,status='confirmed')=>({date,amount,status});
const makeup=(datetime,hours,more={})=>({id:datetime,type:'makeup',datetime,hours,status:'confirmed',...more});
const month=(rows,period)=>rows.find(row=>row.period===period);

test('deferred pay is exported in its payroll month, like the Overview card',()=>{
 const rows=buildSalaryExports({settings,sessions:[session('2026-12-05',300000)],extras:[makeup('2026-11-19T18:00',2,{payrollMonth:'2026-12'})]});
 assert.equal(month(rows,'2026-11'),undefined);
 assert.equal(month(rows,'2026-12').expectedIncome,300000+225000);
});
test('without payroll, tax is estimated at ten percent and net is what remains',()=>{
 const row=month(buildSalaryExports({settings,sessions:[session('2026-12-05',13180000)]}),'2026-12');
 assert.deepEqual([row.expectedIncome,row.taxIncome,row.netIncome],[13180000,1318000,11862000]);
});
test('imported payroll replaces the schedule estimate, never adds to it',()=>{
 const payroll=payrollValue({settlement:{gross:14370000,tax:1437000,net:12933000}});
 const row=month(buildSalaryExports({settings,sessions:[session('2026-11-05',14730000)],payrollByMonth:{'2026-11':payroll}}),'2026-11');
 assert.deepEqual([row.expectedIncome,row.taxIncome,row.netIncome],[14370000,1437000,12933000]);
});
test('actual tax wins over the estimate; unknown tax falls back to ten percent',()=>{
 const rows=buildSalaryExports({settings,payrollByMonth:{'2026-10':{gross:500000,tax:20000,net:480000},'2026-09':{gross:500000,tax:null,net:null}}});
 assert.equal(month(rows,'2026-10').netIncome,480000);
 assert.equal(month(rows,'2026-09').netIncome,450000);
});
test('part-hour pay is rounded once per month, not once per session',()=>{
 const rows=buildSalaryExports({settings:{...settings,makeUpRatio:0.333333},extras:[makeup('2026-12-01T10:00',1),makeup('2026-12-02T10:00',1),makeup('2026-12-03T10:00',1)]});
 assert.equal(month(rows,'2026-12').expectedIncome,300000);
});
test('a month is only real pay once its payroll exists',()=>{
 const rows=buildSalaryExports({settings,sessions:[session('2026-11-05',1000000),session('2026-12-05',1000000)],payrollByMonth:{'2026-11':{gross:900000,tax:90000,net:810000}}});
 assert.deepEqual(rows.map(row=>[row.period,row.payrollReceived]),[['2026-11',true],['2026-12',false]]);
});
