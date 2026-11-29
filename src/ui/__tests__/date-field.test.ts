import { formatDateKey, parseTurkishDate } from '../components/DateField';

describe('tarih alanı yardımcıları', () => {
  it.each([
    ['10.05.2026', '2026-05-10'],
    ['1.5.2026', '2026-05-01'],
    ['01/05/2026', '2026-05-01'],
    ['31.02.2026', null],
    ['2026-05-10', null],
    ['', null],
  ])('%s → %s', (text, expected) => {
    expect(parseTurkishDate(text)).toBe(expected);
  });

  it('Türkçe ay adıyla yazar', () => {
    expect(formatDateKey('2026-05-10', ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs'])).toBe('10 Mayıs 2026');
  });
});
