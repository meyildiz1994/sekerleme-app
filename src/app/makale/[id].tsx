import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ArticleBlock } from '@/core';
import { Disclaimer } from '@/features/guide/Disclaimer';
import { useGuide } from '@/features/guide/GuideProvider';
import { useMonetization } from '@/features/monetization/MonetizationProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, EmptyState, IconButton, radius, Screen, spacing, useAppTheme } from '@/ui';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pack = useGuide();
  const { maybeShowAd } = useMonetization();
  const article = pack.articles.find((a) => a.id === id);

  const topBar = (
    <View style={styles.topBar}>
      <IconButton
        icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
        label={tr.guide.back}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/rehber');
          maybeShowAd('articleClosed');
        }}
      />
    </View>
  );

  if (!article) {
    return (
      <Screen topBar={topBar} centered>
        <EmptyState title={tr.guide.notFoundTitle} description={tr.guide.notFoundBody} />
      </Screen>
    );
  }

  return (
    <Screen topBar={topBar}>
      <View style={styles.header}>
        <AppText variant="caption" tone="secondary">
          {`${tr.guide.ageRange(article.ageMonths.from, article.ageMonths.to)} · ${tr.guide.readMinutes(article.readMinutes)}`}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {article.title}
        </AppText>
        <AppText tone="secondary">{article.summary}</AppText>
      </View>
      <Disclaimer sample={pack.sample} />
      <View style={styles.body}>
        {article.body.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </View>
      <Card style={styles.sources}>
        <AppText variant="label" accessibilityRole="header">
          {tr.guide.sources}
        </AppText>
        <AppText variant="caption" tone="secondary">
          {tr.guide.sourcesNote}
        </AppText>
        {article.sources.map((source) => (
          <SourceLink key={source.url} title={source.title} url={source.url} />
        ))}
      </Card>
    </Screen>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  const { colors } = useAppTheme();
  switch (block.type) {
    case 'heading':
      return (
        <AppText variant="label" accessibilityRole="header" style={styles.heading}>
          {block.text}
        </AppText>
      );
    case 'paragraph':
      return <AppText>{block.text}</AppText>;
    case 'list':
      return (
        <View style={styles.list}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.bullet, { backgroundColor: colors.accent }]} />
              <AppText style={styles.flex}>{item}</AppText>
            </View>
          ))}
        </View>
      );
    case 'callout': {
      const safety = block.tone === 'safety';
      return (
        <View
          style={[
            styles.callout,
            safety ? { borderColor: colors.caution, borderWidth: 1.5 } : { backgroundColor: colors.surfaceRaised },
          ]}>
          <AppText variant="caption" tone={safety ? 'caution' : 'secondary'}>
            {tr.guide.callout[block.tone]}
          </AppText>
          <AppText>{block.text}</AppText>
        </View>
      );
    }
  }
}

function SourceLink({ title, url }: { title: string; url: string }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={tr.guide.openSource(title)}
      onPress={() => WebBrowser.openBrowserAsync(url, { controlsColor: colors.primary }).catch(() => undefined)}
      style={({ pressed }) => [styles.source, pressed && styles.pressed]}>
      <AppText style={[styles.flex, { color: colors.text, textDecorationLine: 'underline' }]}>{title}</AppText>
      <SymbolView
        name={{ ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' }}
        size={16}
        tintColor={colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
  header: { gap: spacing.xs },
  body: { gap: spacing.md },
  heading: { marginTop: spacing.sm },
  list: { gap: spacing.sm },
  listItem: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bullet: { width: 7, height: 7, borderRadius: 4, marginTop: 8 },
  flex: { flex: 1 },
  callout: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  sources: { marginTop: spacing.sm },
  source: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44 },
  pressed: { opacity: 0.6 },
});
