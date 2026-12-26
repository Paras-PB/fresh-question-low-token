'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../src/core');
const sample = () => ({active:8, keep:{}, threads:{2:[{question:'a',answer:'b'}], 8:[{question:'c',answer:'d'}]}});
test('follow-ups reach the question they name', () => {
  for (const text of ['I did not get step 2 of Q2','Step 2 of Q2?']) assert.equal(N.route(sample(),text).id, 2);
  assert.equal(N.route(sample(),'What is Q4 revenue?').id, 8);
});
test('an exported notebook can be imported', () => {
  assert.deepEqual(N.restore(JSON.stringify(sample())).threads, sample().threads);
  assert.throws(() => N.restore('hello'), /not a notebook/);
});
