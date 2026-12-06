/**
 * Premium (tek seferlik satın alma) ile açılan özellikler.
 * Ücretsiz sürümde uyku planı, kayıt, makale başlıkları ve temel hatırlatmalar her zaman açıktır.
 */
export type PremiumFeature = 'sleepTraining' | 'smartReminders' | 'sleepTimer' | 'ownVoice' | 'charts' | 'doctorReport' | 'allRecipes' | 'weeklyMenu' | 'articles' | 'foodGuides';

export const PREMIUM_FEATURES: readonly PremiumFeature[] = [
  'sleepTraining',
  'smartReminders',
  'sleepTimer',
  'ownVoice',
  'charts',
  'doctorReport',
  'allRecipes',
  'weeklyMenu',
  'articles',
  'foodGuides',
];

/**
 * Kilitler açık mı. false yapılırsa tüm premium özellikler herkese açılır
 * (ör. test sürümünde ya da kampanya döneminde).
 */
export const PREMIUM_LOCKS_ENABLED = true;

export function hasPremiumFeature(feature: PremiumFeature, isPremium: boolean): boolean {
  return isPremium || !PREMIUM_LOCKS_ENABLED || !PREMIUM_FEATURES.includes(feature);
}
