import { shuffle } from '../logic/shuffle.js';
import { el } from './dom.js';

const MAX_WRONG_OPTIONS = 3;

function choiceInput(question, onSubmit) {
  const wrong = shuffle(question.distractors).slice(0, MAX_WRONG_OPTIONS);
  const options = shuffle([question.answers[0], ...wrong]);
  return el('div', { class: 'options' }, options.map((option) =>
    el('button', { class: 'button option', text: option, onClick: () => onSubmit(option) }),
  ));
}

function typeInput(question, onSubmit) {
  const isNumber = /^\d+$/.test(question.answers[0]);
  const input = el('input', {
    class: 'text-input',
    type: 'text',
    placeholder: 'Wpisz odpowiedź',
    autocomplete: 'off',
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    inputmode: isNumber ? 'numeric' : 'text',
  });
  const handleSubmit = (event) => {
    event.preventDefault();
    if (input.value.trim() !== '') onSubmit(input.value);
  };
  const form = el('form', { class: 'stack', onSubmit: handleSubmit }, [
    input,
    el('button', { class: 'button button-primary', type: 'submit', text: 'Sprawdź' }),
  ]);
  queueMicrotask(() => input.focus());
  return form;
}

/** Wyrazy pytania do ułożenia: bez znaku zapytania, pierwszy wyraz małą literą. */
function wordsOf(sentence) {
  const words = sentence.replace(/[?.!]$/, '').split(' ');
  return [words[0].toLowerCase(), ...words.slice(1)];
}

function orderInput(question, onSubmit) {
  const bank = shuffle(wordsOf(question.answers[0]).map((word, id) => ({ id, word })));
  const picked = [];
  const container = el('div', { class: 'stack' });

  const tile = (item, onClick) => el('button', { class: 'tile', text: item.word, onClick });
  const move = (from, to, item) => {
    from.splice(from.indexOf(item), 1);
    to.push(item);
    render();
  };
  const handleCheck = () => onSubmit(picked.map((item) => item.word).join(' '));

  function render() {
    const answerRow = el('div', { class: 'tile-row tile-answer' }, [
      ...picked.map((item) => tile(item, () => move(picked, bank, item))),
      el('span', { class: 'tile-mark', text: '?' }),
    ]);
    const bankRow = el('div', { class: 'tile-row' }, bank.map((item) => tile(item, () => move(bank, picked, item))));
    const check = el('button', { class: 'button button-primary', text: 'Sprawdź', onClick: handleCheck });
    check.disabled = bank.length > 0;
    container.replaceChildren(answerRow, bankRow, check);
  }

  render();
  return container;
}

/** Pole odpowiedzi właściwe dla typu pytania. onSubmit dostaje tekst odpowiedzi. */
export function renderAnswerInput(question, onSubmit) {
  if (question.type === 'choice') return choiceInput(question, onSubmit);
  if (question.type === 'order') return orderInput(question, onSubmit);
  return typeInput(question, onSubmit);
}
