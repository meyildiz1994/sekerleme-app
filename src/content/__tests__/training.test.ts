import { TRAINING_CORE_DAYS, TRAINING_METHODS } from '@/core';

import { DAILY_STEPS, METHOD_INFO, PREP_CHECKLIST, stepsFor, TRAINING_DAYS, TRAINING_TEXT } from '../training';

describe('uyku eğitimi içeriği', () => {
  it('14 gün sırayla tanımlı', () => {
    expect(TRAINING_DAYS.map((d) => d.day)).toEqual(Array.from({ length: TRAINING_CORE_DAYS }, (_, i) => i + 1));
  });

  it('her yöntem için her gün en az bir adım var ve kimlikler tekil', () => {
    for (const method of TRAINING_METHODS) {
      expect(METHOD_INFO[method].title).toBeTruthy();
      for (const day of TRAINING_DAYS) {
        const ids = stepsFor(day, method).map((s) => s.id);
        expect(ids.length).toBeGreaterThan(0);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
    for (const list of [DAILY_STEPS, PREP_CHECKLIST]) {
      expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    }
  });

  it('garanti vaadi yok, tıbbi uyarı var', () => {
    const all = JSON.stringify({ TRAINING_DAYS, TRAINING_TEXT, METHOD_INFO }).toLocaleLowerCase('tr');
    expect(all).not.toMatch(/garanti ed(er|iyoruz)|kesin sonuç|günde garanti/);
    expect(TRAINING_TEXT.disclaimer).toMatch(/tıbbi tavsiyenin yerine geçmez/i);
  });
});
