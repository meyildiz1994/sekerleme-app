import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { getAge, trainingAgeGate } from "@/core";
import { TRAINING_TEXT as T } from "@/content/training";
import { toBirthInfo } from "@/data";
import { settings } from "@/data/DatabaseProvider";
import { useProfile } from "@/features/profile/ProfileProvider";
import { AppText, Button, Card, Mascot, spacing } from "@/ui";

import { useTraining } from "./useTraining";

/**
 * Şimdi ekranında uyku eğitimine davet: bebek 6 aydan büyükse, program başlamamışsa
 * ve kart kapatılmadıysa görünür. Programı açar; kilitliyse Premium oradan açılır.
 */
export function StartTrainingCard({ todayKey }: { todayKey: string }) {
  const { baby } = useProfile();
  const [state] = useTraining();
  const [dismissed, setDismissed] = useState(() =>
    settings.getTrainingCardDismissed(),
  );
  if (!baby || state || dismissed) return null;
  const months = getAge(
    toBirthInfo(baby),
    new Date(`${todayKey}T12:00:00`),
  ).planAgeMonths;
  if (trainingAgeGate(months) !== "ok") return null;

  return (
    <Card tone="soft" style={styles.card}>
      <View style={styles.row}>
        <Mascot mood="sleeping" size={72} />
        <View style={styles.flex}>
          <AppText variant="heading">{T.startCardTitle}</AppText>
          <AppText tone="secondary">{T.startCardBody}</AppText>
        </View>
      </View>
      <Button
        label={T.startCardButton}
        onPress={() => router.push("/egitim")}
      />
      <Button
        variant="text"
        label={T.startCardDismiss}
        onPress={() => {
          settings.setTrainingCardDismissed();
          setDismissed(true);
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  flex: { flex: 1, gap: 2 },
});
