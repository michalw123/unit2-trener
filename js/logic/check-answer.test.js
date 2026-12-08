import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkAnswer } from './check-answer.js';

const question = { answers: ["isn't", 'is not'] };

describe('checkAnswer', () => {
  it('accepts the exact answer', () => {
    assert.deepEqual(checkAnswer(question, "isn't"), { isCorrect: true, hasApostropheSlip: false });
  });

  it('ignores case, extra spaces, curly apostrophes and final punctuation', () => {
    const result = checkAnswer({ answers: ['Are your friends quiet?'] }, '  are your  friends quiet ');
    assert.equal(result.isCorrect, true);
    assert.equal(checkAnswer(question, 'Isn’t.').isCorrect, true);
  });

  it('accepts any of the listed answers', () => {
    assert.equal(checkAnswer(question, 'is not').isCorrect, true);
  });

  it('accepts a missing apostrophe but reports the slip', () => {
    assert.deepEqual(checkAnswer(question, 'isnt'), { isCorrect: true, hasApostropheSlip: true });
    assert.equal(checkAnswer({ answers: ["'m not"] }, 'm not').hasApostropheSlip, true);
  });

  it('accepts Polish answers typed without Polish letters', () => {
    assert.equal(checkAnswer({ answers: ['wzgórze'] }, 'wzgorze').isCorrect, true);
    assert.equal(checkAnswer({ answers: ['gruzełkową'] }, 'Gruzelkowa').isCorrect, true);
    assert.equal(checkAnswer({ answers: ['żwir'] }, 'zwir').hasApostropheSlip, false);
  });

  it('rejects a different Polish word', () => {
    assert.equal(checkAnswer({ answers: ['luźne'] }, 'lite').isCorrect, false);
  });

  it('rejects a wrong answer', () => {
    assert.deepEqual(checkAnswer(question, "aren't"), { isCorrect: false, hasApostropheSlip: false });
  });

  it('rejects an empty answer', () => {
    assert.equal(checkAnswer(question, '').isCorrect, false);
  });
});
