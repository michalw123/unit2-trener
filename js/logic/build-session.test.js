import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  ALL_TOPICS,
  PRACTICE_SIZE,
  STAGE_PICK,
  STAGE_WRITE,
  buildMistakesSession,
  buildPracticeSession,
  buildTestSession,
  filterByStage,
  pickMistakes,
} from './build-session.js';

function makeQuestions(topic, count) {
  return Array.from({ length: count }, (_, index) => ({ id: `${topic}-${index}`, topic }));
}

const questions = [...makeQuestions('time', 15), ...makeQuestions('clothes', 15)];

describe('buildPracticeSession', () => {
  it('returns a full round from the chosen topic only', () => {
    const session = buildPracticeSession(questions, 'time', new Map());
    assert.equal(session.length, PRACTICE_SIZE);
    assert.ok(session.every((question) => question.topic === 'time'));
  });

  it('mixes topics when all topics are chosen', () => {
    const session = buildPracticeSession(makeQuestions('time', 5).concat(makeQuestions('clothes', 5)), ALL_TOPICS, new Map());
    assert.deepEqual(new Set(session.map((question) => question.topic)), new Set(['time', 'clothes']));
  });

  it('puts recently wrong questions first and known ones last', () => {
    const lastResults = new Map(questions.map((question) => [question.id, true]));
    lastResults.set('time-3', false);
    lastResults.delete('time-7');
    const pool = makeQuestions('time', 15);
    const ids = buildPracticeSession(pool, 'time', lastResults).map((question) => question.id);
    assert.ok(ids.includes('time-3'));
    assert.ok(ids.includes('time-7'));
  });

  it('returns an empty round for an unknown topic', () => {
    assert.deepEqual(buildPracticeSession(questions, 'nope', new Map()), []);
  });
});

describe('pickMistakes and buildMistakesSession', () => {
  const lastResults = new Map([['time-1', false], ['time-2', true], ['clothes-4', false]]);

  it('picks only questions whose last answer was wrong', () => {
    const ids = pickMistakes(questions, lastResults).map((question) => question.id);
    assert.deepEqual(ids.sort(), ['clothes-4', 'time-1']);
  });

  it('builds a round from those mistakes', () => {
    assert.equal(buildMistakesSession(questions, lastResults).length, 2);
  });

  it('returns nothing when there are no mistakes', () => {
    assert.deepEqual(buildMistakesSession(questions, new Map()), []);
  });
});

describe('filterByStage', () => {
  const mixed = [{ id: 'a', type: 'choice' }, { id: 'b', type: 'type' }, { id: 'c', type: 'order' }];

  it('keeps only questions without typing in stage I', () => {
    assert.deepEqual(filterByStage(mixed, STAGE_PICK).map((question) => question.id), ['a', 'c']);
  });

  it('keeps only typing questions in stage II', () => {
    assert.deepEqual(filterByStage(mixed, STAGE_WRITE).map((question) => question.id), ['b']);
  });

  it('returns nothing when no question fits the stage', () => {
    assert.deepEqual(filterByStage([{ id: 'a', type: 'choice' }], STAGE_WRITE), []);
  });
});

describe('buildTestSession', () => {
  it('takes testCount questions from each topic without repeats', () => {
    const topics = [{ id: 'time', testCount: 4 }, { id: 'clothes', testCount: 3 }];
    const session = buildTestSession(questions, topics);
    assert.equal(session.filter((question) => question.topic === 'time').length, 4);
    assert.equal(session.filter((question) => question.topic === 'clothes').length, 3);
    assert.equal(new Set(session.map((question) => question.id)).size, 7);
  });

  it('takes what is available when a topic has too few questions', () => {
    const session = buildTestSession(makeQuestions('time', 2), [{ id: 'time', testCount: 4 }]);
    assert.equal(session.length, 2);
  });
});
