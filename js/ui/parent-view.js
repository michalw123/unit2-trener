import { ALL_TOPICS, MISTAKES, STAGE_WRITE } from '../logic/build-session.js';
import { countHints, scoreSession } from '../logic/stats.js';
import { el, formatDuration, show } from './dom.js';

const MAX_MISTAKES_SHOWN = 15;
const DATE_FORMAT = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'short', timeStyle: 'short' });

function percentOf(correct, total) {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

function statTile(value, label) {
  return el('div', { class: 'stat' }, [
    el('span', { class: 'stat-value', text: value }),
    el('span', { class: 'stat-label', text: label }),
  ]);
}

function topicRow(topic, result) {
  const percent = result ? percentOf(result.correct, result.total) : 0;
  const detail = result ? `${percent}%  (${result.correct} / ${result.total})` : 'jeszcze nie ćwiczone';
  return el('li', { class: 'bar-row' }, [
    el('span', { text: `${topic.icon} ${topic.label}` }),
    el('progress', { max: '100', value: String(percent) }),
    el('span', { class: 'muted', text: detail }),
  ]);
}

function sessionLabel(session, topics) {
  if (session.mode === 'test') return 'Test';
  if (session.topic === MISTAKES) return 'Ćwiczenia: powtórka błędów';
  const stage = session.stage === STAGE_WRITE ? 'Etap II' : 'Etap I';
  if (session.topic === ALL_TOPICS) return `${stage}: wszystko`;
  return `${stage}: ${topics.find((topic) => topic.id === session.topic).label}`;
}

function sessionRow(session, topics) {
  const score = scoreSession(session);
  const isUnfinished = score.total < session.plannedCount;
  const hints = countHints(session.answers);
  const result = `${score.correct} / ${score.total} (${score.percent}%)${isUnfinished ? ' – przerwane' : ''}`;
  return el('tr', { class: session.mode === 'test' ? 'is-test' : '' }, [
    el('td', { text: DATE_FORMAT.format(new Date(session.startedAt)) }),
    el('td', { text: sessionLabel(session, topics) }),
    el('td', { text: result }),
    el('td', { text: hints > 0 ? `💡 ${hints}` : '–' }),
    el('td', { text: formatDuration(session.durationSeconds) }),
  ]);
}

function mistakeRow(mistake, question) {
  return el('li', { class: 'mistake' }, [
    el('p', { class: 'mistake-question', text: `${question.text || question.prompt}  (błędów: ${mistake.wrongCount})` }),
    el('p', { text: `Ostatnio wpisał: ${mistake.lastGiven}` }),
    el('p', { class: 'feedback-answer', text: `Poprawnie: ${question.answers[0]}` }),
  ]);
}

function sessionsTable(sessions, topics) {
  const head = el('tr', {}, ['Kiedy', 'Co', 'Wynik', 'Podpowiedzi', 'Czas'].map((text) => el('th', { text })));
  const rows = [...sessions].reverse().map((session) => sessionRow(session, topics));
  return el('div', { class: 'table-wrap' }, [el('table', {}, [el('thead', {}, [head]), el('tbody', {}, rows)])]);
}

/**
 * Statystyki dla rodzica.
 * props: { sessions, summary, topics, questionsById, onHome() }
 */
export function showParent(root, props) {
  const { sessions, summary, topics, questionsById, onHome } = props;
  const back = el('button', { class: 'link', text: '← Wróć', onClick: onHome });
  if (sessions.length === 0) {
    show(root, [back, el('h1', { text: 'Statystyki' }), el('p', { text: 'Jeszcze nic tu nie ma. Statystyki pojawią się po pierwszych ćwiczeniach.' })]);
    return;
  }
  const mistakes = summary.mistakes.slice(0, MAX_MISTAKES_SHOWN);

  show(root, [
    back,
    el('h1', { text: 'Statystyki' }),
    el('section', { class: 'stat-grid' }, [
      statTile(`${percentOf(summary.totalCorrect, summary.totalAnswers)}%`, 'dobrych odpowiedzi'),
      statTile(String(summary.totalAnswers), 'odpowiedzi łącznie'),
      statTile(String(summary.totalHints), 'użytych podpowiedzi'),
      statTile(formatDuration(summary.totalSeconds), 'czas nauki'),
      statTile(String(summary.practiceDays), 'dni z nauką'),
    ]),
    el('h2', { text: 'Tematy' }),
    el('ul', { class: 'bar-list' }, topics.map((topic) => topicRow(topic, summary.byTopic[topic.id]))),
    el('h2', { text: 'Historia (testy wyróżnione)' }),
    sessionsTable(sessions, topics),
    el('h2', { text: 'Najczęstsze błędy' }),
    mistakes.length === 0
      ? el('p', { text: 'Brak błędów.' })
      : el('ul', { class: 'mistake-list' }, mistakes.map((mistake) => mistakeRow(mistake, questionsById.get(mistake.questionId)))),
  ]);
}
