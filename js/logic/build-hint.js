/**
 * Podpowiedź do pytania, która nie zdradza całej odpowiedzi:
 * reguła gramatyczna (jeśli pytanie ją ma), pierwszy wyraz przy układaniu,
 * a w pozostałych pytaniach początek odpowiedzi i jej długość.
 */
export function buildHint(question) {
  if (question.rule) return question.rule;
  const answer = question.answers[0];
  const words = answer.split(' ');
  if (question.type === 'order') return `Pierwszy wyraz: ${words[0]}`;
  const start = answer.match(/^'?./)[0];
  const size = words.length > 1 ? `wyrazów: ${words.length}` : `liter: ${answer.replace(/[^\p{L}\p{N}]/gu, '').length}`;
  return `Zaczyna się na „${start}”, ${size}`;
}
