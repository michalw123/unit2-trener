import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { loadSessions, saveSession } from './session-store.js';

function makeStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

describe('session store', () => {
  it('returns no sessions from empty storage', () => {
    assert.deepEqual(loadSessions(makeStorage()), []);
  });

  it('saves sessions and loads them in order', () => {
    const storage = makeStorage();
    saveSession(storage, { id: 'a', answers: [] });
    saveSession(storage, { id: 'b', answers: [] });
    assert.deepEqual(loadSessions(storage).map((session) => session.id), ['a', 'b']);
  });

  it('replaces a session saved again under the same id', () => {
    const storage = makeStorage();
    saveSession(storage, { id: 'a', answers: [] });
    saveSession(storage, { id: 'a', answers: [{ isCorrect: true }] });
    const sessions = loadSessions(storage);
    assert.equal(sessions.length, 1);
    assert.equal(sessions[0].answers.length, 1);
  });

  it('throws SyntaxError when stored data is not valid JSON', () => {
    const storage = makeStorage();
    storage.setItem('unit2-trener-sessions', '{broken');
    assert.throws(() => loadSessions(storage), SyntaxError);
  });
});
