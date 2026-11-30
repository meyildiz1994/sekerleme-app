import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAppTheme } from '../theme';
import { radius, spacing, touch, typography } from '../tokens';
import { AppText } from './AppText';

type Props = {
  label: string;
  /** YYYY-AA-GG */
  value: string | null;
  onChange: (value: string) => void;
  placeholder: string;
  /** Web'de elle yazım için ipucu, ör. GG.AA.YYYY */
  inputHint: string;
  invalidInputMessage: string;
  monthNames: readonly string[];
  minimumDate?: Date;
  maximumDate?: Date;
  /** Alanın altında gösterilen kısa açıklama */
  hint?: string;
  error?: string;
  /** iOS'ta tarih çarkı alanın altında hep açık dursun (kurulum ekranı) */
  wheel?: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** "GG.AA.YYYY" → YYYY-AA-GG; geçersizse null */
export function parseTurkishDate(text: string): string | null {
  const match = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return toKey(date);
}

export function formatDateKey(key: string, monthNames: readonly string[]): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${d} ${monthNames[m - 1]} ${y}`;
}

/**
 * Tarih alanı. iOS'ta takvim alanın altında açılır, Android'de sistem penceresi açılır.
 * Web önizlemesinde tarih elle yazılır.
 */
export function DateField({
  label,
  value,
  onChange,
  placeholder,
  inputHint,
  invalidInputMessage,
  monthNames,
  minimumDate,
  maximumDate,
  hint,
  error,
  wheel = false,
}: Props) {
  const { colors, name } = useAppTheme();
  const [iosOpen, setIosOpen] = useState(wheel);
  const [webText, setWebText] = useState(() => (value ? value.split('-').reverse().join('.') : ''));
  const [webInvalid, setWebInvalid] = useState(false);
  const current = value ? fromKey(value) : (minimumDate ?? maximumDate ?? new Date());
  const message = error ?? (webInvalid ? invalidInputMessage : undefined);

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        minimumDate,
        maximumDate,
        mode: 'date',
        onChange: (event, date) => {
          if (event.type === 'set' && date) onChange(toKey(date));
        },
      });
    } else {
      setIosOpen((v) => !v);
    }
  };

  const fieldStyle = [
    styles.field,
    { backgroundColor: colors.surface, borderColor: message ? colors.caution : colors.border },
  ];

  return (
    <View style={styles.root}>
      {label ? (
        <AppText variant="caption" tone="secondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      {hint ? (
        <AppText variant="caption" tone="secondary" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
      {Platform.OS === 'web' ? (
        <TextInput
          accessibilityLabel={label || placeholder}
          value={webText}
          placeholder={inputHint}
          placeholderTextColor={colors.textSecondary}
          inputMode="numeric"
          onChangeText={(text) => {
            setWebText(text);
            const parsed = parseTurkishDate(text);
            setWebInvalid(text.length >= 8 && !parsed);
            if (parsed) onChange(parsed);
          }}
          style={[fieldStyle, typography.label, styles.center, { color: colors.text }]}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label || placeholder}
          accessibilityValue={{ text: value ? formatDateKey(value, monthNames) : placeholder }}
          onPress={open}
          style={fieldStyle}>
          <AppText variant="label" tone={value ? 'default' : 'secondary'} style={styles.center}>
            {value ? formatDateKey(value, monthNames) : placeholder}
          </AppText>
        </Pressable>
      )}
      {Platform.OS === 'ios' && iosOpen ? (
        <DateTimePicker
          value={current}
          mode="date"
          display={wheel ? 'spinner' : 'inline'}
          locale="tr-TR"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          themeVariant={name}
          accentColor={colors.primary}
          onChange={(_, date) => {
            if (date) onChange(toKey(date));
          }}
        />
      ) : null}
      {message ? (
        <AppText variant="caption" tone="caution" accessibilityLiveRegion="polite" style={styles.center}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xs },
  field: {
    minHeight: touch.button,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  label: { paddingHorizontal: spacing.md },
  hint: { paddingHorizontal: spacing.md, marginBottom: spacing.xs },
});
