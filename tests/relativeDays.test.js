import test from 'node:test';
import assert from 'node:assert/strict';
import {relativeDays} from '../src/utils/relativeDays.js';
test('notification screenshot dates count actual days, not calendar weeks',()=>{
 const now=Date.parse('2026-12-11T19:24:00+07:00');
 for(const [date,days] of [['2026-12-13',2],['2026-12-14',3],['2026-12-19',8],['2026-12-20',9]]) assert.deepEqual(relativeDays(date,now),{days,label:`Còn ${days} ngày`});
});
test('Vietnam midnight, year boundary, past and invalid dates',()=>{
 const now=Date.parse('2026-12-31T17:00:00Z');
 assert.equal(relativeDays('2027-01-01',now).label,'Hôm nay');
 assert.equal(relativeDays('2027-01-02',now).label,'Ngày mai');
 for(const date of ['2026-12-31','2027-02-30','invalid']) assert.equal(relativeDays(date,now),null);
});
