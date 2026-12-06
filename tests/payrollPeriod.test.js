import test from 'node:test';
import assert from 'node:assert/strict';
import {getPayrollMonth} from '../src/utils/payrollPeriod.js';
import {buildStatistics} from '../src/pages/SalaryPage/statisticsModel.js';
test('legacy dates and invalid month fall back to actual teaching month',()=>{
 assert.equal(getPayrollMonth({datetime:'2026-11-28T10:00'}),'2026-11');
 assert.equal(getPayrollMonth({datetime:'2026-11-28T10:00',payrollMonth:'2026-13'}),'2026-11');
});
test('deferred makeup is counted once in payroll month, including year boundary',()=>{
 const row={id:'m',type:'makeup',status:'confirmed',date:'2026-12-28',payrollMonth:'2027-01',amount:120000,hours:1};
 assert.equal(buildStatistics([row],'2026-12').total,0);
 assert.equal(buildStatistics([row],'2027-01').total,120000);
 assert.equal(buildStatistics([row],'2026-12','year').total,0);
 assert.equal(buildStatistics([row],'2027-01','year').total,120000);
 assert.equal(row.date,'2026-12-28');
});
