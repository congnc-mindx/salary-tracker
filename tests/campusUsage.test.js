import test from 'node:test';
import assert from 'node:assert/strict';
import {campusUsageOptions} from '../src/utils/campusUsage.js';
test('campus ranking uses selected month, excludes cancelled and online bookings',()=>{
 const events=[{campus:'Long Biên',date:'2026-11-01',status:'confirmed'},{campus:'Long Biên',datetime:'2026-11-02T10:00',status:'planned'},{campus:'Láng',date:'2026-11-03',status:'planned'},{campus:'Láng',date:'2026-11-04',status:'cancelled'},{campus:'Láng',date:'2026-10-04',status:'confirmed'},{campus:'Láng',date:'2026-11-05',status:'planned',trialMode:'ONL'}];
 const options=campusUsageOptions(['Láng','Long Biên'],events,'2026-11');assert.equal(options[0].value,'Long Biên');assert.equal(options[0].detail,'67%');assert.equal(options[1].detail,'33%');assert.equal(campusUsageOptions(['Láng'],[],'2026-11')[0].detail,'—');
});
