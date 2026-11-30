import { possessive } from '../turkish';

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
