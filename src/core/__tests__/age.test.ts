import { getAge } from '../age/age';
import { at } from '../test-utils';

describe('getAge', () => {
  it('zamanında doğan bebeğin yaşını ay olarak hesaplar', () => {
    const age = getAge({ birthDate: '2026-05-30' }, at('12:00'));
    expect(age.chronologicalMonths).toBe(6);
    expect(age.planAgeMonths).toBe(6);
    expect(age.isCorrected).toBe(false);
  });

  it('erken doğan bebekte planı düzeltilmiş yaşa göre seçer', () => {
    // 8 hafta erken: tahmini doğum 25 Temmuz, doğum 30 Mayıs
    const age = getAge({ birthDate: '2026-05-30', dueDate: '2026-07-25' }, at('12:00'));
    expect(age.chronologicalMonths).toBe(6);
    expect(age.isCorrected).toBe(true);
    expect(age.planAgeMonths).toBe(4);
  });

  it('24 aydan sonra düzeltmeyi bırakır', () => {
    const age = getAge({ birthDate: '2024-10-01', dueDate: '2024-11-15' }, at('12:00'));
    expect(age.chronologicalMonths).toBeGreaterThanOrEqual(24);
    expect(age.isCorrected).toBe(false);
    expect(age.planAgeMonths).toBe(age.chronologicalMonths);
  });

  it('tahmini doğum tarihi doğumdan önceyse düzeltme yapmaz', () => {
    const age = getAge({ birthDate: '2026-05-30', dueDate: '2026-05-20' }, at('12:00'));
    expect(age.isCorrected).toBe(false);
  });

  it('yeni doğan için 0 ay döner, gelecek tarihte eksiye düşmez', () => {
    expect(getAge({ birthDate: '2026-11-25' }, at('12:00')).planAgeMonths).toBe(0);
    expect(getAge({ birthDate: '2026-12-25' }, at('12:00')).chronologicalDays).toBe(0);
  });

  it('geçersiz tarihte hata verir', () => {
    expect(() => getAge({ birthDate: '30.05.2026' }, at('12:00'))).toThrow();
  });
});
