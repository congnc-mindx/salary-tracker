import test from 'node:test';
import assert from 'node:assert/strict';
import {fillMissingTemplate, reviewCompletion} from '../src/pages/ReviewsPage/sessionReviewsModel.js';
const review={subject:'GB',comments:'Riêng lớp',content:'Bài mới',homework:'Luyện tập'};
test('Only missing template fields are shared, never student comments',()=>{
  assert.deepEqual(fillMissingTemplate(undefined,review),{content:'Bài mới',homework:'Luyện tập'});
  assert.deepEqual(fillMissingTemplate({content:'Giữ',homework:'  '},review),{content:'Giữ',homework:'Luyện tập'});
  assert.deepEqual(fillMissingTemplate({homework:'Giữ'},review),{content:'Bài mới',homework:'Giữ'});
  assert.equal(fillMissingTemplate({homework:'A',content:'B'},review),null);
  assert.equal(fillMissingTemplate({content:'A'},{...review,subject:'PREI'}),null);
});
test('Copy completes once, draft keeps existing state, re-copy after undo completes again',()=>{
  const draft=reviewCompletion(undefined,false,1);
  assert.equal(draft.completed,false);
  const done=reviewCompletion(draft,true,2);
  assert.deepEqual(done,{completed:true,completedAt:2});
  assert.deepEqual(reviewCompletion(done,true,3),done);
  assert.equal(reviewCompletion({...done,completed:false},true,4).completedAt,4);
});
