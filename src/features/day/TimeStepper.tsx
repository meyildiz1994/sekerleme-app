import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { addMinutes, placeClockTime } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, parseClock, radius, spacing, touch, typography, useAppTheme } from '@/ui';

const STEPS = [-5, -1, 1, 5];

/**
 * Saat seçimi, dakika hassasiyetinde:
 * iOS'ta saat/dakika çarkı, Android'de saate dokununca sistem saat penceresi, web'de elle yazım.
 * Altında ince ayar için ±1/±5 dk. İleri saat seçilemez.
 */
export function TimeStepper({ value, onChange }: { value: Date; onChange: (value: Date) => void }) {
  const { colors, name } = useAppTheme();
  const [webText, setWebText] = useState(() => tr.clock(value));
  const pick = (h: number, m: number) => {
    const next = placeClockTime(value, h, m, new Date());
    onChange(next);
    setWebText(tr.clock(next));
  };

  return (
    <>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          mode="time"
          display="spinner"
          locale="tr-TR"
          minuteInterval={1}
          themeVariant={name}
          textColor={colors.text}
          onChange={(_, date) => {
            if (date) pick(date.getHours(), date.getMinutes());
          }}
          style={styles.wheel}
        />
      ) : Platform.OS === 'web' ? (
        <TextInput
          accessibilityLabel={tr.now.retimeTitle}
          value={webText}
          placeholder="SS:DD"
          placeholderTextColor={colors.textSecondary}
          inputMode="numeric"
          maxLength={5}
          onChangeText={(text) => {
            setWebText(text);
            const parsed = parseClock(text, value);
            if (parsed) onChange(placeClockTime(value, parsed.getHours(), parsed.getMinutes(), new Date()));
          }}
          style={[typography.hero, styles.webInput, { color: colors.text, borderColor: colors.border }]}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${tr.now.retimeTitle}, ${tr.clock(value)}`}
          accessibilityHint={tr.now.retimeTapHint}
          onPress={() =>
            DateTimePickerAndroid.open({
              value,
              mode: 'time',
              is24Hour: true,
              onChange: (event, date) => {
                if (event.type === 'set' && date) pick(date.getHours(), date.getMinutes());
              },
            })
          }>
          <AppText variant="hero" style={styles.center} accessibilityLiveRegion="polite">
            {tr.clock(value)}
          </AppText>
          <AppText variant="caption" tone="secondary" style={styles.center}>
            {tr.now.retimeTapHint}
          </AppText>
        </Pressable>
      )}
      <View style={styles.steps}>
        {STEPS.map((step) => {
          const candidate = addMinutes(value, step);
          const disabled = candidate > new Date();
          return (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={`${step > 0 ? '+' : ''}${step} dk`}
              disabled={disabled}
              onPress={() => {
                onChange(candidate);
                setWebText(tr.clock(candidate));
              }}
              style={[styles.step, { backgroundColor: colors.surface, borderColor: colors.border }, disabled && styles.disabled]}>
              <AppText variant="label">{`${step > 0 ? '+' : '−'}${Math.abs(step)}`}</AppText>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  wheel: { alignSelf: 'center', height: 180 },
  webInput: { alignSelf: 'center', minWidth: 260, borderWidth: 1.5, borderRadius: radius.lg, textAlign: 'center' },
  steps: { flexDirection: 'row', gap: spacing.sm },
  step: {
    flex: 1,
    minHeight: touch.button,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
});
