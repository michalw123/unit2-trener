function dayOf(isoDate) {
  return isoDate.slice(0, 10);
}

/** Wynik jednej sesji: ile dobrych odpowiedzi na ile udzielonych. */
export function scoreSession(session) {
  const correct = session.answers.filter((answer) => answer.isCorrect).length;
  const total = session.answers.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, percent };
}

// Sesje zapisane, zanim doszły kolejne przedmioty, nie mają pola subject – to angielski.
const FIRST_SUBJECT = 'english';

/** Sesje jednego przedmiotu. */
export function sessionsOfSubject(sessions, subjectId) {
  return sessions.filter((session) => (session.subject ?? FIRST_SUBJECT) === subjectId);
}

/** Ile razy w tych odpowiedziach użyto przycisku podpowiedzi. */
export function countHints(answers) {
  return answers.filter((answer) => answer.hasUsedHint).length;
}

/**
 * Zbiorcze statystyki ze wszystkich sesji (sesje w kolejności od najstarszej).
 * lastResults: ostatni wynik dla pytania, mistakes: pytania z błędami, od najczęstszych.
 */
export function summarizeSessions(sessions) {
  const byTopic = {};
  const lastResults = new Map();
  const wrongByQuestion = new Map();
  const answers = sessions.flatMap((session) => session.answers);

  for (const answer of answers) {
    const topic = (byTopic[answer.topic] ??= { correct: 0, total: 0 });
    topic.total += 1;
    topic.correct += answer.isCorrect ? 1 : 0;
    lastResults.set(answer.questionId, answer.isCorrect);
    if (!answer.isCorrect) {
      const entry = wrongByQuestion.get(answer.questionId) ?? { wrongCount: 0, lastGiven: '' };
      wrongByQuestion.set(answer.questionId, {
        wrongCount: entry.wrongCount + 1,
        lastGiven: answer.given,
      });
    }
  }

  const mistakes = [...wrongByQuestion]
    .map(([questionId, entry]) => ({ questionId, ...entry }))
    .sort((a, b) => b.wrongCount - a.wrongCount);

  return {
    byTopic,
    lastResults,
    mistakes,
    totalAnswers: answers.length,
    totalHints: countHints(answers),
    totalCorrect: answers.filter((answer) => answer.isCorrect).length,
    totalSeconds: sessions.reduce((sum, session) => sum + session.durationSeconds, 0),
    practiceDays: new Set(sessions.map((session) => dayOf(session.startedAt))).size,
  };
}
