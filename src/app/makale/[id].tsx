import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ArticleBlock } from '@/core';
import { ArticleCover, SectionArt } from '@/features/guide/ArticleCover';
import { Disclaimer } from '@/features/guide/Disclaimer';
import { layoutBlocks } from '@/features/guide/layout';
import { useGuide } from '@/features/guide/GuideProvider';
import { useMonetization } from '@/features/monetization/MonetizationProvider';
import { PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, EmptyState, IconButton, fonts, Mascot, radius, Screen, spacing, useAppTheme } from '@/ui';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pack = useGuide();
  const { maybeShowAd } = useMonetization();
  const { has } = usePremium();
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
      <ArticleCover articleId={article.id} />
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
      {has('articles') ? (
        <View style={styles.body}>
          {layoutBlocks(article.body).map((item, i) =>
            item.kind === 'art' ? (
              <SectionArt key={i} articleId={article.id} index={item.index} />
            ) : (
              <Block key={i} block={item.block} lead={item.lead} />
            ),
          )}
        </View>
      ) : (
        <PremiumLock feature="articles" />
      )}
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

function Block({ block, lead }: { block: ArticleBlock; lead?: boolean }) {
  const { colors } = useAppTheme();
  switch (block.type) {
    case 'heading':
      return (
        <View style={styles.heading}>
          <View style={[styles.headingBar, { backgroundColor: colors.accent }]} />
          <AppText variant="heading" accessibilityRole="header" style={styles.flex}>
            {block.text}
          </AppText>
        </View>
      );
    case 'paragraph':
      return lead ? (
        <AppText variant="heading" style={styles.lead}>
          {block.text}
        </AppText>
      ) : (
        <AppText>{block.text}</AppText>
      );
    case 'list':
      return (
        <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.check, { backgroundColor: colors.primarySoft }]}>
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={13}
                  weight="bold"
                  tintColor={colors.text}
                />
              </View>
              <AppText style={styles.flex}>{item}</AppText>
            </View>
          ))}
        </View>
      );
    case 'callout': {
      if (block.tone === 'safety') {
        return (
          <View style={[styles.callout, styles.row, { borderColor: colors.caution, borderWidth: 1.5 }]}>
            <SymbolView
              name={{ ios: 'checkmark.shield.fill', android: 'verified_user', web: 'verified_user' }}
              size={26}
              tintColor={colors.caution}
            />
            <View style={styles.calloutText}>
              <AppText variant="caption" tone="caution">
                {tr.guide.callout.safety}
              </AppText>
              <AppText>{block.text}</AppText>
            </View>
          </View>
        );
      }
      return (
        <View style={[styles.callout, styles.row, { backgroundColor: colors.surfaceRaised }]}>
          <View style={styles.tipMascot}>
            <Mascot mood="happy" size={52} />
          </View>
          <View style={styles.calloutText}>
            <AppText variant="caption" tone="secondary">
              {tr.guide.callout.tip}
            </AppText>
            <AppText>{block.text}</AppText>
          </View>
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
  heading: { marginTop: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headingBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  lead: { fontFamily: fonts.semibold, lineHeight: 26 },
  list: { gap: spacing.md, borderRadius: radius.md, borderWidth: 1, padding: spacing.md },
  listItem: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  check: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  calloutText: { flex: 1, gap: spacing.xs },
  tipMascot: { marginTop: -4 },
  flex: { flex: 1 },
  callout: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  sources: { marginTop: spacing.sm },
  source: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44 },
  pressed: { opacity: 0.6 },
});
