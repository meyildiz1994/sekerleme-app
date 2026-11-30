import { useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { untriedAllergenFoods, type Reaction, type RecipeMatch } from '@/core';
import { FOOD_BY_ID } from '@/content/food/foods';
import { RECIPES } from '@/content/food/recipes';
import { BackBar } from '@/features/food/BackBar';
import { FoodDisclaimer } from '@/features/food/FoodDisclaimer';
import { FoodIcon } from '@/features/food/FoodIcon';
import { useFood } from '@/features/food/FoodProvider';
import { allergenNames } from '@/features/food/labels';
import { RecipeRow } from '@/features/food/RecipeRow';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, EmptyState, radius, Screen, spacing, useAppTheme } from '@/ui';

const REACTIONS: Reaction[] = ['liked', 'disliked', 'reaction'];

/** Besin kartı: nasıl sunulur, dikkat notları ve tadım kaydı */
export default function FoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { tastings, setReaction, clearTasting, month } = useFood();
  const { isPremium } = usePremium();
  const food = FOOD_BY_ID.get(id ?? '');
  const f = tr.food.foodScreen;

  if (!food) {
    return (
      <Screen topBar={<BackBar />} centered>
        <EmptyState title={tr.food.recipe.notFound} description="" />
      </Screen>
    );
  }

  const tasting = tastings[food.id];
  const recipes: RecipeMatch[] = RECIPES.filter((r) => r.minMonth <= (month ?? 6) && r.ingredients.some((i) => i.food === food.id))
    .map((recipe) => ({
      recipe,
      used: [food.id],
      missing: [],
      untriedAllergens: untriedAllergenFoods(recipe, FOOD_BY_ID, tastings),
      locked: !isPremium && !recipe.free,
    }))
    .sort((a, b) => Number(a.locked) - Number(b.locked))
    .slice(0, 4);

  return (
    <Screen topBar={<BackBar />}>
      <View style={[styles.hero, { backgroundColor: colors.surfaceRaised }]}>
        <FoodIcon id={food.id} name={food.name} size={120} />
      </View>
      <View style={styles.header}>
        <AppText variant="caption" tone="secondary">
          {[f.from(food.fromMonth), food.iron ? f.iron : null].filter(Boolean).join(' · ')}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {food.name}
        </AppText>
      </View>

      <Card style={styles.gap}>
        <AppText variant="label">{f.serve}</AppText>
        <AppText>{food.serve}</AppText>
        {food.safety ? (
          <>
            <AppText variant="label" style={styles.top}>
              {f.safety}
            </AppText>
            <AppText>{food.safety}</AppText>
          </>
        ) : null}
      </Card>

      {food.allergen ? (
        <View style={[styles.warn, { backgroundColor: colors.surfaceRaised }]}>
          <AppText variant="label" style={{ color: colors.caution }}>
            {`${tr.food.allergen}: ${allergenNames([food.allergen])}`}
          </AppText>
          <AppText>{f.allergenNote}</AppText>
        </View>
      ) : null}

      <Card style={styles.gap}>
        <AppText variant="label">{f.question}</AppText>
        <View style={styles.reactions}>
          {REACTIONS.map((r) => {
            const on = tasting?.reaction === r;
            return (
              <Pressable
                key={r}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setReaction(food.id, r)}
                style={[styles.reaction, { backgroundColor: on ? colors.primary : colors.surfaceRaised }]}>
                <AppText variant="label" style={{ color: on ? colors.onPrimary : r === 'reaction' ? colors.caution : colors.text }}>
                  {tr.food.status[r]}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {tasting ? (
          <View style={styles.row}>
            <AppText variant="caption" tone="secondary" style={styles.flex}>
              {f.firstAt(new Date(tasting.firstAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }))}
            </AppText>
            <Button label={f.clear} variant="text" onPress={() => clearTasting(food.id)} />
          </View>
        ) : null}
        {tasting?.reaction === 'reaction' ? (
          <AppText variant="caption" style={{ color: colors.caution }}>
            {tr.food.emergency}
          </AppText>
        ) : null}
      </Card>

      {recipes.length ? (
        <View style={styles.gap}>
          <AppText variant="label">{f.recipesWith}</AppText>
          {recipes.map((x) => (
            <RecipeRow key={x.recipe.id} match={x} />
          ))}
        </View>
      ) : null}
      <FoodDisclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { alignItems: 'center', borderRadius: radius.lg, paddingVertical: spacing.lg },
  header: { gap: spacing.xs },
  gap: { gap: spacing.sm },
  top: { marginTop: spacing.sm },
  warn: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  reactions: { flexDirection: 'row', gap: spacing.sm },
  reaction: { flex: 1, minHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
