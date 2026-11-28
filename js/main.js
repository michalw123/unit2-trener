import { ALL_QUESTIONS, TOPICS } from './data/all-questions.js';
import {
  MISTAKES,
  STAGE_PICK,
  buildMistakesSession,
  buildPracticeSession,
  buildTestSession,
  filterByStage,
  pickMistakes,
} from './logic/build-session.js';
import { loadSessions, saveSession } from './logic/session-store.js';
import { summarizeSessions } from './logic/stats.js';
import { showHome } from './ui/home-view.js';
import { showParent } from './ui/parent-view.js';
import { showQuiz } from './ui/quiz-view.js';
import { showResult } from './ui/result-view.js';

const MILLISECONDS_IN_SECOND = 1000;
const root = document.getElementById('app');
const storage = window.localStorage;
const questionsById = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));

let currentStage = STAGE_PICK;

function pickQuestions(mode, topic, stage, lastResults) {
  if (mode === 'test') return buildTestSession(ALL_QUESTIONS, TOPICS);
  if (topic === MISTAKES) return buildMistakesSession(ALL_QUESTIONS, lastResults);
  return buildPracticeSession(filterByStage(ALL_QUESTIONS, stage), topic, lastResults);
}

function startSession(mode, topic) {
  const { lastResults } = summarizeSessions(loadSessions(storage));
  const isStaged = mode === 'practice' && topic !== MISTAKES;
  const stage = isStaged ? currentStage : null;
  const questions = pickQuestions(mode, topic, stage, lastResults);
  const startedAtMs = Date.now();
  const session = {
    id: String(startedAtMs),
    mode,
    topic,
    stage,
    startedAt: new Date(startedAtMs).toISOString(),
    durationSeconds: 0,
    plannedCount: questions.length,
    answers: [],
  };

  const handleAnswer = (question, given, isCorrect, hasUsedHint) => {
    session.answers.push({ questionId: question.id, topic: question.topic, isCorrect, given, hasUsedHint });
    session.durationSeconds = Math.round((Date.now() - startedAtMs) / MILLISECONDS_IN_SECOND);
    saveSession(storage, session);
  };
  const handleFinish = () =>
    showResult(root, { session, questionsById, onAgain: () => startSession(mode, topic), onHome: goHome });

  showQuiz(root, {
    title: mode === 'test' ? 'Test' : 'Ćwiczenia',
    questions,
    hasFeedback: mode === 'practice',
    onAnswer: handleAnswer,
    onFinish: handleFinish,
    onQuit: goHome,
  });
}

function goParent() {
  const sessions = loadSessions(storage);
  showParent(root, {
    sessions,
    summary: summarizeSessions(sessions),
    topics: TOPICS,
    questionsById,
    onHome: goHome,
  });
}

function goHome() {
  const summary = summarizeSessions(loadSessions(storage));
  showHome(root, {
    topics: TOPICS,
    summary,
    mistakeCount: pickMistakes(ALL_QUESTIONS, summary.lastResults).length,
    stage: currentStage,
    onStageChange: (stage) => {
      currentStage = stage;
      goHome();
    },
    onPractice: (topic) => startSession('practice', topic),
    onTest: () => startSession('test', 'all'),
    onParent: goParent,
  });
}

goHome();
