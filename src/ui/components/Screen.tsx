import { LinearGradient } from 'expo-linear-gradient';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../theme';
import { spacing } from '../tokens';
import { AppText } from './AppText';

type Props = PropsWithChildren<{
  /** Ortalanmış büyük başlık */
  title?: string;
  /** Başlığın sağındaki küçük aksiyon (ör. Ayarlar) */
  headerRight?: ReactNode;
  /** Başlık yerine üst çubuk (geri, adım noktaları, Atla) */
  topBar?: ReactNode;
  /** Ekranın altına sabitlenen, başparmağın eriştiği bölge */
  footer?: ReactNode;
  scroll?: boolean;
  /** İçeriği dikeyde ortala (hoş geldin ekranı gibi) */
  centered?: boolean;
}>;

/** Her ekranın zemini: üstte lokum pembesinden kreme yumuşak degrade. */
export function Screen({ title, headerRight, topBar, footer, scroll = true, centered, children }: Props) {
  const { colors } = useAppTheme();
  const body = [styles.content, centered && styles.centered];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.backgroundTop, colors.background]}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.root}>
        {topBar}
        {title ? (
          <View style={styles.header}>
            <AppText
              variant="display"
              accessibilityRole="header"
              style={styles.title}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {title}
            </AppText>
            {headerRight ? <View style={styles.right}>{headerRight}</View> : null}
          </View>
        ) : null}
        {scroll ? (
          <ScrollView style={styles.body} contentContainerStyle={body} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.body, ...body]}>{children}</View>
        )}
        {footer ? (
          <View style={styles.footer}>
            {/* İçeriğin alttan devam ettiğini hissettiren yumuşak geçiş */}
            <LinearGradient
              pointerEvents="none"
              colors={[colors.background + '00', colors.background]}
              style={styles.fade}
            />
            {footer}
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    justifyContent: 'center',
    paddingHorizontal: 72,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  right: { position: 'absolute', right: spacing.sm, top: spacing.sm, bottom: 0, justifyContent: 'center' },
  title: { textAlign: 'center' },
  body: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  centered: { justifyContent: 'center', alignItems: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, top: -spacing.xl, height: spacing.xl },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, paddingTop: spacing.sm, gap: spacing.sm },
});
