import { shuffle } from './shuffle.js';

export const PRACTICE_SIZE = 10;
export const ALL_TOPICS = 'all';
export const MISTAKES = 'mistakes';

const PRIORITY_WRONG = 0;
const PRIORITY_UNSEEN = 1;
const PRIORITY_KNOWN = 2;

function priorityOf(question, lastResults) {
  if (!lastResults.has(question.id)) return PRIORITY_UNSEEN;
  return lastResults.get(question.id) ? PRIORITY_KNOWN : PRIORITY_WRONG;
}

export const STAGE_PICK = 'pick';
export const STAGE_WRITE = 'write';

/** Etap I: pytania bez wpisywania (wybór, układanie). Etap II: tylko wpisywanie. */
export function filterByStage(questions, stage) {
  return questions.filter((question) => (question.type === 'type') === (stage === STAGE_WRITE));
}

/** Pytania, na które ostatnia odpowiedź była błędna. */
export function pickMistakes(questions, lastResults) {
  return questions.filter((question) => lastResults.get(question.id) === false);
}

/**
 * Runda ćwiczeń: najpierw pytania ostatnio błędne, potem jeszcze niewidziane,
 * na końcu już umiane. Kolejność w rundzie jest losowa.
 */
export function buildPracticeSession(questions, topic, lastResults) {
  const pool = questions.filter((question) => topic === ALL_TOPICS || question.topic === topic);
  const chosen = shuffle(pool)
    .sort((a, b) => priorityOf(a, lastResults) - priorityOf(b, lastResults))
    .slice(0, PRACTICE_SIZE);
  return shuffle(chosen);
}

export function buildMistakesSession(questions, lastResults) {
  return shuffle(pickMistakes(questions, lastResults)).slice(0, PRACTICE_SIZE);
}

/** Test: z każdego tematu losujemy tyle pytań, ile wynosi jego testCount. */
export function buildTestSession(questions, topics) {
  const chosen = topics.flatMap((topic) =>
    shuffle(questions.filter((question) => question.topic === topic.id)).slice(0, topic.testCount),
  );
  return shuffle(chosen);
}
