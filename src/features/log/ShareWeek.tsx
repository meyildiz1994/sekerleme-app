import { useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { tr } from '@/i18n/tr';
import { shareImage } from '@/services/share';
import { AppText, Button, spacing, useAppTheme } from '@/ui';

/**
 * Haftalık grafiği görsel olarak paylaşır (doktora göstermek, eşe göndermek).
 * Görselde sadece başlık, grafik ve uygulama adı olur; bebeğin adı yazmaz.
 */
export function ShareableWeek({ title, children }: PropsWithChildren<{ title: string }>) {
  const { colors } = useAppTheme();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const share = () => {
    if (busy) return;
    // Başlık ve uygulama adı sadece görselde görünür: önce çiz, sonra çek
    setBusy(true);
    setFailed(false);
    new Promise((resolve) => setTimeout(resolve, 60))
      .then(() => captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' }))
      .then((uri) => shareImage(uri, tr.log.shareTitle))
      .then((result) => setFailed(result === 'unavailable'))
      .catch(() => setFailed(true))
      .finally(() => setBusy(false));
  };

  return (
    <>
      <View ref={ref} collapsable={false} style={busy && [styles.capture, { backgroundColor: colors.background }]}>
        {busy ? (
          <AppText variant="label" style={styles.center}>
            {title}
          </AppText>
        ) : null}
        {children}
        {busy ? (
          <AppText variant="caption" tone="secondary" style={styles.center}>
            {tr.log.shareFooter}
          </AppText>
        ) : null}
      </View>
      <Button variant="soft" label={tr.log.share} onPress={share} disabled={busy} />
      {failed ? (
        <AppText tone="caution" style={styles.center} accessibilityLiveRegion="polite">
          {tr.log.shareFailed}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  capture: { gap: spacing.sm, padding: spacing.md },
  center: { textAlign: 'center' },
});
