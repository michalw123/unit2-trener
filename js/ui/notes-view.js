import { el, show } from './dom.js';
import { renderFigure } from './figure-view.js';

function noteCard(note) {
  return el('section', { class: 'note' }, [
    el('h2', { text: note.title }),
    ...(note.figures ?? []).map(renderFigure),
    el('ul', {}, note.points.map((point) => el('li', { text: point }))),
  ]);
}

/**
 * Ściąga: najważniejsze reguły z rysunkami.
 * props: { notes: [{ title, points, figures? }], onHome() }
 */
export function showNotes(root, props) {
  const { notes, onHome } = props;
  show(root, [
    el('button', { class: 'link', text: '← Wróć', onClick: onHome }),
    el('header', { class: 'hero' }, [
      el('h1', { text: '📖 Ściąga' }),
      el('p', { text: 'Przeczytaj powoli, potem przejdź do ćwiczeń. Wracaj tu, gdy coś się myli.' }),
    ]),
    ...notes.map(noteCard),
    el('button', { class: 'button button-primary', text: 'Umiem – idę ćwiczyć', onClick: onHome }),
  ]);
}
