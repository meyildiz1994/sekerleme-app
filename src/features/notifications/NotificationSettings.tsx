import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import {
  ACTIVITY_LEAD_OPTIONS,
  FEED_LEAD_OPTIONS,
  healthNeedsAttention,
  type NotificationKind,
  type NotificationPrefs,
} from '@/core';
import { PremiumBadge, PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, radius, spacing, touch, useAppTheme } from '@/ui';

import { useNotifications } from './NotificationsProvider';

const KINDS: NotificationKind[] = ['putDownSoon', 'bedtimeSoon', 'shortNapRetry', 'forgotLog'];
/** Premium: planla birlikte kayan akıllı hatırlatmalar */
const SMART_KINDS: NotificationKind[] = ['feedBeforeSleep', 'activityBeforeSleep', 'wakeUpDue'];

type LeadKey = 'putDownLeadMin' | 'bedtimeLeadMin' | 'feedLeadMin' | 'activityLeadMin';

/** Hangi hatırlatmanın kaç dk önce geleceği seçilebilir */
const LEAD_OPTIONS: Partial<Record<NotificationKind, { key: LeadKey; values: readonly number[] }>> = {
  putDownSoon: { key: 'putDownLeadMin', values: [5, 10, 15] },
  bedtimeSoon: { key: 'bedtimeLeadMin', values: [10, 15, 30] },
  feedBeforeSleep: { key: 'feedLeadMin', values: FEED_LEAD_OPTIONS },
  activityBeforeSleep: { key: 'activityLeadMin', values: ACTIVITY_LEAD_OPTIONS },
};

/** Ayarlar ekranındaki "Bildirimler" bölümü: durum, açma/kapama ve ne kadar önce. */
export function NotificationSettings() {
  const { health, fix, upcoming, sendTest } = useNotifications();
  const [testSent, setTestSent] = useState(false);
  const needsFix = healthNeedsAttention(health);
  const statusText = needsFix
    ? tr.notifications.health[health as 'needsPermission' | 'blocked' | 'mayBeLate'].body
    : tr.notifications.health[health as 'ok' | 'off' | 'unsupported'];

  const { colors } = useAppTheme();
  const { has } = usePremium();
  const { baby } = useProfile();
  const smart = has('smartReminders');

  return (
    <View style={styles.section}>
      <Card style={styles.card}>
        <AppText tone="secondary">{statusText}</AppText>
        {needsFix ? (
          <Button
            label={tr.notifications.health[health as 'needsPermission' | 'blocked' | 'mayBeLate'].action}
            onPress={() => void fix()}
          />
        ) : null}
        {health === 'ok' || health === 'mayBeLate' ? (
          <View style={[styles.next, { backgroundColor: colors.surfaceRaised }]}>
            <AppText variant="label">
              {upcoming
                ? tr.notifications.health.nextAt(
                    tr.notifications.content[upcoming.kind]({ ...upcoming.params, babyName: baby?.name ?? '' } as never)
                      .title,
                    upcoming.fireAt,
                  )
                : tr.notifications.health.noneYet}
            </AppText>
          </View>
        ) : null}
        {health !== 'unsupported' && health !== 'blocked' ? (
          <Button
            variant="soft"
            label={tr.notifications.health.testButton}
            onPress={() => void sendTest().then(() => setTestSent(true))}
          />
        ) : null}
        {testSent ? (
          <AppText variant="caption" tone="secondary" accessibilityLiveRegion="polite">
            {tr.notifications.health.testSent}
          </AppText>
        ) : null}
        {KINDS.map((kind) => (
          <KindRow key={kind} kind={kind} />
        ))}
      </Card>
      <View style={styles.smartHead}>
        <AppText variant="heading" style={styles.flex}>
          {tr.notifications.smartSection}
        </AppText>
        <PremiumBadge />
      </View>
      <Card style={styles.card}>
        <AppText tone="secondary">{tr.notifications.smartSectionHint(baby?.name ?? '')}</AppText>
        {smart ? (
          SMART_KINDS.map((kind) => <KindRow key={kind} kind={kind} />)
        ) : (
          <PremiumLock feature="smartReminders" />
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  card: { gap: spacing.sm },
  row: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm, gap: spacing.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: touch.button - spacing.md },
  smartHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    marginTop: spacing.sm,
  },
  flex: { flex: 1 },
  next: { borderRadius: radius.md, padding: spacing.md },
  leads: { flexDirection: 'row', gap: spacing.xs },
  lead: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/** Bir hatırlatma türü: aç/kapa ve varsa "kaç dk önce" seçimi */
function KindRow({ kind }: { kind: NotificationKind }) {
  const { colors } = useAppTheme();
  const { prefs, setPrefs, askIfNeeded } = useNotifications();
  const lead = LEAD_OPTIONS[kind];
  const on = prefs.enabled[kind];
  const hint = tr.notifications.kindHints[kind];
  const toggle = (value: boolean) => {
    setPrefs({ ...prefs, enabled: { ...prefs.enabled, [kind]: value } });
    // Hatırlatma açıldıysa ve izin hiç sorulmadıysa hemen sor: yoksa açık görünür ama gelmez
    if (value) void askIfNeeded();
  };
  const setLead = (key: LeadKey, value: number) => setPrefs({ ...prefs, [key]: value } as NotificationPrefs);

  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
      <View style={styles.rowHead}>
        <View style={styles.flex}>
          <AppText variant="label">{tr.notifications.kinds[kind]}</AppText>
          {hint ? (
            <AppText variant="caption" tone="secondary">
              {hint}
            </AppText>
          ) : null}
        </View>
        <Switch
          value={on}
          onValueChange={toggle}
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
                style={[styles.lead, { backgroundColor: selected ? colors.primary : colors.surfaceRaised }]}>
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
}
