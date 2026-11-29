import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { DatabaseProvider, settings } from '@/data/DatabaseProvider';
import { tr } from '@/i18n/tr';
import { AppThemeProvider, EmptyState, useAppTheme } from '@/ui';

function RootNavigator() {
  const { name, colors } = useAppTheme();

  // Gezinme çubuklarının renkleri de tasarım tokenlarından gelir.
  const navigationTheme = useMemo(() => {
    const base = name === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [name, colors]);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={name === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="ayarlar"
          options={{ presentation: 'modal', headerShown: true, title: tr.settings.title }}
        />
      </Stack>
    </ThemeProvider>
  );
}

function DatabaseError() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.error, { backgroundColor: colors.background }]}>
      <EmptyState title={tr.errors.databaseTitle} description={tr.errors.databaseBody} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider
      initialPreference={settings.getThemePreference()}
      onPreferenceChange={settings.setThemePreference}>
      <DatabaseProvider renderError={() => <DatabaseError />}>
        <RootNavigator />
      </DatabaseProvider>
    </AppThemeProvider>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, justifyContent: 'center' },
});
