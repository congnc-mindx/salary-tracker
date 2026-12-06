import test from 'node:test';
import assert from 'node:assert/strict';
import {notificationPeriod, claimNotificationVisit} from '../src/utils/notificationVisit.js';
test('Vietnam notification periods change at noon, 18:00 and midnight', () => {
 assert.equal(notificationPeriod(new Date('2026-12-06T04:59:59Z')), '2026-12-06:morning');
 assert.equal(notificationPeriod(new Date('2026-12-06T05:00:00Z')), '2026-12-06:afternoon');
 assert.equal(notificationPeriod(new Date('2026-12-06T11:00:00Z')), '2026-12-06:evening');
 assert.equal(notificationPeriod(new Date('2026-12-06T17:00:00Z')), '2026-12-07:morning');
});
test('Only one automatic notification per account and period, including persisted visits', () => {
 const values = new Map(); const storage = {getItem: k => values.get(k), setItem: (k,v) => values.set(k,v)};
 assert.equal(claimNotificationVisit('one',new Date('2026-12-06T03:00:00Z'),storage), true);
 assert.equal(claimNotificationVisit('one',new Date('2026-12-06T04:00:00Z'),storage), false);
 assert.equal(claimNotificationVisit('one',new Date('2026-12-06T05:00:00Z'),storage), true);
 values.set('mindx:notification-visit:two','2026-12-06:morning');
 assert.equal(claimNotificationVisit('two',new Date('2026-12-06T03:00:00Z'),storage), false);
});
