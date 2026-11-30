import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { IconButton, spacing } from '@/ui';

/** Ek gıda ekranlarının üst çubuğu: geri (ya da Rehber'e dön) */
export function BackBar() {
  return (
    <View style={styles.bar}>
      <IconButton
        icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
        label={tr.food.recipe.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/rehber'))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
});
