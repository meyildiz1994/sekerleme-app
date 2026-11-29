import samplePlan from '../../../config/sleep-plan.json';
import { parseSleepPlan } from './plan';
import type { SleepPlan } from './schema';

const parsed = parseSleepPlan(samplePlan);
if (!parsed.ok) {
  // Uygulamayla gelen yedek plan her zaman geçerli olmalı; testler bunu garanti eder.
  throw new Error(`config/sleep-plan.json geçersiz:\n${parsed.errors.join('\n')}`);
}

/** Uygulamayla gelen yedek plan. Uzaktan yeni sürüm gelmezse ya da bozuksa bu kullanılır. */
export const bundledSleepPlan: SleepPlan = parsed.plan;
