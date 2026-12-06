import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

/** Rehber içeriği örnek paketse bunu söyleyen bant; uyku sayfalarında tıbbi uyarı gösterilmez */
export function Disclaimer({ sample }: { sample: boolean }) {
  const { colors } = useAppTheme();
  if (!sample) return null;
  return (
    <View style={[styles.band, { backgroundColor: colors.primarySoft }]} accessibilityRole="summary">
      <SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={18} tintColor={colors.text} />
      <View style={styles.text}>
        <AppText variant="caption">{tr.guide.sampleNotice}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  text: { flex: 1, gap: 2 },
});
