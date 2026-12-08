import test from 'node:test';
import assert from 'node:assert/strict';
import { changeSalaryHistory, validateSalaryRate } from '../src/utils/salaryHistory.js';
const base = {id: 'base', effectiveDate: '2026-01-01', teacherRatePerSession: 300000};
const current = {id: 'current', effectiveDate: '2026-08-01', teacherRatePerSession: 320000};
const trial = {id: 'trial', effectiveDate: '2027-01-01', teacherRatePerSession: 340000};
test('Edit keeps identity, sorts moved dates and does not mutate history', () => {
 const history = [base, current, trial];
 const result = changeSalaryHistory(history, {previous: trial, next: {...trial, effectiveDate: '2026-07-01', teacherRatePerSession: 360000}});
 assert.deepEqual(result.map(r => r.id), ['base','trial','current']);
 assert.equal(result[1].teacherRatePerSession,360000);
 assert.deepEqual(history,[base,current,trial]);
});
test('Removing a test milestone restores the remaining timeline', () => {
 assert.deepEqual(changeSalaryHistory([base,current,trial], {previous:trial}), [base,current]);
 assert.throws(()=>changeSalaryHistory([base],{previous:base}),/ít nhất một/);
});
test('Reject stale edits/deletes and duplicate dates', () => {
 assert.throws(()=>changeSalaryHistory([base,{...current,teacherRatePerSession:360000}],{previous:current}),/ở nơi khác/);
 assert.throws(()=>changeSalaryHistory([base],{previous:trial}),/ở nơi khác/);
 assert.throws(()=>changeSalaryHistory([base,current],{next:{...trial,effectiveDate:current.effectiveDate}}),/đã có/);
 assert.throws(()=>changeSalaryHistory([base,current],{previous:current,next:{...current,effectiveDate:base.effectiveDate}}),/đã có/);
});
test('Validate salary and real calendar dates, while allowing manual amounts', () => {
 for (const n of [0,-20000,NaN,Infinity,320000.5]) assert.throws(()=>validateSalaryRate(n,'2026-12-07'));
 for (const d of ['2026-02-30','2026-13-01','not-a-date','']) assert.throws(()=>validateSalaryRate(320000,d));
 assert.doesNotThrow(()=>validateSalaryRate(325000,'2028-02-29'));
});
