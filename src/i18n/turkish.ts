/** Türkçe ek yardımcıları (ses uyumu). */

const BACK_UNROUNDED = 'aı';
const FRONT_UNROUNDED = 'ei';
const BACK_ROUNDED = 'ou';
const FRONT_ROUNDED = 'öü';
const VOWELS = BACK_UNROUNDED + FRONT_UNROUNDED + BACK_ROUNDED + FRONT_ROUNDED + 'âîû';

/** İsim tamlaması eki: "Efnan Arya" → "Efnan Arya'nın", "Elif" → "Elif'in". Ad yoksa "Bebeğinin". */
export function possessive(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'Bebeğinin';
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  const letters = [...lower].filter((c) => VOWELS.includes(c));
  const last = letters.at(-1) ?? 'e';
  const vowel = BACK_UNROUNDED.includes(last) || last === 'â'
    ? 'ı'
    : BACK_ROUNDED.includes(last) || last === 'û'
      ? 'u'
      : FRONT_ROUNDED.includes(last)
        ? 'ü'
        : 'i';
  const endsWithVowel = VOWELS.includes(lower.at(-1) ?? '');
  return `${trimmed}'${endsWithVowel ? 'n' : ''}${vowel}n`;
}

const UNIT_LOCATIVE = ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'];
const TENS_LOCATIVE = ['da', 'da', 'de', 'da', 'ta', 'de'];

function numberLocative(value: number): string {
  if (value === 0) return 'da'; // sıfır
  return value % 10 !== 0 ? UNIT_LOCATIVE[value % 10] : TENS_LOCATIVE[Math.floor(value / 10) % 10];
}

/** Saat bulunma eki, okunuşa göre: "11:26" → "11:26'da", "14:40" → "14:40'ta", "09:00" → "09:00'da" */
export function atClock(clock: string): string {
  const [h, m] = clock.split(':').map(Number);
  return `${clock}'${numberLocative(m === 0 ? h : m)}`;
}
