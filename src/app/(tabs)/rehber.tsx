import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { AGE_FILTERS, ageFilterFor, articlesFor, getAge, searchFaq } from '@/core';
import { FEATURE_FOOD } from '@/content/features';
import { toBirthInfo } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { FoodHome } from '@/features/food/FoodHome';
import { ArticleCard } from '@/features/guide/ArticleCard';
import { Disclaimer } from '@/features/guide/Disclaimer';
import { FaqItem } from '@/features/guide/FaqItem';
import { useGuide } from '@/features/guide/GuideProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, radius, Screen, Segmented, spacing, touch, typography, useAppTheme } from '@/ui';

type GuideView = 'articles' | 'faq';
const VIEWS: { value: GuideView; label: string }[] = [
  { value: 'articles', label: tr.guide.tabs.articles },
  { value: 'faq', label: tr.guide.tabs.faq },
];
const ALL = 'all';

type Section = 'sleep' | 'food';
const SECTIONS: { value: Section; label: string }[] = [
  { value: 'sleep', label: tr.food.sections.sleep },
  { value: 'food', label: tr.food.sections.food },
];

export default function GuideScreen() {
  const { settings } = useData();
  const [section, setSection] = useState<Section>(() => (FEATURE_FOOD ? settings.getGuideSection() : 'sleep'));
  const choose = (next: Section) => {
    settings.setGuideSection(next);
    setSection(next);
  };
  if (FEATURE_FOOD && section === 'food') {
    return (
      <Screen title={tr.guide.title}>
        <Segmented options={SECTIONS} value={section} onChange={choose} />
        <FoodHome />
      </Screen>
    );
  }
  return <SleepGuide header={FEATURE_FOOD ? <Segmented options={SECTIONS} value={section} onChange={choose} /> : null} />;
}

function SleepGuide({ header }: { header: ReactNode }) {
  const pack = useGuide();
  const { baby } = useProfile();
  const [view, setView] = useState<GuideView>('articles');

  const babyFilter = useMemo(
    () => (baby ? ageFilterFor(getAge(toBirthInfo(baby), new Date()).planAgeMonths) : null),
    [baby],
  );
  const [filterId, setFilterId] = useState<string>(babyFilter?.id ?? ALL);

  return (
    <Screen title={tr.guide.title}>
      {header}
      <Segmented options={VIEWS} value={view} onChange={setView} />
      <Disclaimer sample={pack.sample} />
      {view === 'articles' ? (
        <Articles filterId={filterId} onFilter={setFilterId} />
      ) : (
        <Questions />
      )}
    </Screen>
  );
}

function Articles({ filterId, onFilter }: { filterId: string; onFilter: (id: string) => void }) {
  const pack = useGuide();
  const { colors } = useAppTheme();
  const filter = AGE_FILTERS.find((f) => f.id === filterId) ?? null;
  const articles = articlesFor(pack, filter);
  const options = [ALL, ...AGE_FILTERS.map((f) => f.id)];

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipRow}
        accessibilityRole="radiogroup"
        accessibilityLabel={tr.guide.ageFilterLabel}>
        {options.map((id) => {
          const selected = id === filterId;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onFilter(id)}
              style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surface }]}>
              <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
                {tr.guide.ageFilters[id]}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      {articles.length === 0 ? (
        <AppText tone="secondary" style={styles.center}>
          {tr.guide.noArticles}
        </AppText>
      ) : (
        articles.map((article) => <ArticleCard key={article.id} article={article} />)
      )}
    </>
  );
}

function Questions() {
  const pack = useGuide();
  const { colors } = useAppTheme();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const results = searchFaq(pack.faq, query);

  return (
    <>
      <TextInput
        accessibilityLabel={tr.guide.searchLabel}
        value={query}
        onChangeText={setQuery}
        placeholder={tr.guide.searchPlaceholder}
        placeholderTextColor={colors.textSecondary}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        style={[styles.search, typography.body, { backgroundColor: colors.surface, color: colors.text }]}
      />
      {results.length === 0 ? (
        <AppText tone="secondary" style={styles.center}>
          {tr.guide.noResults(query.trim())}
        </AppText>
      ) : (
        results.map((item) => (
          <FaqItem
            key={item.id}
            item={item}
            open={openId === item.id}
            onToggle={() => setOpenId(openId === item.id ? null : item.id)}
          />
        ))
      )}
    </>
  );
}

const styles = StyleSheet.create({
  chipRow: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  chip: {
    minHeight: 40,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center', paddingVertical: spacing.lg },
  search: { minHeight: touch.button - 8, borderRadius: radius.pill, paddingHorizontal: spacing.lg },
});
