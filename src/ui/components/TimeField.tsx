import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing, typography } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  value: Date;
  onChange: (value: Date) => void;
};

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** "14:05" → aynı günün o saati; geçersizse null */
export function parseClock(text: string, base: Date): Date | null {
  const match = /^(\d{1,2})[:.](\d{2})$/.exec(text.trim());
  if (!match) return null;
  const [h, m] = [Number(match[1]), Number(match[2])];
  if (h > 23 || m > 59) return null;
  const next = new Date(base);
  next.setHours(h, m, 0, 0);
  return next;
}

/** Saat alanı: iOS'ta küçük saat seçici, Android'de sistem penceresi, web'de elle yazım (SS:DD). */
export function TimeField({ label, value, onChange }: Props) {
  const { colors, name } = useAppTheme();
  const [webText, setWebText] = useState(() => clock(value));
  const keepDay = (picked: Date) => {
    const next = new Date(value);
    next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    return next;
  };

  return (
    <View style={[styles.row, { backgroundColor: colors.surface }]}>
      <AppText style={styles.flex}>{label}</AppText>
      {Platform.OS === 'web' ? (
        <TextInput
          accessibilityLabel={label}
          value={webText}
          placeholder="SS:DD"
          placeholderTextColor={colors.textSecondary}
          inputMode="numeric"
          onChangeText={(text) => {
            setWebText(text);
            const parsed = parseClock(text, value);
            if (parsed) onChange(parsed);
          }}
          style={[styles.web, typography.label, { color: colors.text, borderColor: colors.border }]}
        />
      ) : Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          mode="time"
          display="compact"
          locale="tr-TR"
          themeVariant={name}
          accentColor={colors.primary}
          onChange={(_, date) => {
            if (date) onChange(keepDay(date));
          }}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${clock(value)}`}
          onPress={() =>
            DateTimePickerAndroid.open({
              value,
              mode: 'time',
              is24Hour: true,
              onChange: (event, date) => {
                if (event.type === 'set' && date) onChange(keepDay(date));
              },
            })
          }
          style={[styles.android, { borderColor: colors.border }]}>
          <AppText variant="label">{clock(value)}</AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
  },
  flex: { flex: 1 },
  web: { minWidth: 88, minHeight: 48, borderWidth: 1.5, borderRadius: radius.md, textAlign: 'center' },
  android: { minHeight: 48, paddingHorizontal: spacing.md, borderWidth: 1.5, borderRadius: radius.md, justifyContent: 'center' },
});
