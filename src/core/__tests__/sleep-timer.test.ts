import { FADE_OUT_MS, formatRemaining, timerFinished, timerVolume } from '../audio/sleepTimer';

describe('kapanma zamanlayıcısı', () => {
  const end = 1_000_000;

  it('zamanlayıcı yoksa ses değişmez', () => {
    expect(timerVolume(0, null, 0.8)).toBe(0.8);
    expect(timerFinished(0, null)).toBe(false);
  });

  it('son dakikaya kadar tam ses, sonra yavaşça kısılır ve sıfırda biter', () => {
    expect(timerVolume(end - FADE_OUT_MS - 1, end)).toBe(1);
    const half = timerVolume(end - FADE_OUT_MS / 2, end);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(0.5);
    expect(timerVolume(end - 1000, end)).toBeLessThan(timerVolume(end - 2000, end));
    expect(timerVolume(end, end)).toBe(0);
    expect(timerFinished(end, end)).toBe(true);
  });

  it('kalan süreyi dakika:saniye yazar', () => {
    expect(formatRemaining(end - 23 * 60_000 - 41_000, end)).toBe('23:41');
    expect(formatRemaining(end + 5000, end)).toBe('0:00');
  });
});
