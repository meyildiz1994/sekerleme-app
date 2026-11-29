import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Article } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, spacing } from '@/ui';

export function ArticleCard({ article }: { article: Article }) {
  const meta = `${tr.guide.ageRange(article.ageMonths.from, article.ageMonths.to)} · ${tr.guide.readMinutes(article.readMinutes)}`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={meta}
      onPress={() => router.push({ pathname: '/makale/[id]', params: { id: article.id } })}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card>
        <AppText variant="caption" tone="secondary">
          {meta}
        </AppText>
        <View style={styles.text}>
          <AppText variant="label">{article.title}</AppText>
          <AppText tone="secondary">{article.summary}</AppText>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { gap: spacing.xs },
  pressed: { opacity: 0.7 },
});
