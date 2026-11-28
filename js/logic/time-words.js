const HOUR_WORDS = [
  'twelve', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'eleven',
];
const MINUTE_WORDS = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five' };
const MINUTES_IN_HOUR = 60;
const HALF_HOUR = 30;

/** Zamienia godzinę na angielski zapis słowny, np. (7, 15) -> "quarter past seven". */
export function timeToWords(hour, minute) {
  const isValidHour = Number.isInteger(hour) && hour >= 1 && hour <= 12;
  const isValidMinute = Number.isInteger(minute) && minute >= 0 && minute < 60 && minute % 5 === 0;
  if (!isValidHour || !isValidMinute) {
    throw new RangeError(`Nieobsługiwana godzina: ${hour}.${minute}`);
  }
  const thisHour = HOUR_WORDS[hour % 12];
  const nextHour = HOUR_WORDS[(hour + 1) % 12];
  if (minute === 0) return `${thisHour} o'clock`;
  if (minute === HALF_HOUR) return `half past ${thisHour}`;
  if (minute < HALF_HOUR) return `${MINUTE_WORDS[minute]} past ${thisHour}`;
  return `${MINUTE_WORDS[MINUTES_IN_HOUR - minute]} to ${nextHour}`;
}
