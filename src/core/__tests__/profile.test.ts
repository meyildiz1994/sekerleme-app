import { splitAge, validateBabyProfile, type BabyProfileInput } from '../profile/profile';

const now = new Date(2026, 10, 30, 21, 0);
const base: BabyProfileInput = { name: ' Ada ', birthDate: '2026-05-10', isPreterm: false, dueDate: null };

describe('bebek profili doğrulama', () => {
  it('geçerli profili temizleyip yaşını hesaplar', () => {
    const result = validateBabyProfile(base, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({ name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    expect(result.age.planAgeMonths).toBe(6);
  });

  it('isim boş olabilir', () => {
    expect(validateBabyProfile({ ...base, name: '' }, now).ok).toBe(true);
  });

  it.each([
    [{ birthDate: null }, 'birthDate', 'birthDateRequired'],
    [{ birthDate: '2026-12-01' }, 'birthDate', 'birthDateInFuture'],
    [{ birthDate: '2023-11-01' }, 'birthDate', 'olderThanSupported'],
    [{ isPreterm: true, dueDate: null }, 'dueDate', 'dueDateRequired'],
    [{ isPreterm: true, dueDate: '2026-05-10' }, 'dueDate', 'dueDateNotAfterBirth'],
    [{ isPreterm: true, dueDate: '2026-10-01' }, 'dueDate', 'dueDateTooFar'],
    [{ name: 'x'.repeat(41) }, 'name', 'nameTooLong'],
  ] as const)('%j → %s: %s', (patch, field, code) => {
    const result = validateBabyProfile({ ...base, ...patch }, now);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[field]).toBe(code);
  });

  it('bugün doğan bebek kabul edilir', () => {
    expect(validateBabyProfile({ ...base, birthDate: '2026-11-30' }, now).ok).toBe(true);
  });

  it('erken doğumda düzeltilmiş yaş kullanılır; işaret kalkınca beklenen tarih atılır', () => {
    const preterm = validateBabyProfile({ ...base, isPreterm: true, dueDate: '2026-07-10' }, now);
    expect(preterm.ok && preterm.age).toMatchObject({ isCorrected: true, planAgeMonths: 4 });

    const notPreterm = validateBabyProfile({ ...base, isPreterm: false, dueDate: '2026-07-10' }, now);
    expect(notPreterm.ok && notPreterm.value.dueDate).toBeNull();
  });
});

describe('yaşı ay ve güne ayırma', () => {
  it.each([
    [0, 0, 0],
    [29, 0, 29],
    [31, 1, 0],
    [204, 6, 21],
  ])('%i gün → %i ay %i gün', (days, months, rest) => {
    expect(splitAge(days)).toEqual({ months, days: rest });
  });
});
