import {
  changeMethod,
  checkInIntervalsFor,
  currentTrainingDay,
  isStepDone,
  methodsForAge,
  pauseTraining,
  resumeTraining,
  setMorningLog,
  slowDown,
  startTraining,
  summarizeMornings,
  toggleStep,
  trainingAgeGate,
} from '../training/training';

describe('uyku eğitimi', () => {
  it('yaş kapısı: 4 ay altı kapalı, 4–6 ay doktor onayı, 6+ açık', () => {
    expect(trainingAgeGate(3.9)).toBe('tooYoung');
    expect(trainingAgeGate(4)).toBe('needsDoctor');
    expect(trainingAgeGate(5.9)).toBe('needsDoctor');
    expect(trainingAgeGate(6)).toBe('ok');
    expect(methodsForAge(5)).toEqual(['stayClose']);
    expect(methodsForAge(9)).toEqual(['chair', 'checkIn', 'stayClose']);
  });

  it('gün sayısı takvime göre ilerler ve 15. günde sürdürmeye geçer', () => {
    const s = startTraining('chair', '2026-12-01');
    expect(currentTrainingDay(s, '2026-12-01')).toBe(1);
    expect(currentTrainingDay(s, '2026-12-05')).toBe(5);
    expect(currentTrainingDay(s, '2026-12-14')).toBe(14);
    expect(currentTrainingDay(s, '2027-01-20')).toBe(15);
    expect(currentTrainingDay(s, '2026-11-20')).toBe(1);
  });

  it('yavaşlat aynı günde 2 gün daha tutar', () => {
    const s = slowDown(startTraining('checkIn', '2026-12-01'));
    expect(currentTrainingDay(s, '2026-12-04')).toBe(2);
    expect(currentTrainingDay(s, '2026-12-01')).toBe(1);
  });

  it('ara verince gün durur, devam edince kaldığı yerden sürer', () => {
    let s = startTraining('chair', '2026-12-01');
    s = pauseTraining(s, '2026-12-04');
    expect(currentTrainingDay(s, '2026-12-07')).toBe(4);
    s = resumeTraining(s, '2026-12-07');
    expect(s.pausedDays).toBe(3);
    expect(currentTrainingDay(s, '2026-12-07')).toBe(4);
    expect(currentTrainingDay(s, '2026-12-08')).toBe(5);
  });

  it('adımlar gün bazında işaretlenir ve geri alınır', () => {
    let s = startTraining('chair', '2026-12-01');
    s = toggleStep(s, 1, 'tam-rutin');
    expect(isStepDone(s, 1, 'tam-rutin')).toBe(true);
    expect(isStepDone(s, 2, 'tam-rutin')).toBe(false);
    s = toggleStep(s, 1, 'tam-rutin');
    expect(isStepDone(s, 1, 'tam-rutin')).toBe(false);
  });

  it('yöntem değişince 1. günden başlar, sabah kayıtları kalır', () => {
    let s = startTraining('chair', '2026-12-01');
    s = setMorningLog(s, '2026-12-02', { fallAsleepMin: 20, wakings: 2 });
    s = toggleStep(s, 1, 'x');
    const next = changeMethod(s, 'stayClose', '2026-12-05');
    expect(next.method).toBe('stayClose');
    expect(currentTrainingDay(next, '2026-12-05')).toBe(1);
    expect(next.done).toEqual({});
    expect(next.morning['2026-12-02']).toEqual({ fallAsleepMin: 20, wakings: 2 });
  });

  it('sabah kayıtlarının ortalaması aralığa göre alınır', () => {
    let s = startTraining('chair', '2026-12-01');
    s = setMorningLog(s, '2026-12-02', { fallAsleepMin: 30, wakings: 3 });
    s = setMorningLog(s, '2026-12-03', { fallAsleepMin: 20, wakings: 2 });
    s = setMorningLog(s, '2026-12-09', { fallAsleepMin: 5, wakings: 0 });
    expect(summarizeMornings(s, '2026-12-01', '2026-12-03')).toEqual({
      nights: 2,
      avgFallAsleepMin: 25,
      avgWakings: 2.5,
    });
    expect(summarizeMornings(s, '2026-12-04', '2026-12-08')).toBeNull();
  });

  it('kademeli bekleme aralıkları 4. geceden sonra sabit kalır', () => {
    expect(checkInIntervalsFor(1)).toEqual([3, 5, 10]);
    expect(checkInIntervalsFor(4)).toEqual([12, 15, 20]);
    expect(checkInIntervalsFor(12)).toEqual([12, 15, 20]);
  });
});
