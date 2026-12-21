import test from "node:test";
import assert from "node:assert/strict";
import {nextPrefix,planNextCourse,checkProgression} from "../src/pages/ClassesPage/progression.js";
const source={id:"js",campus:"Minh Khai",code:"JSB45",totalSessions:14};
const final={courseId:"js",sessionNo:14,date:"2026-12-24",startTime:"19:00",status:"planned"};
const plan=(holidays=[],today="2026-12-17",last=final)=>planNextCourse(source,[last],holidays,undefined,today);
const values={code:"JSA37",campus:"Minh Khai",startDate:"2027-01-07"};
test("uses catalog order with no old serial",()=>{
 for(const [code,prefix] of [["JSB45","JSA"],["MK-JSA37","JSI"],["PTB55(1:1)","PTA"],["GI02","PTB"],["JSI06-HB","CSB"],["UNKNOWN12",""]]) assert.equal(nextPrefix({code}),prefix);
 assert.equal(nextPrefix({code:"ABC12"},[{subjects:[{id:"a",code:"ABC"},{id:"b",code:"XYZ"}]}]),"XYZ");
});
test("uses the actual last date and skips one weekly slot",()=>{
 assert.equal(plan().breakDate,"2026-12-31");
 assert.equal(plan().startDate,"2027-01-07");
 assert.equal(plan().startTime,"19:00");
 assert.equal(plan([],undefined,{...final,date:"2026-12-17"}).startDate,"2026-12-31");
});
test("no promotion before final week, missing or cancelled final",()=>{
 assert.equal(plan([],"2026-12-16"),null);
 assert.equal(plan([],undefined,{...final,status:"cancelled"}),null);
 assert.equal(plan([],undefined,{...final,sessionNo:13}),null);
});
test("personal leave shifts suggestion while class-only leave does not",()=>{
 const leave={kind:"personal",startDate:"2027-01-07",endDate:"2027-01-14"};
 assert.equal(plan([leave]).startDate,"2027-01-21");
 assert.equal(plan([{...leave,kind:"class"}]).startDate,"2027-01-07");
 assert.ok(checkProgression(plan(),values,[source],[leave]));
});
test("accept new code and date only once",()=>{
 const check=(patch={},others=[])=>checkProgression(plan(),{...values,...patch},[source,...others],[]);
 assert.equal(check(),"");
 for(const code of ["JSA","JSA(1:1)","MK-JSB45","JSB45"]) assert.ok(check({code}));
 assert.ok(check({startDate:final.date}));
 assert.ok(check({},[{previousCourseId:"js"}]));
 assert.ok(check({},[values]));
 assert.equal(check({},[{...values,campus:"Oceanpark"}]),"");
});
