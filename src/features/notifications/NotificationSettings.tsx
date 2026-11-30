import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { healthNeedsAttention, type NotificationKind, type NotificationPrefs } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, radius, spacing, touch, useAppTheme } from '@/ui';

import { useNotifications } from './NotificationsProvider';

const KINDS: NotificationKind[] = ['putDownSoon', 'bedtimeSoon', 'wakeUpDue', 'shortNapRetry', 'forgotLog'];

/** Hangi hatırlatmanın kaç dk önce geleceği seçilebilir */
const LEAD_OPTIONS: Partial<Record<NotificationKind, { key: 'putDownLeadMin' | 'bedtimeLeadMin'; values: number[] }>> = {
  putDownSoon: { key: 'putDownLeadMin', values: [5, 10, 15] },
  bedtimeSoon: { key: 'bedtimeLeadMin', values: [10, 15, 30] },
};

/** Ayarlar ekranındaki "Bildirimler" bölümü: durum, açma/kapama ve ne kadar önce. */
export function NotificationSettings() {
  const { colors } = useAppTheme();
  const { prefs, setPrefs, health, fix } = useNotifications();
  const needsFix = healthNeedsAttention(health);
  const statusText = needsFix
    ? tr.notifications.health[health as 'needsPermission' | 'blocked' | 'mayBeLate'].body
    : tr.notifications.health[health as 'ok' | 'off' | 'unsupported'];

  const toggle = (kind: NotificationKind, value: boolean) =>
    setPrefs({ ...prefs, enabled: { ...prefs.enabled, [kind]: value } });
  const setLead = (key: 'putDownLeadMin' | 'bedtimeLeadMin', value: number) =>
    setPrefs({ ...prefs, [key]: value } as NotificationPrefs);

  return (
    <View style={styles.section}>
      <AppText variant="heading" style={styles.title}>
        {tr.notifications.section}
      </AppText>
      <Card style={styles.card}>
        <AppText tone="secondary">{statusText}</AppText>
        {needsFix ? (
          <Button
            label={tr.notifications.health[health as 'needsPermission' | 'blocked' | 'mayBeLate'].action}
            onPress={() => void fix()}
          />
        ) : null}
        {KINDS.map((kind) => {
          const lead = LEAD_OPTIONS[kind];
          const on = prefs.enabled[kind];
          return (
            <View key={kind} style={[styles.row, { borderTopColor: colors.border }]}>
              <View style={styles.rowHead}>
                <AppText variant="label" style={styles.flex}>
                  {tr.notifications.kinds[kind]}
                </AppText>
                <Switch
                  value={on}
                  onValueChange={(v) => toggle(kind, v)}
                  accessibilityLabel={tr.notifications.kinds[kind]}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor={colors.surface}
                />
              </View>
              {lead && on ? (
                <View style={styles.leads} accessibilityRole="radiogroup">
                  {lead.values.map((value) => {
                    const selected = prefs[lead.key] === value;
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => setLead(lead.key, value)}
                        style={[
                          styles.lead,
                          { backgroundColor: selected ? colors.primary : colors.surfaceRaised },
                        ]}>
                        <AppText variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }}>
                          {tr.notifications.leadTime(value)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  card: { gap: spacing.sm },
  row: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm, gap: spacing.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', minHeight: touch.button - spacing.md },
  flex: { flex: 1 },
  leads: { flexDirection: 'row', gap: spacing.xs },
  lead: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
