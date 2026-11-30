import samplePlan from '../../../config/sleep-plan.json';
import { bundledSleepPlan } from '../plan/default-plan';
import { parseSleepPlan, resolveSleepPlan, selectBand } from '../plan/plan';

const clone = () => JSON.parse(JSON.stringify(samplePlan));

describe('config/sleep-plan.json', () => {
  it('geçerli ve açıkça örnek veri olarak işaretli', () => {
    const parsed = parseSleepPlan(samplePlan);
    expect(parsed.ok).toBe(true);
    expect(bundledSleepPlan.isSampleData).toBe(true);
    expect(bundledSleepPlan.sampleNotice).toMatch(/ÖRNEK VERİ/);
    expect(bundledSleepPlan.reviewedBy).toBeNull();
  });

  it('0–36 ayın her ayı için bir bant var', () => {
    for (let month = 0; month <= 36; month++) {
      const band = selectBand(bundledSleepPlan, month);
      expect(month).toBeGreaterThanOrEqual(band.ageMonths.from);
      expect(month).toBeLessThan(band.ageMonths.to);
    }
  });

  it('yaş büyüdükçe uyanıklık süresi kısalmaz', () => {
    // 3. aydan itibaren eğitmen tablosu; 0–3 ay eski verisiyle aralarında kopukluk var (Emre'ye soruldu)
    const bands = [...bundledSleepPlan.bands]
      .filter((b) => b.ageMonths.from >= 3)
      .sort((a, b) => a.ageMonths.from - b.ageMonths.from);
    for (let i = 1; i < bands.length; i++) {
      expect(bands[i].wakeWindowsMin[0].min).toBeGreaterThanOrEqual(bands[i - 1].wakeWindowsMin[0].min);
    }
  });
});

describe('parseSleepPlan', () => {
  it('bantlar arasında boşluk varsa reddeder', () => {
    const plan = clone();
    plan.bands[1].ageMonths.from = 3;
    const parsed = parseSleepPlan(plan);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.join()).toMatch(/boşluk/);
  });

  it('bozuk saat biçimini reddeder', () => {
    const plan = clone();
    plan.bands[0].bedtime.latest = '25:00';
    expect(parseSleepPlan(plan).ok).toBe(false);
  });

  it('uyanıklık süresi sayısı uyku sayısıyla uyuşmazsa reddeder', () => {
    const plan = clone();
    plan.bands[2].wakeWindowsMin.pop();
    expect(parseSleepPlan(plan).ok).toBe(false);
  });

  it('örnek veride uyarı metni zorunlu', () => {
    const plan = clone();
    plan.sampleNotice = null;
    expect(parseSleepPlan(plan).ok).toBe(false);
  });
});

describe('resolveSleepPlan', () => {
  it('uzaktan gelen plan bozuksa yedeğe döner', () => {
    const result = resolveSleepPlan({ hello: 'world' }, bundledSleepPlan);
    expect(result.usedFallback).toBe(true);
    expect(result.plan).toBe(bundledSleepPlan);
  });

  it('geçerli planı kullanır', () => {
    const remote = { ...clone(), planVersion: '2027.01' };
    const result = resolveSleepPlan(remote, bundledSleepPlan);
    expect(result.usedFallback).toBe(false);
    expect(result.plan.planVersion).toBe('2027.01');
  });
});
