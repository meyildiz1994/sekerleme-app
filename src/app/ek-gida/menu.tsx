import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';

import {
  buildWeeklyMenu,
  dayIndexFor,
  MENU_SLOTS,
  shoppingList,
  slotKey,
  swapMenuEntry,
  untriedAllergenFoods,
  weekKeyFor,
  type FoodMonth,
  type MenuSlot,
  type Recipe,
} from '@/core';
import { FOOD_BY_ID, FOODS } from '@/content/food/foods';
import { RECIPES } from '@/content/food/recipes';
import { hasPremiumFeature } from '@/content/premium';
import { useData } from '@/data/DatabaseProvider';
import type { FoodMenuState } from '@/data/settings';
import { BackBar } from '@/features/food/BackBar';
import { FoodDisclaimer } from '@/features/food/FoodDisclaimer';
import { useFood } from '@/features/food/FoodProvider';
import { monthLabel } from '@/features/food/labels';
import { RecipeRow } from '@/features/food/RecipeRow';
import { PremiumBadge, PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, CheckMark, EmptyState, radius, Screen, spacing, useAppTheme } from '@/ui';

const RECIPE_BY_ID = new Map(RECIPES.map((r) => [r.id, r]));
const t = tr.food.menu;

/** Haftalık ek gıda menüsü ve alışveriş listesi (Premium; bugünün menüsü ücretsiz) */
export default function WeeklyMenuScreen() {
  const { month } = useFood();
  if (month === null) {
    return (
      <Screen topBar={<BackBar />} centered>
        <EmptyState title={t.title} description={t.notStarted} />
      </Screen>
    );
  }
  return <Menu month={month} />;
}

function Menu({ month }: { month: FoodMonth }) {
  const { colors } = useAppTheme();
  const { settings } = useData();
  const { tastings } = useFood();
  const { isPremium } = usePremium();
  const unlocked = hasPremiumFeature('weeklyMenu', isPremium);
  const now = new Date();
  const weekKey = weekKeyFor(now);
  const today = dayIndexFor(now);
  const [state, setState] = useState<FoodMenuState>(() => settings.getFoodMenu(weekKey));
  const [day, setDay] = useState(today);
  const [noSwap, setNoSwap] = useState<string | null>(null);

  const save = (next: FoodMenuState) => {
    settings.setFoodMenu(next);
    setState(next);
  };

  const params = { recipes: RECIPES, foods: FOODS, month, tastings, weekKey, overrides: state.overrides };
  const menu = useMemo(
    () => buildWeeklyMenu({ recipes: RECIPES, foods: FOODS, month, tastings, weekKey, overrides: state.overrides }),
    [month, tastings, weekKey, state.overrides],
  );
  const list = useMemo(() => shoppingList(menu, RECIPES, FOODS, today), [menu, today]);
  const entries = menu.entries.filter((e) => e.day === day);
  const dayLocked = !unlocked && day !== today;

  const swap = (slot: MenuSlot) => {
    const next = swapMenuEntry({ ...params, menu, day, slot, attempt: state.swaps + 1 });
    if (!next) {
      setNoSwap(slotKey(day, slot));
      return;
    }
    setNoSwap(null);
    save({ ...state, swaps: state.swaps + 1, overrides: { ...state.overrides, [slotKey(day, slot)]: next } });
  };

  const toggle = (food: string) => {
    const checked = state.checked.includes(food) ? state.checked.filter((f) => f !== food) : [...state.checked, food];
    save({ ...state, checked });
  };

  const shareList = () => {
    const lines = list.flatMap((g) => [
      `${t.groups[g.group]}:`,
      ...g.items.map((i) => `• ${FOOD_BY_ID.get(i.food)?.name ?? i.food}${i.optional ? ` (${t.optional})` : ''}`),
    ]);
    void Share.share({ title: t.shareTitle, message: [t.shareTitle, '', ...lines].join('\n') }).catch(() => {});
  };

  return (
    <Screen topBar={<BackBar />}>
      <View style={styles.titleRow}>
        <AppText variant="title" accessibilityRole="header">
          {t.title}
        </AppText>
        {unlocked ? null : <PremiumBadge />}
      </View>
      <AppText tone="secondary">{t.intro(monthLabel(month))}</AppText>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
        {t.days.map((name, i) => {
          const on = i === day;
          const locked = !unlocked && i !== today;
          return (
            <Pressable
              key={name}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={i === today ? `${name}, ${t.today}` : name}
              onPress={() => setDay(i)}
              style={[styles.chip, { backgroundColor: on ? colors.primary : colors.surface }]}>
              <AppText variant="label" style={{ color: on ? colors.onPrimary : colors.text }}>
                {i === today ? t.today : name.slice(0, 3)}
              </AppText>
              {locked ? (
                <SymbolView name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }} size={11} tintColor={on ? colors.onPrimary : colors.textSecondary} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {dayLocked ? (
        <PremiumLock feature="weeklyMenu" />
      ) : (
        <View style={styles.group}>
          <AppText variant="label">{t.days[day]}</AppText>
          {MENU_SLOTS[month].map((slot) => {
            const entry = entries.find((e) => e.slot === slot);
            const recipe = entry ? RECIPE_BY_ID.get(entry.recipeId) : undefined;
            if (!recipe) return null;
            return (
              <MenuSlotRow
                key={slot}
                slot={slot}
                recipe={recipe}
                tastings={tastings}
                locked={!hasPremiumFeature('allRecipes', isPremium) && !recipe.free}
                canSwap={unlocked}
                noSwap={noSwap === slotKey(day, slot)}
                onSwap={() => swap(slot)}
              />
            );
          })}
          <AppText variant="caption" tone="secondary">
            {t.milkNote}
          </AppText>
        </View>
      )}

      <AppText variant="title" accessibilityRole="header">
        {t.shopping}
      </AppText>
      {unlocked ? (
        <>
          <AppText variant="caption" tone="secondary">
            {t.shoppingHint}
          </AppText>
          {list.map((g) => (
            <Card key={g.group}>
              <AppText variant="label">{t.groups[g.group]}</AppText>
              {g.items.map((item) => {
                const done = state.checked.includes(item.food);
                const name = FOOD_BY_ID.get(item.food)?.name ?? item.food;
                return (
                  <Pressable
                    key={item.food}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={name}
                    onPress={() => toggle(item.food)}
                    style={styles.item}>
                    <CheckMark checked={done} />
                    <AppText style={[styles.flex, done && styles.done]}>
                      {name}
                      {item.optional ? ` (${t.optional})` : ''}
                    </AppText>
                    <AppText variant="caption" tone="secondary">
                      {t.mealsCount(item.meals)}
                    </AppText>
                  </Pressable>
                );
              })}
            </Card>
          ))}
          <Button label={t.share} variant="soft" onPress={shareList} />
          {Object.keys(state.overrides).length ? (
            <Button label={t.reset} variant="soft" onPress={() => save({ ...state, overrides: {} })} />
          ) : null}
        </>
      ) : (
        <PremiumLock feature="weeklyMenu" />
      )}
      <AppText variant="caption" tone="secondary">
        {tr.food.recipe.noSalt}
      </AppText>
      <FoodDisclaimer />
    </Screen>
  );
}

type SlotProps = {
  slot: MenuSlot;
  recipe: Recipe;
  tastings: ReturnType<typeof useFood>['tastings'];
  locked: boolean;
  canSwap: boolean;
  noSwap: boolean;
  onSwap: () => void;
};

function MenuSlotRow({ slot, recipe, tastings, locked, canSwap, noSwap, onSwap }: SlotProps) {
  const { colors } = useAppTheme();
  const untried = untriedAllergenFoods(recipe, FOOD_BY_ID, tastings);
  return (
    <View style={styles.slot}>
      <View style={styles.slotHead}>
        <AppText variant="caption" tone="secondary">
          {t.slots[slot]}
        </AppText>
        {canSwap ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t.swapHint(recipe.name)} onPress={onSwap} hitSlop={8} style={styles.swap}>
            <SymbolView name={{ ios: 'arrow.triangle.2.circlepath', android: 'sync', web: 'sync' }} size={13} tintColor={colors.primary} />
            <AppText variant="caption" style={{ color: colors.primary }}>
              {t.swap}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <RecipeRow match={{ recipe, used: [], missing: [], untriedAllergens: untried, locked }} />
      {untried.length ? (
        <AppText variant="caption" style={{ color: colors.caution }}>
          {t.newAllergen}
        </AppText>
      ) : null}
      {noSwap ? (
        <AppText variant="caption" tone="secondary">
          {t.noSwap}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  chipRow: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  chip: {
    minHeight: 40,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  group: { gap: spacing.sm },
  slot: { gap: 4 },
  slotHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 28 },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44 },
  flex: { flex: 1 },
  done: { textDecorationLine: 'line-through', opacity: 0.6 },
});
