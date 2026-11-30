import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { RecipeMatch } from '@/core';
import { FOOD_BY_ID } from '@/content/food/foods';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

import { FoodIcon } from './FoodIcon';
import { allergenNames, recipeMeta } from './labels';

/** Tarif kartı: ana malzemenin simgesi, ad, yaş/süre/doku; eksik malzeme ve alerjen notu */
export function RecipeRow({ match }: { match: RecipeMatch }) {
  const { colors } = useAppTheme();
  const { openPaywall } = usePremium();
  const { recipe, missing, untriedAllergens, locked } = match;
  const lead = recipe.ingredients.find((i) => !FOOD_BY_ID.get(i.food)?.pantry) ?? recipe.ingredients[0];
  const leadFood = FOOD_BY_ID.get(lead.food);
  const missingName = missing.length ? FOOD_BY_ID.get(missing[0])?.name ?? missing[0] : null;
  const allergens = [...new Set(untriedAllergens.map((f) => f.allergen!))];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.name}. ${recipeMeta(recipe)}${locked ? `. ${tr.premium.badge}` : ''}`}
      onPress={() =>
        locked ? openPaywall() : router.push({ pathname: '/ek-gida/tarif/[id]', params: { id: recipe.id } })
      }
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.icon, { backgroundColor: colors.surfaceRaised }]}>
        <FoodIcon id={lead.food} name={leadFood?.name ?? recipe.name} size={44} />
      </View>
      <View style={styles.flex}>
        <AppText variant="label">{recipe.name}</AppText>
        <AppText variant="caption" tone="secondary">
          {recipeMeta(recipe)}
        </AppText>
        {missingName ? (
          <AppText variant="caption" tone="secondary">
            {tr.food.results.missing(missingName)}
          </AppText>
        ) : null}
        {allergens.length ? (
          <AppText variant="caption" style={{ color: colors.caution }}>
            {`${tr.food.allergen}: ${allergenNames(allergens)}`}
          </AppText>
        ) : null}
      </View>
      {locked ? (
        <SymbolView name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }} size={16} tintColor={colors.textSecondary} />
      ) : (
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={colors.textSecondary} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm + 4,
  },
  icon: { width: 60, height: 60, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
