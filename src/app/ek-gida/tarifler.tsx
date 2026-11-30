import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { matchRecipes, untriedAllergenFoods, type FoodMonth, type Meal, type RecipeMatch } from '@/core';
import { FOOD_BY_ID, FOODS } from '@/content/food/foods';
import { RECIPES } from '@/content/food/recipes';
import { BackBar } from '@/features/food/BackBar';
import { FoodDisclaimer } from '@/features/food/FoodDisclaimer';
import { useFood } from '@/features/food/FoodProvider';
import { RecipeRow } from '@/features/food/RecipeRow';
import { PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, radius, Screen, spacing, useAppTheme } from '@/ui';

type Filter = 'all' | Meal;
const FILTERS: Filter[] = ['all', 'breakfast', 'main', 'snack'];

/** Tarif listesi: seçili malzemelere göre ya da bebeğin ayına uygun tüm tarifler */
export default function RecipesScreen() {
  const { secili } = useLocalSearchParams<{ secili?: string }>();
  const { month, selected, tastings } = useFood();
  const { isPremium } = usePremium();
  const m = month ?? 6;
  const bySelection = secili === '1' && selected.length > 0;

  return (
    <Screen topBar={<BackBar />}>
      {bySelection ? (
        <Matched selected={selected} month={m} isPremium={isPremium} tastings={tastings} />
      ) : (
        <AllRecipes month={m} isPremium={isPremium} tastings={tastings} />
      )}
      <AppText variant="caption" tone="secondary">
        {tr.food.recipe.noSalt}
      </AppText>
      <FoodDisclaimer />
    </Screen>
  );
}

type Tastings = ReturnType<typeof useFood>['tastings'];

function Matched({ selected, month, isPremium, tastings }: { selected: string[]; month: FoodMonth; isPremium: boolean; tastings: Tastings }) {
  const { ready, missingOne } = matchRecipes({ recipes: RECIPES, foods: FOODS, selected, month, tastings, isPremium });
  return (
    <>
      <AppText variant="title" accessibilityRole="header">
        {tr.food.results.title(selected.length)}
      </AppText>
      {ready.length + missingOne.length === 0 ? <AppText tone="secondary">{tr.food.results.empty}</AppText> : null}
      <Group title={tr.food.results.ready} matches={ready} />
      <Group title={tr.food.results.missingOne} matches={missingOne} />
    </>
  );
}

function AllRecipes({ month, isPremium, tastings }: { month: number; isPremium: boolean; tastings: Tastings }) {
  const { colors } = useAppTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const list: RecipeMatch[] = RECIPES.filter((r) => r.minMonth <= month && (filter === 'all' || r.meal === filter))
    .filter((r) => !r.ingredients.some((i) => tastings[i.food]?.reaction === 'reaction'))
    .map((recipe) => ({
      recipe,
      used: [],
      missing: [],
      untriedAllergens: untriedAllergenFoods(recipe, FOOD_BY_ID, tastings),
      locked: !isPremium && !recipe.free,
    }))
    .sort((a, b) => Number(a.locked) - Number(b.locked) || b.recipe.minMonth - a.recipe.minMonth);

  return (
    <>
      <AppText variant="title" accessibilityRole="header">
        {tr.food.results.allTitle}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => {
          const on = f === filter;
          return (
            <Pressable
              key={f}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setFilter(f)}
              style={[styles.chip, { backgroundColor: on ? colors.primary : colors.surface }]}>
              <AppText variant="label" style={{ color: on ? colors.onPrimary : colors.text }}>
                {f === 'all' ? tr.food.results.filterAll : tr.food.meals[f]}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <Group matches={list} />
    </>
  );
}

function Group({ title, matches }: { title?: string; matches: RecipeMatch[] }) {
  if (matches.length === 0) return null;
  const open = matches.filter((x) => !x.locked);
  const locked = matches.filter((x) => x.locked);
  return (
    <View style={styles.group}>
      {title ? <AppText variant="label">{title}</AppText> : null}
      {open.map((x) => (
        <RecipeRow key={x.recipe.id} match={x} />
      ))}
      {locked.length ? (
        <>
          <AppText variant="caption" tone="secondary">
            {tr.food.results.lockedMore(locked.length)}
          </AppText>
          {locked.map((x) => (
            <RecipeRow key={x.recipe.id} match={x} />
          ))}
          <PremiumLock feature="allRecipes" />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  chipRow: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  chip: { minHeight: 40, borderRadius: radius.pill, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center' },
});
