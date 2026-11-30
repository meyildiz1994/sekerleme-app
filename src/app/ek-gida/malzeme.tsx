import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { matchRecipes, popularIngredients, searchFoods, type Food } from '@/core';
import { FOOD_BY_ID, FOODS } from '@/content/food/foods';
import { RECIPES } from '@/content/food/recipes';
import { BackBar } from '@/features/food/BackBar';
import { FoodIcon } from '@/features/food/FoodIcon';
import { useFood } from '@/features/food/FoodProvider';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, radius, Screen, spacing, touch, typography, useAppTheme } from '@/ui';

const POPULAR_COUNT = 12;

/** "Elimde ne var?": evdeki malzemeleri seç, uygun tarifleri bul */
export default function IngredientPicker() {
  const { colors } = useAppTheme();
  const { month, selected, setSelected, tastings } = useFood();
  const { isPremium } = usePremium();
  const m = month ?? 6;
  const [query, setQuery] = useState('');
  const popular = useMemo(() => popularIngredients(RECIPES, FOODS, m, POPULAR_COUNT), [m]);
  const results = searchFoods(FOODS, query, m);
  const chosen = new Set(selected);
  const toggle = (id: string) => setSelected(chosen.has(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  const { ready, missingOne } = matchRecipes({ recipes: RECIPES, foods: FOODS, selected, month: m, tastings, isPremium });
  const count = ready.length + missingOne.length;

  return (
    <Screen
      topBar={<BackBar />}
      footer={
        <Button
          label={selected.length ? tr.food.picker.show(count) : tr.food.picker.pickHint}
          disabled={count === 0}
          onPress={() => router.push('/ek-gida/tarifler?secili=1')}
        />
      }>
      <AppText variant="title" accessibilityRole="header">
        {tr.food.picker.title}
      </AppText>
      <TextInput
        accessibilityLabel={tr.food.picker.search}
        value={query}
        onChangeText={setQuery}
        placeholder={tr.food.picker.search}
        placeholderTextColor={colors.textSecondary}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        style={[styles.search, typography.body, { backgroundColor: colors.surface, color: colors.text }]}
      />

      {query.trim() ? (
        results.length ? (
          <View style={styles.grid}>
            {results.map((food) => (
              <Tile key={food.id} food={food} on={chosen.has(food.id)} onPress={() => toggle(food.id)} later={food.fromMonth > m} />
            ))}
          </View>
        ) : (
          <AppText tone="secondary">{tr.food.picker.noMatch}</AppText>
        )
      ) : (
        <>
          <AppText variant="caption" tone="secondary">
            {tr.food.picker.popular(tr.food.monthLabel(m))}
          </AppText>
          <View style={styles.grid}>
            {popular.map((food) => (
              <Tile key={food.id} food={food} on={chosen.has(food.id)} onPress={() => toggle(food.id)} />
            ))}
          </View>
        </>
      )}

      {selected.length ? (
        <View style={styles.selectedWrap}>
          <View style={styles.selectedHead}>
            <AppText variant="label">{tr.food.picker.selected}</AppText>
            <Button label={tr.food.picker.clear} variant="text" onPress={() => setSelected([])} />
          </View>
          <View style={styles.pills}>
            {selected.map((id) => {
              const name = FOOD_BY_ID.get(id)?.name ?? id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={tr.food.picker.remove(name)}
                  onPress={() => toggle(id)}
                  style={[styles.pill, { backgroundColor: colors.surfaceRaised }]}>
                  <AppText variant="caption">{`${name}  ✕`}</AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
      <AppText variant="caption" tone="secondary">
        {tr.food.picker.ageNote}
      </AppText>
    </Screen>
  );
}

function Tile({ food, on, onPress, later }: { food: Food; on: boolean; onPress: () => void; later?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={on ? tr.food.picker.remove(food.name) : tr.food.picker.add(food.name)}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View
        style={[
          styles.tileBox,
          { backgroundColor: on ? colors.surfaceRaised : colors.surface, borderColor: on ? colors.primary : colors.border },
          later && styles.later,
        ]}>
        <FoodIcon id={food.id} name={food.name} size={52} />
      </View>
      <View style={[styles.plus, { backgroundColor: colors.primary }]}>
        <AppText variant="caption" style={{ color: colors.onPrimary }}>
          {on ? '✓' : '+'}
        </AppText>
      </View>
      <AppText variant="caption" numberOfLines={1} style={styles.tileText}>
        {food.name}
      </AppText>
      {later ? (
        <AppText variant="caption" tone="secondary" style={styles.tileText}>
          {tr.food.monthLabel(food.fromMonth)}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: touch.button - 8, borderRadius: radius.pill, paddingHorizontal: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, marginHorizontal: -spacing.xs },
  tile: { width: '25%', paddingHorizontal: spacing.xs, alignItems: 'center', gap: spacing.xs },
  tileBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  later: { opacity: 0.5 },
  plus: {
    position: 'absolute',
    top: -6,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
  selectedWrap: { gap: spacing.sm },
  selectedHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: { borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 36, justifyContent: 'center' },
});
