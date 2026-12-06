import test from 'node:test';
import assert from 'node:assert/strict';
import {relativeWeek} from '../src/utils/relativeWeek.js';
test('Sunday screenshot: next Sunday is one week, following Monday two weeks',()=>{
 const now=Date.parse('2026-12-06T04:00:00+07:00');
 assert.equal(relativeWeek('2026-12-06',now).label,'Trong tuần này');
 assert.equal(relativeWeek('2026-12-13',now).label,'1 tuần nữa');
 for(const date of ['2026-12-14','2026-12-17','2026-12-19'])assert.equal(relativeWeek(date,now).label,'2 tuần nữa');
});
test('Vietnam midnight, year boundary and invalid dates',()=>{
 const now=Date.parse('2026-12-06T17:00:00Z');
 assert.equal(relativeWeek('2026-12-13',now).weeks,0);
 assert.equal(relativeWeek('2027-01-04',Date.parse('2026-12-31T12:00:00+07:00')).weeks,1);
 assert.equal(relativeWeek('invalid',now),null);
 assert.equal(relativeWeek('2026-12-01',now),null);
});
