import { StyleSheet } from 'react-native';

import { allergenReminders, type AllergenReminder } from '@/core';
import { FOODS } from '@/content/food/foods';
import { tr } from '@/i18n/tr';
import { AppText, Card, spacing, useAppTheme } from '@/ui';

import { useNow } from '@/features/day/useNow';

import { useFood } from './FoodProvider';
import { allergenNames } from './labels';

const t = tr.food.allergenTips;

function text(r: AllergenReminder): string {
  switch (r.kind) {
    case 'reaction':
      return t.reaction(r.food.name);
    case 'waiting':
      return t.waiting(r.food.name, r.daysLeft);
    case 'next':
      return t.next(r.food.name);
    case 'keepGiving':
      return t.keepGiving(allergenNames(r.allergens));
  }
}

/** Tadım günlüğüne göre alerjen tanıtım hatırlatmaları (güvenlik bilgisi, herkese açık) */
export function AllergenTips() {
  const { colors } = useAppTheme();
  const { tastings, month } = useFood();
  const now = useNow(60_000);
  const list = allergenReminders(FOODS, tastings, month, now.getTime());
  if (!list.length) return null;
  return (
    <Card style={styles.card}>
      <AppText variant="label">{t.title}</AppText>
      {list.map((r) => (
        <AppText
          key={r.kind + ('food' in r ? r.food.id : '')}
          style={r.kind === 'reaction' ? { color: colors.caution } : undefined}>
          {`•  ${text(r)}`}
        </AppText>
      ))}
      <AppText variant="caption" tone="secondary">
        {t.emergency}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.sm } });
