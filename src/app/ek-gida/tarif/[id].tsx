import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { recipeAllergens, untriedAllergenFoods } from '@/core';
import { FOOD_BY_ID } from '@/content/food/foods';
import { RECIPES } from '@/content/food/recipes';
import { BackBar } from '@/features/food/BackBar';
import { FoodDisclaimer } from '@/features/food/FoodDisclaimer';
import { FoodIcon } from '@/features/food/FoodIcon';
import { useFood } from '@/features/food/FoodProvider';
import { allergenNames, recipeMeta } from '@/features/food/labels';
import { PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, EmptyState, Mascot, radius, Screen, spacing, useAppTheme } from '@/ui';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { tastings, markTried } = useFood();
  const { isPremium } = usePremium();
  const [done, setDone] = useState(false);
  const recipe = RECIPES.find((r) => r.id === id);
  const r = tr.food.recipe;

  if (!recipe) {
    return (
      <Screen topBar={<BackBar />} centered>
        <EmptyState title={r.notFound} description="" />
      </Screen>
    );
  }

  const locked = !isPremium && !recipe.free;
  const allergens = recipeAllergens(recipe, FOOD_BY_ID);
  const untried = untriedAllergenFoods(recipe, FOOD_BY_ID, tastings);
  const foodIds = recipe.ingredients.filter((i) => !i.optional).map((i) => i.food);
  const icons = [...new Set(recipe.ingredients.map((i) => i.food))].filter((f) => !FOOD_BY_ID.get(f)?.pantry).slice(0, 4);

  return (
    <Screen
      topBar={<BackBar />}
      footer={
        locked ? null : (
          <Button
            label={done ? r.triedDone : r.tried}
            variant={done ? 'soft' : 'primary'}
            disabled={done}
            onPress={() => {
              markTried(foodIds);
              setDone(true);
            }}
          />
        )
      }>
      <View style={[styles.hero, { backgroundColor: colors.surfaceRaised }]}>
        {icons.map((f) => (
          <FoodIcon key={f} id={f} name={FOOD_BY_ID.get(f)?.name ?? f} size={icons.length > 3 ? 64 : 80} />
        ))}
      </View>
      <View style={styles.header}>
        <AppText variant="caption" tone="secondary">
          {`${recipeMeta(recipe)} · ${tr.food.meals[recipe.meal]}`}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {recipe.name}
        </AppText>
        <AppText variant="caption" tone="secondary">
          {[r.servings(recipe.servings), recipe.freezable ? r.freezable : null].filter(Boolean).join(' · ')}
        </AppText>
      </View>

      {untried.length ? (
        <View style={[styles.warn, { backgroundColor: colors.surfaceRaised }]}>
          <AppText style={{ color: colors.caution }} variant="label">
            {r.untried(untried.map((f) => f.name.toLocaleLowerCase('tr')).join(', '))}
          </AppText>
        </View>
      ) : allergens.length ? (
        <AppText variant="caption" tone="secondary">
          {`${tr.food.allergen}: ${allergenNames(allergens)}`}
        </AppText>
      ) : null}

      {locked ? (
        <PremiumLock feature="allRecipes" />
      ) : (
        <>
          <Card style={styles.list}>
            <AppText variant="label" accessibilityRole="header">
              {r.ingredients}
            </AppText>
            {recipe.ingredients.map((i) => {
              const food = FOOD_BY_ID.get(i.food);
              return (
                <View key={i.food} style={styles.ing}>
                  <FoodIcon id={i.food} name={food?.name ?? i.food} size={36} />
                  <AppText style={styles.flex}>
                    <AppText variant="label">{food?.name ?? i.food}</AppText>
                    {`  ${i.amount}`}
                    {i.optional ? <AppText tone="secondary">{` (${r.optional})`}</AppText> : null}
                  </AppText>
                </View>
              );
            })}
          </Card>
          <Card style={styles.list}>
            <AppText variant="label" accessibilityRole="header">
              {r.steps}
            </AppText>
            {recipe.steps.map((step, n) => (
              <View key={n} style={styles.step}>
                <View style={[styles.num, { backgroundColor: colors.primary }]}>
                  <AppText variant="caption" style={{ color: colors.onPrimary }}>
                    {n + 1}
                  </AppText>
                </View>
                <AppText style={styles.flex}>{step}</AppText>
              </View>
            ))}
          </Card>
          {recipe.tip ? (
            <View style={[styles.tip, { backgroundColor: colors.surfaceRaised }]}>
              <Mascot mood="chef" size={56} />
              <View style={styles.flex}>
                <AppText variant="caption" tone="secondary">
                  {r.tip}
                </AppText>
                <AppText>{recipe.tip}</AppText>
              </View>
            </View>
          ) : null}
        </>
      )}
      <AppText variant="caption" tone="secondary">
        {r.noSalt}
      </AppText>
      <FoodDisclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
  },
  header: { gap: spacing.xs },
  warn: { borderRadius: radius.md, padding: spacing.md },
  list: { gap: spacing.sm },
  ing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  step: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md, padding: spacing.md },
});
