import { sleepPlanSchema, type PlanBand, type SleepPlan } from './schema';

export type ParsePlanResult = { ok: true; plan: SleepPlan } | { ok: false; errors: string[] };

/** Uzaktan ya da dosyadan gelen planı doğrular. Bozuksa uygulama yedeğe döner, çökmez. */
export function parseSleepPlan(input: unknown): ParsePlanResult {
  const result = sleepPlanSchema.safeParse(input);
  if (result.success) {
    return { ok: true, plan: result.data };
  }
  return {
    ok: false,
    errors: result.error.issues.map((issue) => `${issue.path.join('.') || '(kök)'}: ${issue.message}`),
  };
}

/** Önce adayı dener, geçersizse yedek planı kullanır. */
export function resolveSleepPlan(candidate: unknown, fallback: SleepPlan): { plan: SleepPlan; usedFallback: boolean } {
  const parsed = parseSleepPlan(candidate);
  return parsed.ok ? { plan: parsed.plan, usedFallback: false } : { plan: fallback, usedFallback: true };
}

export function selectBand(plan: SleepPlan, ageMonths: number): PlanBand {
  const band =
    plan.bands.find((b) => ageMonths >= b.ageMonths.from && ageMonths < b.ageMonths.to) ??
    // 36 aydan büyükse son bant
    [...plan.bands].sort((a, b) => b.ageMonths.to - a.ageMonths.to)[0];
  return band;
}
