import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Faq } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, spacing, useAppTheme } from '@/ui';

type Props = { item: Faq; open: boolean; onToggle: () => void };

/** Akordeon satırı: soruya dokununca cevap açılır */
export function FaqItem({ item, open, onToggle }: Props) {
  const { colors } = useAppTheme();
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityHint={open ? tr.guide.collapse : tr.guide.expand}
        onPress={onToggle}
        style={styles.question}>
        <AppText variant="label" style={styles.flex}>
          {item.question}
        </AppText>
        <SymbolView
          name={open ? { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' } : { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
          size={18}
          tintColor={colors.textSecondary}
          weight="semibold"
        />
      </Pressable>
      {open ? (
        <View style={styles.answer}>
          {item.answer.map((paragraph, i) => (
            <AppText key={i}>{paragraph}</AppText>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.md },
  question: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 },
  flex: { flex: 1 },
  answer: { gap: spacing.sm, paddingTop: spacing.xs },
});
