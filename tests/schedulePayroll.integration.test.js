import test from 'node:test';
import assert from 'node:assert/strict';
import {rolldown} from 'rolldown';
import {resolve} from 'node:path';
const bundle=await rolldown({input:'virtual:integration',plugins:[{name:'fixture',resolveId(id){if(id==='virtual:integration')return id;},load(id){if(id==='virtual:integration')return `export {generateAllSchedules} from '${resolve('src/services/income.js')}'; export {defaultSettings} from '${resolve('src/config/income.js')}'; export {reportSheets} from '${resolve('src/services/dataTransfer/exportReport.js')}';`;}}]});
const result=await bundle.generate({format:'esm'});await bundle.close();
const {generateAllSchedules,defaultSettings,reportSheets}=await import('data:text/javascript;base64,'+Buffer.from(result.output[0].code).toString('base64'));
const course={id:'gb',code:'GB07',campus:'Oceanpark',startDate:'2026-08-29',startTime:'10:00',weekday:6,totalSessions:14};
for (const [endDate,expected] of [['2026-11-28','2026-12-05'],['2026-12-05','2026-12-12']]) test(`session 14 postponed to ${expected} without duplication`,()=>{
 const holidays=[{id:'h',kind:'class',applyTo:'gb',startDate:'2026-11-28',endDate}];
 const {sessions}=generateAllSchedules([course],holidays,[],defaultSettings);
 assert.equal(sessions.length,14);assert.equal(sessions.at(-1).sessionNo,14);assert.equal(sessions.at(-1).date,expected);
 assert.equal(sessions.filter(s=>s.date==='2026-11-28').length,0);
});
test('Excel uses payroll period while retaining actual date',()=>{
 const backup={collections:{courses:[],holidays:[],overrides:[],settings:[],extras:[{id:'e',data:{type:'makeup',datetime:'2026-11-19T18:00',payrollMonth:'2026-12',hours:1,studentCount:1,status:'confirmed',classCode:'PTB17',campus:'NVC'}}]}};
 const nov=reportSheets(backup,2026,'2026-11'),dec=reportSheets(backup,2026,'2026-12');
 assert.equal(nov[0].rows[1][1],0);assert.ok(dec[0].rows[1][1]>0);
 assert.ok(JSON.stringify(dec).includes('2026-11-19T18:00'));
 assert.ok(JSON.stringify(dec).includes('Tháng ghi công'));
});
