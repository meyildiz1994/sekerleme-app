import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../theme';
import { spacing } from '../tokens';
import { AppText } from './AppText';

type Props = PropsWithChildren<{
  title?: string;
  /** Başlığın sağındaki küçük aksiyon (ör. Ayarlar) */
  headerRight?: ReactNode;
  /** Ekranın altına sabitlenen, başparmağın eriştiği bölge */
  footer?: ReactNode;
  scroll?: boolean;
}>;

export function Screen({ title, headerRight, footer, scroll = true, children }: Props) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      {(title || headerRight) && (
        <View style={styles.header}>
          {title ? (
            <AppText variant="title" accessibilityRole="header">
              {title}
            </AppText>
          ) : (
            <View />
          )}
          {headerRight}
        </View>
      )}
      {scroll ? (
        <ScrollView style={styles.body} contentContainerStyle={styles.content}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.body, styles.content]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  body: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.sm },
});
