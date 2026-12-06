import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { DatabaseProvider, settings } from '@/data/DatabaseProvider';
import { AppResetBoundary } from '@/features/data/AppReset';
import { DayProvider } from '@/features/day/DayProvider';
import { NightDimmer } from '@/features/day/NightDimmer';
import { FoodProvider } from '@/features/food/FoodProvider';
import { GuideProvider } from '@/features/guide/GuideProvider';
import { MonetizationProvider } from '@/features/monetization/MonetizationProvider';
import { PremiumProvider } from '@/features/monetization/PremiumProvider';
import { PlayerProvider } from '@/features/music/PlayerProvider';
import { NotificationsProvider } from '@/features/notifications/NotificationsProvider';
import { ProfileProvider, useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppThemeProvider, EmptyState, useAppFonts, useAppTheme } from '@/ui';

function RootNavigator() {
  const { name, colors } = useAppTheme();
  const { isReady } = useProfile();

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
        {/* Onay ve profil tamamlanmadan uygulamanın geri kalanı açılmaz */}
        <Stack.Protected guard={isReady}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profil" />
          <Stack.Screen name="ayarlar/[bolum]" />
          <Stack.Screen name="makale/[id]" />
          <Stack.Screen name="egitim" />
          <Stack.Screen name="ek-gida/malzeme" />
          <Stack.Screen name="ek-gida/tarifler" />
          <Stack.Screen name="ek-gida/tarif/[id]" />
          <Stack.Screen name="ek-gida/besin/[id]" />
          <Stack.Screen name="ek-gida/menu" />
          <Stack.Screen name="ek-gida/gorsel/[id]" />
          <Stack.Screen name="veri-sil" options={{ presentation: 'modal' }} />
          <Stack.Screen name="lisanslar" options={{ presentation: 'modal' }} />
          <Stack.Screen name="ses-kaydet" options={{ presentation: 'modal' }} />
          <Stack.Screen name="tanitim" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="yasal" options={{ presentation: 'modal' }} />
          <Stack.Screen
            name="premium"
            options={{
              presentation: 'fullScreenModal',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!isReady}>
          <Stack.Screen name="baslangic" />
        </Stack.Protected>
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
  const fontsReady = useAppFonts();
  if (!fontsReady) return null;
  return (
    <AppThemeProvider
      initialPreference={settings.getThemePreference()}
      onPreferenceChange={settings.setThemePreference}
      initialAutoNight={settings.getAutoNight()}
      onAutoNightChange={settings.setAutoNight}>
      <DatabaseProvider renderError={() => <DatabaseError />}>
        <AppResetBoundary>
          <ProfileProvider>
            <DayProvider>
              <NightDimmer />
              <PremiumProvider>
                <NotificationsProvider>
                  <PlayerProvider>
                    <MonetizationProvider>
                      <GuideProvider>
                        <FoodProvider>
                          <RootNavigator />
                        </FoodProvider>
                      </GuideProvider>
                    </MonetizationProvider>
                  </PlayerProvider>
                </NotificationsProvider>
              </PremiumProvider>
            </DayProvider>
          </ProfileProvider>
        </AppResetBoundary>
      </DatabaseProvider>
    </AppThemeProvider>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, justifyContent: 'center' },
});
