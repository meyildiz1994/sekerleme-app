import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Article } from '@/core';
import { PremiumBadge } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, spacing } from '@/ui';

import { ArticleCover } from './ArticleCover';

export function ArticleCard({ article }: { article: Article }) {
  const { has } = usePremium();
  const meta = `${tr.guide.ageRange(article.ageMonths.from, article.ageMonths.to)} · ${tr.guide.readMinutes(article.readMinutes)}`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={meta}
      onPress={() => router.push({ pathname: '/makale/[id]', params: { id: article.id } })}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.row}>
        <ArticleCover articleId={article.id} size="small" />
        <View style={styles.text}>
          <View style={styles.metaRow}>
            <AppText variant="caption" tone="secondary" style={styles.flex}>
              {meta}
            </AppText>
            {has('articles') ? null : <PremiumBadge />}
          </View>
          <AppText variant="label">{article.title}</AppText>
          <AppText tone="secondary" numberOfLines={2}>
            {article.summary}
          </AppText>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  text: { flex: 1, gap: spacing.xs },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
});
