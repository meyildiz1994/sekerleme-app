import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  changeMethod,
  checkInIntervalsFor,
  currentTrainingDay,
  DAYS_PER_MONTH,
  getAge,
  isStepDone,
  methodsForAge,
  pauseTraining,
  resumeTraining,
  slowDown,
  startTraining,
  toggleStep,
  trainingAgeGate,
  TRAINING_CORE_DAYS,
  type TrainingMethod,
  type TrainingState,
} from '@/core';
import {
  dailyStepsFor,
  METHOD_INFO,
  PREP_CHECKLIST,
  PREP_QUESTIONS,
  STOP_SIGNS,
  stepsFor,
  trainingDay,
  TRAINING_TEXT as T,
} from '@/content/training';
import { toBirthInfo } from '@/data';
import { settings } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { PremiumBadge, PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { MorningCheck, ReviewCard } from '@/features/training/parts';
import { StepList } from '@/features/training/StepList';
import { useTraining } from '@/features/training/useTraining';
import { tr } from '@/i18n/tr';
import {
  AppText,
  Button,
  Card,
  IconButton,
  Mascot,
  OptionPill,
  radius,
  Screen,
  spacing,
  useAppTheme,
} from '@/ui';

const DAILY_PREFIX = 'her-gun.';

function TopBar() {
  return (
    <View style={styles.topBar}>
      <IconButton
        icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
        label={tr.guide.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/profilim'))}
      />
    </View>
  );
}

function Disclaimer() {
  return (
    <AppText variant="caption" tone="secondary" style={styles.center}>
      {T.disclaimer}
    </AppText>
  );
}

function StopSigns() {
  return (
    <Card>
      <AppText variant="heading">{T.stopTitle}</AppText>
      {STOP_SIGNS.map((s) => (
        <AppText key={s} tone="secondary">
          • {s}
        </AppText>
      ))}
    </Card>
  );
}

function MethodPicker({
  methods,
  value,
  onChange,
}: {
  methods: TrainingMethod[];
  value: TrainingMethod | null;
  onChange: (m: TrainingMethod) => void;
}) {
  return (
    <View style={styles.gap}>
      {methods.map((m) => (
        <OptionPill
          key={m}
          role="radio"
          selected={value === m}
          label={METHOD_INFO[m].title}
          description={`${METHOD_INFO[m].summary} ${METHOD_INFO[m].duration}.`}
          onPress={() => onChange(m)}
        />
      ))}
      <AppText variant="caption" tone="secondary">
        {T.averageNote}
      </AppText>
    </View>
  );
}

/** Program başlamadan: hazırlık soruları, kontrol listesi, yöntem seçimi */
function Setup({ ageMonths, onStart }: { ageMonths: number; onStart: (m: TrainingMethod) => void }) {
  const { colors } = useAppTheme();
  const gate = trainingAgeGate(ageMonths);
  const methods = methodsForAge(ageMonths);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [prep, setPrep] = useState<string[]>(() => settings.getTrainingPrep());
  const [doctorOk, setDoctorOk] = useState(() => settings.getTrainingDoctorOk());
  const [method, setMethod] = useState<TrainingMethod | null>(methods.length === 1 ? methods[0] : null);

  const blocked = PREP_QUESTIONS.some((q) => answers[q.id] === true);
  const allAnswered = PREP_QUESTIONS.every((q) => answers[q.id] !== undefined);
  const canStart = !!method && allAnswered && !blocked && (gate === 'ok' || doctorOk);

  const togglePrep = (id: string) => {
    const next = prep.includes(id) ? prep.filter((p) => p !== id) : [...prep, id];
    setPrep(next);
    settings.setTrainingPrep(next);
  };

  return (
    <>
      <View style={styles.hero}>
        <Mascot mood="happy" size={96} />
        <PremiumBadge />
        <AppText tone="secondary" style={styles.center}>
          {T.intro}
        </AppText>
      </View>

      {gate === 'needsDoctor' ? (
        <Card>
          <AppText>{T.needsDoctor}</AppText>
          <OptionPill
            role="checkbox"
            selected={doctorOk}
            label={T.doctorConfirm}
            onPress={() => {
              setDoctorOk(!doctorOk);
              settings.setTrainingDoctorOk(!doctorOk);
            }}
          />
        </Card>
      ) : null}

      <Card>
        <AppText variant="heading">{T.prepQuestionsTitle}</AppText>
        {PREP_QUESTIONS.map((q) => (
          <View key={q.id} style={styles.gapSm}>
            <AppText>{q.question}</AppText>
            <View style={styles.row}>
              {[true, false].map((v) => {
                const selected = answers[q.id] === v;
                return (
                  <Pressable
                    key={String(v)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setAnswers({ ...answers, [q.id]: v })}
                    style={[styles.yesNo, { backgroundColor: selected ? colors.primary : colors.surfaceRaised }]}>
                    <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
                      {v ? 'Evet' : 'Hayır'}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
            {answers[q.id] === true ? <AppText tone="caution">{q.ifYes}</AppText> : null}
          </View>
        ))}
      </Card>

      <Card>
        <AppText variant="heading">{T.prepChecklistTitle}</AppText>
        <StepList steps={PREP_CHECKLIST} isDone={(id) => prep.includes(id)} onToggle={togglePrep} />
      </Card>

      <AppText variant="heading">{T.methodTitle}</AppText>
      <MethodPicker methods={methods} value={method} onChange={setMethod} />

      <Button label={T.start} disabled={!canStart} onPress={() => method && onStart(method)} />
      <StopSigns />
      <Disclaimer />
    </>
  );
}

/** Üstteki 1–14 gün şeridi */
function DayStrip({ today, viewing, onSelect }: { today: number; viewing: number; onSelect: (d: number) => void }) {
  const { colors, name } = useAppTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
      {Array.from({ length: TRAINING_CORE_DAYS }, (_, i) => i + 1).map((d) => {
        const selected = d === viewing;
        const past = d < today;
        return (
          <Pressable
            key={d}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={T.dayLabel(d)}
            onPress={() => onSelect(d)}
            style={[
              styles.dot,
              {
                backgroundColor: selected ? colors.primary : past ? colors.accent : colors.surface,
                borderColor: d === today ? colors.primary : colors.border,
              },
            ]}>
            <AppText
              variant="label"
              style={{ color: selected || (past && name === 'dark') ? colors.onPrimary : colors.text }}>
              {d}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Program({
  state,
  todayKey,
  ageMonths,
  exactMonths,
  onChange,
}: {
  state: TrainingState;
  todayKey: string;
  ageMonths: number;
  /** Küsuratlı yaş (ay): yaşa bağlı her gün adımları için */
  exactMonths: number;
  onChange: (s: TrainingState) => void;
}) {
  const { colors } = useAppTheme();
  const { has } = usePremium();
  const unlocked = has('sleepTraining');
  const today = currentTrainingDay(state, todayKey);
  const [viewing, setViewing] = useState(Math.min(today, TRAINING_CORE_DAYS));
  const [pickMethod, setPickMethod] = useState(false);
  const maintenance = today > TRAINING_CORE_DAYS;
  const day = trainingDay(viewing);
  const editable = viewing <= today && !state.pausedSince;
  const locked = !unlocked;
  const isToday = viewing === today;

  return (
    <>
      <View style={styles.programHead}>
        <AppText tone="secondary" style={styles.center}>
          {METHOD_INFO[state.method].title} · {maintenance ? T.maintenanceTitle : T.dayLabel(today)}
        </AppText>
      </View>
      <DayStrip today={today} viewing={viewing} onSelect={setViewing} />

      {state.pausedSince ? (
        <Card tone="soft">
          <AppText>{T.pausedBanner}</AppText>
          <Button variant="soft" label={T.resume} onPress={() => onChange(resumeTraining(state, todayKey))} />
        </Card>
      ) : null}

      {maintenance && isToday ? (
        <Card>
          <AppText variant="heading">{T.maintenanceTitle}</AppText>
          <AppText tone="secondary">{T.maintenanceBody}</AppText>
        </Card>
      ) : null}

      {day ? (
        <Card>
          <View style={styles.dayHead}>
            <AppText variant="heading" style={styles.flex}>
              {T.dayLabel(day.day)} · {day.title}
            </AppText>
          </View>
          {locked ? (
            <PremiumLock feature="sleepTraining" />
          ) : (
            <>
              {day.note ? (
                <View style={[styles.note, { backgroundColor: colors.surfaceRaised }]}>
                  <Mascot mood="happy" size={40} />
                  <AppText style={styles.flex}>{day.note}</AppText>
                </View>
              ) : null}
              {day.warning ? <AppText tone="caution">{day.warning}</AppText> : null}
              {state.method === 'checkIn' ? (
                <AppText tone="secondary">{T.checkInTable(...checkInIntervalsFor(day.day))}</AppText>
              ) : null}
              <StepList
                steps={stepsFor(day, state.method)}
                isDone={(id) => isStepDone(state, day.day, id)}
                onToggle={editable ? (id) => onChange(toggleStep(state, day.day, id)) : undefined}
              />
            </>
          )}
        </Card>
      ) : null}

      {!locked ? (
        <Card>
          <AppText variant="heading">{T.dailyTitle}</AppText>
          <StepList
            steps={dailyStepsFor(exactMonths)}
            isDone={(id) => isStepDone(state, viewing, DAILY_PREFIX + id)}
            onToggle={editable ? (id) => onChange(toggleStep(state, viewing, DAILY_PREFIX + id)) : undefined}
          />
        </Card>
      ) : null}

      {unlocked && isToday && today > 1 && !state.pausedSince ? (
        <MorningCheck state={state} dayKey={todayKey} onChange={onChange} />
      ) : null}

      {unlocked && day?.review ? <ReviewCard state={state} todayKey={todayKey} /> : null}

      {unlocked ? (
        <Card style={styles.actions}>
          {!maintenance && !state.pausedSince ? (
            <OptionPill label={T.slowDown} description={T.slowDownHint} onPress={() => onChange(slowDown(state))} />
          ) : null}
          {!state.pausedSince ? (
            <OptionPill
              label={T.pause}
              description={T.pauseHint}
              onPress={() => onChange(pauseTraining(state, todayKey))}
            />
          ) : null}
          <OptionPill
            label={T.changeMethod}
            description={T.changeMethodHint}
            selected={pickMethod}
            onPress={() => setPickMethod(!pickMethod)}
          />
          {pickMethod ? (
            <MethodPicker
              methods={methodsForAge(ageMonths)}
              value={state.method}
              onChange={(m) => {
                if (m !== state.method) {
                  onChange(changeMethod(state, m, todayKey));
                  setViewing(1);
                }
                setPickMethod(false);
              }}
            />
          ) : null}
        </Card>
      ) : null}

      <StopSigns />
      <Disclaimer />
    </>
  );
}

/** Gün gün uyku eğitimi programı (tamamı Premium; hazırlık ve gün başlıkları herkese açık) */
export default function TrainingScreen() {
  const { baby } = useProfile();
  const { day } = useDay();
  const [state, setState] = useTraining();
  const age = baby ? getAge(toBirthInfo(baby), new Date(`${day.dayKey}T12:00:00`)) : null;
  const ageMonths = age?.planAgeMonths ?? 0;
  const exactMonths = age ? age.correctedDays / DAYS_PER_MONTH : 0;
  const gate = trainingAgeGate(ageMonths);

  return (
    <Screen topBar={<TopBar />} title={T.title}>
      {gate === 'tooYoung' && !state ? (
        <>
          <View style={styles.hero}>
            <Mascot mood="sleeping" size={96} />
            <AppText style={styles.center}>{T.tooYoung}</AppText>
          </View>
          <Button
            variant="soft"
            label={T.tooYoungLink}
            onPress={() => router.push({ pathname: '/makale/[id]', params: { id: 'uyaniklik-penceresi' } })}
          />
          <Disclaimer />
        </>
      ) : state ? (
        <Program state={state} todayKey={day.dayKey} ageMonths={ageMonths} exactMonths={exactMonths} onChange={setState} />
      ) : (
        <Setup ageMonths={ageMonths} onStart={(m) => setState(startTraining(m, day.dayKey))} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
  hero: { alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  gap: { gap: spacing.sm },
  gapSm: { gap: spacing.xs, marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  yesNo: {
    minHeight: 44,
    minWidth: 88,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  programHead: { alignItems: 'center' },
  strip: { gap: spacing.xs, paddingVertical: spacing.xs },
  dot: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  note: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md, padding: spacing.sm },
  actions: { gap: spacing.sm },
});
