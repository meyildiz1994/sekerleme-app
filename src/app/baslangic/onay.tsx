import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { healthDataConsent, privacyNotice } from '@/content/legal';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, radius, Screen, spacing, touch, useAppTheme } from '@/ui';

function CheckRow({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.checkRow}>
      <View
        style={[
          styles.box,
          { borderColor: checked ? colors.primary : colors.textSecondary },
          checked && { backgroundColor: colors.primary },
        ]}>
        {checked ? <AppText style={{ color: colors.onPrimary }}>✓</AppText> : null}
      </View>
      <AppText style={styles.checkLabel}>{label}</AppText>
    </Pressable>
  );
}

/**
 * KVKK: aydınlatma (bilgilendirme) ile açık rıza ayrı ayrı alınır, önceden işaretli kutu yoktur.
 */
export default function ConsentScreen() {
  const { acceptConsents } = useProfile();
  const [noticeRead, setNoticeRead] = useState(false);
  const [consent, setConsent] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <Screen
      title={tr.onboarding.consentTitle}
      footer={
        <Button
          label={tr.onboarding.continue}
          disabled={!noticeRead || !consent}
          onPress={() => {
            acceptConsents();
            router.replace('/baslangic/profil');
          }}
        />
      }>
      <AppText tone="secondary">{tr.onboarding.consentIntro}</AppText>
      <Card>
        <AppText variant="heading">{privacyNotice.title}</AppText>
        {(expanded ? privacyNotice.sections : privacyNotice.sections.slice(1, 4)).map((section) => (
          <View key={section.heading} style={styles.section}>
            <AppText variant="caption" tone="secondary">
              {section.heading}
            </AppText>
            <AppText>{section.body}</AppText>
          </View>
        ))}
        <Button
          variant="text"
          label={expanded ? tr.onboarding.hideNotice : tr.onboarding.showNotice}
          onPress={() => setExpanded((v) => !v)}
        />
      </Card>
      <CheckRow label={tr.onboarding.readNotice} checked={noticeRead} onToggle={() => setNoticeRead((v) => !v)} />
      <Card>
        <AppText variant="heading">{healthDataConsent.title}</AppText>
        <AppText>{healthDataConsent.body}</AppText>
      </Card>
      <CheckRow label={tr.onboarding.giveConsent} checked={consent} onToggle={() => setConsent((v) => !v)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touch.button },
  box: {
    width: 28,
    height: 28,
    borderRadius: radius.md / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLabel: { flex: 1 },
});
