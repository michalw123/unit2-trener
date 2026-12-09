// Układ rysunków pomocniczych w polu 300 × 200 (oś y w dół, jak w SVG).
// Rysunki są poglądowe – nie zachowują dokładnych miar kątów.

const TILT_DEGREES = 60;
const MARK_SIZE = 9;
const MIN_LABEL_DISTANCE = 20;
const MAX_LABEL_DISTANCE = 55;
const SHORT_LABEL_LENGTH = 3;
const EXTRA_DISTANCE_PER_CHARACTER = 6;

const TRIANGLES = {
  scalene: { A: [40, 170], B: [260, 170], C: [115, 40] },
  isosceles: { A: [70, 170], B: [230, 170], C: [150, 35] },
  right: { A: [60, 170], B: [250, 170], C: [60, 50] },
};

const QUADS = {
  parallelogram: { A: [40, 160], B: [210, 160], C: [260, 50], D: [90, 50] },
  rhombus: { A: [50, 150], B: [170, 150], C: [250, 60], D: [130, 60] },
  trapezoid: { A: [30, 160], B: [270, 160], C: [190, 50], D: [70, 50] },
  isoTrapezoid: { A: [40, 160], B: [260, 160], C: [200, 50], D: [100, 50] },
  rightTrapezoid: { A: [60, 160], B: [260, 160], C: [190, 50], D: [60, 50] },
  kite: { A: [150, 190], B: [225, 85], C: [150, 30], D: [75, 85] },
  general: { A: [40, 160], B: [250, 170], C: [220, 60], D: [90, 40] },
};

function segment(from, to, role = 'line') {
  return { x1: from[0], y1: from[1], x2: to[0], y2: to[1], role };
}

function unit(from, to) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
}

function move(point, direction, distance) {
  return [point[0] + direction[0] * distance, point[1] + direction[1] * distance];
}

function label(point, text, role = 'angle') {
  return { x: point[0], y: point[1], text, role };
}

/** Kierunek o danym kącie (w stopniach, przeciwnie do wskazówek zegara, 0 = w prawo). */
function direction(degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [Math.cos(radians), -Math.sin(radians)];
}

/** Napis w środku kąta o wierzchołku vertex i ramionach w stronę first i second (im ostrzejszy kąt i dłuższy napis, tym dalej). */
function insideLabel(vertex, first, second, text) {
  const a = unit(vertex, first);
  const b = unit(vertex, second);
  const halfAngle = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
  const distance = Math.min(MAX_LABEL_DISTANCE, Math.max(MIN_LABEL_DISTANCE, (9 + 2.4 * text.length) / Math.sin(halfAngle)));
  return label(move(vertex, unit([0, 0], [a[0] + b[0], a[1] + b[1]]), distance), text);
}

/** Znaczek kąta prostego przy punkcie corner, między kierunkami do first i second. */
function rightAngleMark(corner, first, second) {
  const a = move(corner, unit(corner, first), MARK_SIZE);
  const b = move(corner, unit(corner, second), MARK_SIZE);
  const far = [a[0] + b[0] - corner[0], a[1] + b[1] - corner[1]];
  return [segment(a, far, 'mark'), segment(far, b, 'mark')];
}

/** Napisy w czterech kątach przy przecięciu prostej poziomej z ukośną: a, b, c, d. */
function crossLabels(center, labels, distance) {
  const sectors = { a: [0, TILT_DEGREES], b: [TILT_DEGREES, 180], c: [180, 180 + TILT_DEGREES], d: [180 + TILT_DEGREES, 360] };
  return Object.entries(labels).map(([key, text]) => {
    const [start, end] = sectors[key];
    const extra = EXTRA_DISTANCE_PER_CHARACTER * Math.max(0, text.length - SHORT_LABEL_LENGTH);
    return label(move(center, direction((start + end) / 2), distance + extra), text);
  });
}

function layoutStraight(spec) {
  const origin = [150, 150];
  const size = 180 / spec.parts.length;
  const rays = spec.parts.slice(1).map((_, index) => segment(origin, move(origin, direction(size * (index + 1)), 125)));
  return {
    segments: [segment([15, 150], [285, 150]), ...rays],
    labels: spec.parts.map((text, index) => label(move(origin, direction(size * (index + 0.5)), 70), text)),
  };
}

function layoutCross(spec) {
  const center = [150, 100];
  const slanted = direction(TILT_DEGREES);
  return {
    segments: [segment([30, 100], [270, 100]), segment(move(center, slanted, -110), move(center, slanted, 110))],
    labels: crossLabels(center, spec.labels, 40),
  };
}

function layoutParallel(spec) {
  const top = [172, 65];
  const slanted = direction(TILT_DEGREES);
  const bottom = move(top, slanted, -80 / Math.sin((TILT_DEGREES * Math.PI) / 180));
  return {
    segments: [
      segment([25, top[1]], [272, top[1]]),
      segment([25, bottom[1]], [272, bottom[1]]),
      segment(move(top, slanted, 55), move(bottom, slanted, -55)),
    ],
    labels: [
      label([286, top[1]], 'a', 'name'),
      label([286, bottom[1]], 'b', 'name'),
      ...crossLabels(top, spec.top ?? {}, 30),
      ...crossLabels(bottom, spec.bottom ?? {}, 30),
    ],
  };
}

function altitudeParts(points, from) {
  const [first, second] = ['A', 'B', 'C'].filter((name) => name !== from).map((name) => points[name]);
  const side = unit(first, second);
  const offset = (points[from][0] - first[0]) * side[0] + (points[from][1] - first[1]) * side[1];
  const foot = move(first, side, offset);
  return {
    segments: [segment(points[from], foot, 'thin'), ...rightAngleMark(foot, first, points[from])],
    labels: [label(move(foot, unit(points[from], foot), 13), 'D', 'name')],
  };
}

function tickMark(from, to) {
  const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const along = unit(from, to);
  const across = [-along[1], along[0]];
  return segment(move(middle, across, -6), move(middle, across, 6), 'mark');
}

function polygonLabels(points, spec) {
  const names = Object.keys(points);
  const center = names.reduce((sum, name) => [sum[0] + points[name][0] / names.length, sum[1] + points[name][1] / names.length], [0, 0]);
  const angles = Object.entries(spec.labels ?? {}).map(([name, text]) => {
    const index = names.indexOf(name);
    const previous = points[names[(index + names.length - 1) % names.length]];
    const next = points[names[(index + 1) % names.length]];
    return insideLabel(points[name], previous, next, text);
  });
  const letters = spec.letters ? names.map((name) => label(move(points[name], unit(center, points[name]), 13), name, 'name')) : [];
  return [...angles, ...letters];
}

function layoutTriangle(spec) {
  const points = TRIANGLES[spec.shape ?? 'scalene'];
  const { A, B, C } = points;
  const segments = [segment(A, B), segment(B, C), segment(C, A)];
  if (spec.shape === 'isosceles') segments.push(tickMark(A, C), tickMark(B, C));
  if (spec.shape === 'right') segments.push(...rightAngleMark(A, B, C));
  const altitude = spec.altitude ? altitudeParts(points, spec.altitude) : { segments: [], labels: [] };
  return {
    segments: [...segments, ...altitude.segments],
    labels: [...polygonLabels(points, spec), ...altitude.labels],
  };
}

function layoutQuad(spec) {
  const points = QUADS[spec.shape];
  const { A, B, C, D } = points;
  const segments = [segment(A, B), segment(B, C), segment(C, D), segment(D, A)];
  if (spec.shape === 'rightTrapezoid') segments.push(...rightAngleMark(A, B, D), ...rightAngleMark(D, A, C));
  return { segments, labels: polygonLabels(points, spec) };
}

const LAYOUTS = {
  straight: layoutStraight,
  cross: layoutCross,
  parallel: layoutParallel,
  triangle: layoutTriangle,
  quad: layoutQuad,
};

/**
 * Zamienia opis rysunku na odcinki i napisy do narysowania.
 * Zwraca { segments: [{x1, y1, x2, y2, role}], labels: [{x, y, text, role}] }.
 */
export function layoutFigure(spec) {
  const layout = LAYOUTS[spec.kind];
  if (!layout) throw new RangeError(`Nieznany rodzaj rysunku: ${spec.kind}`);
  return layout(spec);
}
