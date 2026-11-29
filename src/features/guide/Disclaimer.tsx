import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

/** Sağlık içeriğinin üstündeki tıbbi uyarı bandı; örnek içerikse onu da söyler */
export function Disclaimer({ sample }: { sample: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.band, { backgroundColor: colors.primarySoft }]} accessibilityRole="summary">
      <SymbolView name={{ ios: 'stethoscope', android: 'medical_services', web: 'medical_services' }} size={18} tintColor={colors.text} />
      <View style={styles.text}>
        <AppText variant="caption">{tr.medicalDisclaimer}</AppText>
        {sample ? (
          <AppText variant="caption" tone="secondary">
            {tr.guide.sampleNotice}
          </AppText>
        ) : null}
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
