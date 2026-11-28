import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { timeToWords } from './time-words.js';

describe('timeToWords', () => {
  it('writes full hours with o\'clock', () => {
    assert.equal(timeToWords(8, 0), "eight o'clock");
    assert.equal(timeToWords(12, 0), "twelve o'clock");
  });

  it('writes minutes up to half past with "past"', () => {
    assert.equal(timeToWords(7, 15), 'quarter past seven');
    assert.equal(timeToWords(3, 30), 'half past three');
    assert.equal(timeToWords(6, 10), 'ten past six');
    assert.equal(timeToWords(12, 25), 'twenty-five past twelve');
  });

  it('writes minutes after half past with "to" and the next hour', () => {
    assert.equal(timeToWords(5, 45), 'quarter to six');
    assert.equal(timeToWords(2, 40), 'twenty to three');
    assert.equal(timeToWords(12, 50), 'ten to one');
    assert.equal(timeToWords(11, 55), 'five to twelve');
  });

  it('throws RangeError for unsupported times', () => {
    assert.throws(() => timeToWords(13, 0), RangeError);
    assert.throws(() => timeToWords(0, 15), RangeError);
    assert.throws(() => timeToWords(7, 12), RangeError);
    assert.throws(() => timeToWords(7, 60), RangeError);
  });
});
