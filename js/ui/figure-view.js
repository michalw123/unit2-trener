import { layoutFigure } from '../logic/figure-geometry.js';
import { el } from './dom.js';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function svgNode(tag, attributes, text = '') {
  const node = document.createElementNS(SVG_NAMESPACE, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  node.textContent = text;
  return node;
}

/** Rysunek poglądowy do zadania (opis rysunku: patrz layoutFigure). */
export function renderFigure(spec) {
  const { segments, labels } = layoutFigure(spec);
  const svg = svgNode('svg', { viewBox: '0 0 300 200', class: 'figure-svg', role: 'img', 'aria-label': 'Rysunek do zadania' });
  svg.append(
    ...segments.map(({ role, ...ends }) => svgNode('line', { ...ends, class: `figure-${role}` })),
    ...labels.map(({ x, y, text, role }) => svgNode('text', { x, y, class: `figure-label-${role}` }, text)),
  );
  return el('figure', { class: 'figure' }, [svg, el('figcaption', { text: 'Rysunek poglądowy – licz, nie mierz.' })]);
}
