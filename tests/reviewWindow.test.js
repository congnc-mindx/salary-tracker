import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPendingReviews,buildCompletedReviews,isRecentReviewSession,REVIEW_WINDOW_MS} from '../src/pages/ReviewsPage/pendingReviewsModel.js';
const course={id:'a',startTime:'10:00',totalSessions:14};
const session={courseId:'a',sessionNo:7,date:'2026-11-22',startTime:'10:00',endTime:'12:00'};
const start=new Date(2026,10,22,10).getTime();
test('same seven-day window for pending and completed reviews',()=>{
 for(const offset of [-1,0,REVIEW_WINDOW_MS-1,REVIEW_WINDOW_MS]){
  const expected=offset>=0 && offset<REVIEW_WINDOW_MS;
  assert.equal(isRecentReviewSession(session,course,start+offset),expected);
  assert.equal(buildPendingReviews([course],[session],start+offset).length,Number(expected));
  assert.equal(buildCompletedReviews([{...course,sessionReviews:{7:{completed:true}}}],[session],start+offset).length,Number(expected));
 }
 assert.equal(isRecentReviewSession({},course,start),false);
});
