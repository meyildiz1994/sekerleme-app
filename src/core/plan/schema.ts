import { z } from 'zod';

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Saat "HH:MM" biçiminde olmalı');

const minuteRange = z
  .object({ min: z.number().int().positive(), max: z.number().int().positive() })
  .refine((r) => r.min <= r.max, 'min, max değerinden büyük olamaz');

const numberRange = z
  .object({ min: z.number().nonnegative(), max: z.number().nonnegative() })
  .refine((r) => r.min <= r.max, 'min, max değerinden büyük olamaz');

const timeRange = z
  .object({ earliest: hhmm, latest: hhmm })
  .refine((r) => r.earliest <= r.latest, 'earliest, latest değerinden sonra olamaz');

export const planBandSchema = z
  .object({
    id: z.string().min(1),
    /** from dahil, to hariç (ay) */
    ageMonths: z.object({ from: z.number().int().min(0), to: z.number().int().positive() }),
    morningWake: timeRange,
    napCount: z.object({ min: z.number().int().min(0), max: z.number().int().min(0) }),
    /** Her gündüz uykusundan önceki uyanıklık süresi (dk). Sıra: 1. uyku, 2. uyku, ... */
    wakeWindowsMin: z.array(minuteRange),
    /** Son uyanıştan akşam yatışına kadar uyanıklık süresi (dk) */
    bedtimeWakeWindowMin: minuteRange,
    /** Plan ekranında tahmin için varsayılan gündüz uykusu süresi (dk) */
    typicalNapMin: z.number().int().positive(),
    /** Bu süre dolunca "uyandırma zamanı" bildirimi (dk) */
    maxNapMin: z.number().int().positive(),
    /** İsteğe bağlı: her gündüz uykusunun kendi en uzun süresi (dk). Sıra: 1. uyku, 2. uyku, ... */
    napMaxMin: z.array(z.number().int().positive()).optional(),
    /** Bundan kısa gündüz uykusu "kısa uyku" sayılır (dk) */
    shortNapThresholdMin: z.number().int().positive(),
    bedtime: timeRange,
    totalSleepHours: numberRange,
    daytimeSleepHours: numberRange.nullable(),
  })
  .refine((b) => b.ageMonths.from < b.ageMonths.to, { message: 'ageMonths.from < ageMonths.to olmalı' })
  .refine((b) => b.napCount.min <= b.napCount.max, { message: 'napCount.min <= napCount.max olmalı' })
  .refine((b) => b.wakeWindowsMin.length === b.napCount.max, {
    message: 'wakeWindowsMin, napCount.max kadar eleman içermeli',
  })
  .refine((b) => !b.napMaxMin || b.napMaxMin.length === b.napCount.max, {
    message: 'napMaxMin, napCount.max kadar eleman içermeli',
  });

export const sleepPlanSchema = z
  .object({
    schemaVersion: z.literal(1),
    planVersion: z.string().min(1),
    isSampleData: z.boolean(),
    sampleNotice: z.string().nullable(),
    reviewedBy: z.string().nullable(),
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })),
    bands: z.array(planBandSchema).min(1),
  })
  .superRefine((plan, ctx) => {
    const sorted = [...plan.bands].sort((a, b) => a.ageMonths.from - b.ageMonths.from);
    if (sorted[0].ageMonths.from !== 0) {
      ctx.addIssue({ code: 'custom', message: 'İlk bant 0. aydan başlamalı', path: ['bands'] });
    }
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].ageMonths.from !== sorted[i - 1].ageMonths.to) {
        ctx.addIssue({
          code: 'custom',
          message: `Bantlar arasında boşluk veya çakışma var: ${sorted[i - 1].id} → ${sorted[i].id}`,
          path: ['bands'],
        });
      }
    }
    if (plan.isSampleData && !plan.sampleNotice) {
      ctx.addIssue({ code: 'custom', message: 'Örnek veride sampleNotice zorunlu', path: ['sampleNotice'] });
    }
  });

export type PlanBand = z.infer<typeof planBandSchema>;
export type SleepPlan = z.infer<typeof sleepPlanSchema>;
