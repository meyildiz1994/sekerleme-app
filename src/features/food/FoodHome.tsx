import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FOOD_MONTHS, foodsForMonth, triedCount, type Food, type FoodMonth } from '@/core';
import { CHOKING_RISKS, FOODS, NOT_BEFORE_ONE } from '@/content/food/foods';
import { FOOD_SOURCES, MONTH_CARDS } from '@/content/food/months';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Mascot, radius, spacing, useAppTheme } from '@/ui';

import { AllergenTips } from './AllergenTips';
import { FoodDisclaimer, FoodDisclaimerGate } from './FoodDisclaimer';
import { FoodGuides } from './FoodGuides';
import { FoodIcon } from './FoodIcon';
import { useFood } from './FoodProvider';
import { reactionLabel } from './labels';

/** Rehber sekmesindeki "Ek gıda" bölümü: ay ay ilk tadımlar, tadım durumu ve tarif bulma */
export function FoodHome() {
  const { colors } = useAppTheme();
  const { baby } = useProfile();
  const { month, tastings, disclaimerSeen } = useFood();
  const [shown, setShown] = useState<FoodMonth>(month ?? 6);
  const card = MONTH_CARDS.find((c) => c.month === shown)!;
  const foods = foodsForMonth(FOODS, shown);

  if (!disclaimerSeen) return <FoodDisclaimerGate />;

  return (
    <>
      <View style={styles.lokum}>
        <Mascot mood="chef" size={84} />
        <View style={styles.flex}>
          <View style={[styles.bubble, { backgroundColor: colors.surfaceRaised }]}>
            <AppText variant="label">{tr.food.lokumIntro(baby?.name ?? '', month)}</AppText>
          </View>
        </View>
      </View>

      {month === null ? <NotStarted /> : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chips}
        accessibilityRole="radiogroup"
        accessibilityLabel={tr.food.monthsLabel}>
        {FOOD_MONTHS.map((m) => {
          const selected = m === shown;
          return (
            <Pressable
              key={m}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setShown(m)}
              style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surface }]}>
              <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
                {tr.food.monthLabel(m)}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <Card style={styles.gap}>
        <Fact label={tr.food.card.meals} text={card.meals} />
        <Fact label={tr.food.card.portion} text={card.portion} />
        <Fact label={tr.food.card.texture} text={card.texture} />
        <AppText variant="label" style={styles.newsTitle}>
          {tr.food.card.news}
        </AppText>
        {card.news.map((n) => (
          <AppText key={n} tone="secondary">{`•  ${n}`}</AppText>
        ))}
      </Card>

      <Card style={styles.list}>
        <AppText variant="caption" tone="secondary" style={styles.listTitle}>
          {foods.length ? tr.food.tried(triedCount(foods, tastings), foods.length) : tr.food.noNewFoods}
        </AppText>
        {foods.map((food, i) => (
          <FoodRow key={food.id} food={food} first={i === 0} />
        ))}
      </Card>

      <AllergenTips />

      <FoodGuides />

      <Button label={tr.food.findRecipes} onPress={() => router.push('/ek-gida/malzeme')} />
      <Button label={tr.food.weeklyMenu} variant="soft" onPress={() => router.push('/ek-gida/menu')} />
      <Button label={tr.food.allRecipes} variant="soft" onPress={() => router.push('/ek-gida/tarifler')} />

      <Card style={styles.gap}>
        <AppText variant="label">{tr.food.notBeforeOne}</AppText>
        <AppText tone="secondary">{NOT_BEFORE_ONE.join(' · ')}</AppText>
        <AppText variant="label" style={styles.newsTitle}>
          {tr.food.choking}
        </AppText>
        <AppText tone="secondary">{CHOKING_RISKS.join(' · ')}</AppText>
      </Card>

      <FoodDisclaimer />
      <View style={styles.sources}>
        <AppText variant="caption" tone="secondary">
          {`${tr.food.sources}: ${FOOD_SOURCES.map((s) => s.title).join('; ')}. ${tr.food.sourcesNote}`}
        </AppText>
      </View>
    </>
  );
}

function Fact({ label, text }: { label: string; text: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="caption" tone="secondary" style={styles.factLabel}>
        {label}
      </AppText>
      <AppText style={styles.flex}>{text}</AppText>
    </View>
  );
}

function NotStarted() {
  const n = tr.food.notStarted;
  return (
    <Card style={styles.gap}>
      <AppText variant="label">{n.title}</AppText>
      <AppText tone="secondary">{n.body}</AppText>
      {n.signs.map((s) => (
        <AppText key={s}>{`✓  ${s}`}</AppText>
      ))}
    </Card>
  );
}

export function FoodRow({ food, first }: { food: Food; first?: boolean }) {
  const { colors } = useAppTheme();
  const { tastings } = useFood();
  const t = tastings[food.id];
  const status = t ? reactionLabel(t.reaction) : tr.food.status.todo;
  const tone = t?.reaction === 'reaction' ? colors.caution : t ? colors.positive : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${food.name}, ${status}`}
      onPress={() => router.push({ pathname: '/ek-gida/besin/[id]', params: { id: food.id } })}
      style={({ pressed }) => [
        styles.row,
        !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
        pressed && styles.pressed,
      ]}>
      <FoodIcon id={food.id} name={food.name} size={44} />
      <View style={styles.flex}>
        <AppText variant="label">{food.name}</AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {food.serve}
        </AppText>
      </View>
      <View style={styles.badges}>
        {food.allergen && !t ? (
          <View style={[styles.pill, { backgroundColor: colors.surfaceRaised }]}>
            <AppText variant="caption" style={{ color: colors.caution }}>
              {tr.food.allergen}
            </AppText>
          </View>
        ) : null}
        <View style={[styles.pill, { backgroundColor: colors.surfaceRaised }]}>
          <AppText variant="caption" style={{ color: tone }}>
            {status}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  lokum: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bubble: { borderRadius: radius.md, borderBottomLeftRadius: 4, padding: spacing.md },
  chipRow: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  chip: {
    minHeight: 40,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gap: { gap: spacing.sm },
  fact: { flexDirection: 'row', gap: spacing.sm, alignItems: 'baseline' },
  factLabel: { width: 64 },
  newsTitle: { marginTop: spacing.sm },
  list: { paddingVertical: spacing.sm },
  listTitle: { paddingBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, minHeight: 56 },
  pressed: { opacity: 0.6 },
  badges: { alignItems: 'flex-end', gap: spacing.xs },
  pill: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  sources: { paddingHorizontal: spacing.sm },
});
