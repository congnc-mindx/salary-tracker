import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultTeachingTime, teachingTimeOptions, timeAfterCodeChange } from '../src/utils/teachingTime.js';
test('Default time is 19:00 on weekdays and 08:00 at weekends', () => {
 for (const date of ['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11']) assert.equal(defaultTeachingTime(date),'19:00');
 for (const date of ['2026-12-12','2026-12-13']) assert.equal(defaultTeachingTime(date),'08:00');
});
test('Regular codes use whole hours; only 1:1 adds half hours', () => {
 const regular=teachingTimeOptions('PTB55');
 assert.equal(regular.length,12);
 assert.equal(regular[0].value,'08:00'); assert.equal(regular.at(-1).value,'19:00');
 assert.ok(regular.every(o=>o.value.endsWith(':00')));
 const one=teachingTimeOptions('PTB55(1:1)'); assert.equal(one.length,23); assert.ok(one.some(o=>o.value==='08:30'));
 assert.equal(teachingTimeOptions('PTB55(1:2)').length,12);
});
test('Code changes reset unsupported time; saved exceptions are explicit', () => {
 assert.equal(timeAfterCodeChange('PTB55','08:30','2026-12-08'),'19:00');
 assert.equal(timeAfterCodeChange('PTB55','08:30','2026-12-12'),'08:00');
 assert.equal(timeAfterCodeChange('PTB55(1:1)','08:30','2026-12-12'),'08:30');
 assert.equal(teachingTimeOptions('PTB55','08:30').filter(o=>o.value==='08:30').length,1);
 assert.equal(teachingTimeOptions('PTB55','08:30').find(o=>o.value==='08:30').label,'08:30 (giờ đã lưu)');
});
