import { atClock, possessive } from '../turkish';

describe('isim tamlaması eki', () => {
  it.each([
    ['Efnan Arya', "Efnan Arya'nın"],
    ['Elif', "Elif'in"],
    ['Umut', "Umut'un"],
    ['Göktürk', "Göktürk'ün"],
    ['Ece', "Ece'nin"],
    ['Doğu', "Doğu'nun"],
    ['Ali', "Ali'nin"],
    ['Can', "Can'ın"],
    ['', 'Bebeğinin'],
    ['  ', 'Bebeğinin'],
  ])('%s → %s', (name, expected) => {
    expect(possessive(name)).toBe(expected);
  });
});

describe('saat bulunma eki', () => {
  it.each([
    ['11:26', "11:26'da"],
    ['14:40', "14:40'ta"],
    ['14:55', "14:55'te"],
    ['09:00', "09:00'da"],
    ['07:00', "07:00'de"],
    ['20:30', "20:30'da"],
    ['13:13', "13:13'te"],
    ['12:00', "12:00'de"],
    ['10:00', "10:00'da"],
    ['00:00', "00:00'da"],
    ['08:50', "08:50'de"],
  ])('%s → %s', (clock, expected) => {
    expect(atClock(clock)).toBe(expected);
  });
});
