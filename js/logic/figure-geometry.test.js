import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { layoutFigure } from './figure-geometry.js';

const WIDTH = 300;
const HEIGHT = 200;

function labelOf(figure, text) {
  return figure.labels.find((item) => item.text === text);
}

function isInsideTriangle(point, [a, b, c]) {
  const side = (p, q) => (q[0] - p[0]) * (point.y - p[1]) - (q[1] - p[1]) * (point.x - p[0]);
  const signs = [side(a, b), side(b, c), side(c, a)].map(Math.sign);
  return signs.every((sign) => sign === signs[0]);
}

describe('layoutFigure', () => {
  it('places vertical angles on opposite sides of two crossing lines', () => {
    const figure = layoutFigure({ kind: 'cross', labels: { a: '64°', c: 'α', b: 'β' } });
    assert.equal(figure.segments.length, 2);
    const [given, vertical, adjacent] = ['64°', 'α', 'β'].map((text) => labelOf(figure, text));
    assert.ok(given.x > 150 && given.y < 100);
    assert.ok(vertical.x < 150 && vertical.y > 100);
    assert.ok(adjacent.x < given.x && adjacent.y < 100);
  });

  it('places corresponding angles in the same spot at both parallel lines', () => {
    const figure = layoutFigure({ kind: 'parallel', top: { a: '74°' }, bottom: { a: 'α' } });
    const [top, bottom] = [labelOf(figure, '74°'), labelOf(figure, 'α')];
    assert.equal(Math.round(bottom.y - top.y), 80);
    assert.ok(bottom.x < top.x);
    assert.deepEqual(figure.labels.filter((item) => item.role === 'name').map((item) => item.text), ['a', 'b']);
  });

  it('places alternate angles between the parallel lines', () => {
    const figure = layoutFigure({ kind: 'parallel', top: { c: 'α' }, bottom: { a: 'β' } });
    const [top, bottom] = [labelOf(figure, 'α'), labelOf(figure, 'β')];
    assert.ok(top.y > 65 && top.y < 145);
    assert.ok(bottom.y > 65 && bottom.y < 145);
  });

  it('divides a straight angle into the given number of parts', () => {
    const figure = layoutFigure({ kind: 'straight', parts: ['α', '2α', '3α'] });
    assert.equal(figure.segments.length, 3);
    assert.deepEqual(figure.labels.map((item) => item.text), ['α', '2α', '3α']);
    assert.ok(figure.labels[0].x > figure.labels[1].x && figure.labels[1].x > figure.labels[2].x);
  });

  it('puts angle labels inside the triangle and the altitude foot on the opposite side', () => {
    const figure = layoutFigure({ kind: 'triangle', labels: { A: '35°', B: 'β', C: 'γ' }, altitude: 'C', letters: true });
    const corners = [[40, 170], [260, 170], [115, 40]];
    for (const text of ['35°', 'β', 'γ']) assert.ok(isInsideTriangle(labelOf(figure, text), corners), text);
    const altitude = figure.segments.find((item) => item.role === 'thin');
    assert.deepEqual([altitude.x2, altitude.y2].map(Math.round), [115, 170]);
    assert.ok(labelOf(figure, 'D').y > 170);
  });

  it('marks equal sides of an isosceles triangle and the right angle of a right one', () => {
    const marks = (shape) => layoutFigure({ kind: 'triangle', shape }).segments.filter((item) => item.role === 'mark').length;
    assert.equal(marks('isosceles'), 2);
    assert.equal(marks('right'), 2);
    assert.equal(marks('scalene'), 0);
  });

  it('keeps every quadrilateral label inside the drawing area', () => {
    for (const shape of ['parallelogram', 'rhombus', 'trapezoid', 'isoTrapezoid', 'rightTrapezoid', 'kite', 'general']) {
      const figure = layoutFigure({ kind: 'quad', shape, labels: { A: 'α', B: 'β', C: 'γ', D: 'δ' } });
      assert.equal(figure.segments.filter((item) => item.role === 'line').length, 4, shape);
      for (const item of figure.labels) {
        assert.ok(item.x > 0 && item.x < WIDTH && item.y > 0 && item.y < HEIGHT, `${shape} ${item.text}`);
      }
    }
  });

  it('throws RangeError for an unknown kind of figure', () => {
    assert.throws(() => layoutFigure({ kind: 'circle' }), RangeError);
  });
});
