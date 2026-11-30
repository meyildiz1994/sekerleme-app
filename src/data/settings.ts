/**
 * Küçük ayarlar (tema vb.) için anahtar-değer deposu.
 *
 * Plandaki MMKV yerine expo-sqlite'ın kv-store'u kullanılıyor: aynı veritabanı motoru,
 * senkron okuma (uygulama açılırken tema titremeden gelir) ve Expo Go'da da çalışır.
 */
import { z } from "zod";

import {
  DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_SCHEDULE_OPTIONS,
  parseGuidePack,
  SHORT_NAP_WAIT_OPTIONS,
  WAKE_WINDOW_OFFSETS,
  type AdState,
  type GuidePack,
  type NotificationPrefs,
  type Tastings,
  type TrainingState,
} from "@/core";

export type KeyValueStore = {
  getItemSync(key: string): string | null;
  setItemSync(key: string, value: string): void;
  removeItemSync(key: string): void;
};

const KEYS = {
  themePreference: "settings.themePreference",
  /** Gece otomatik karartma ("0" kapalı); varsayılan açık */
  autoNight: "settings.autoNight",
  notificationPrefs: "settings.notificationPrefs",
  shortNapWaitMin: "settings.shortNapWaitMin",
  /** Uyanıklık pencerelerine eklenen dakika (WAKE_WINDOW_OFFSETS) */
  wakeWindowOffsetMin: "settings.wakeWindowOffsetMin",
  /** Kapatılan "uyku düzeni değişebilir" kartının yeni bant kimliği */
  bandNoticeDismissed: "state.bandNoticeDismissed",
  trainingCardDismissed: "state.trainingCardDismissed",
  /** "Sen nasılsın?" kartının en son cevaplandığı gün */
  parentCheckDay: "state.parentCheckDay",
  /** Akşam rutini: {"dayKey": "...", "done": ["banyo", ...]} (sadece o günün) */
  routine: "state.routine",
  /** "<gün>/<uyku kimliği>": beklemesi bitirilen son kısa uyku */
  shortNapDismissed: "state.shortNapDismissed",
  /** Sunucudan indirilen son geçerli Rehber paketi (JSON) */
  guidePack: "content.guidePack",
  /** Rehber paketinin en son kontrol edildiği an (ms) */
  guideCheckedAt: "content.guideCheckedAt",
  /** Tam ekran reklam sayacı (JSON) */
  adState: "ads.state",
  /** Mağazanın son bildirdiği "reklamları kaldır" durumu; çevrimdışı açılış için */
  adsRemoved: "purchase.adsRemoved",
  /** Ebeveynin kendi ses kayıtları (sadece liste; ses dosyaları belge klasöründe) */
  recordings: "music.recordings",
  /** Müzik'teki "ninni kaydet" davetinin kapatıldığı an */
  recordInviteDismissed: "state.recordInviteDismissed",
  /** Kısa tanıtımın görüldüğü (ya da atlandığı) an */
  tourSeen: "state.tourSeen",
  /** Uyku eğitimi programının durumu (JSON, TrainingState) */
  training: "training.state",
  /** Başlamadan önce işaretlenen hazırlık adımları */
  trainingPrep: "training.prep",
  /** 4–6 ay: "çocuk doktorumuzla konuştuk" onayı */
  trainingDoctorOk: "training.doctorOk",
  /** Ek gıda tadım günlüğü (JSON, Tastings) */
  foodTastings: "food.tastings",
  /** "Elimde ne var?" ekranında en son seçilen malzemeler */
  foodSelected: "food.selected",
  /** Ek gıda sağlık uyarısının onaylandığı an */
  foodDisclaimerSeen: "food.disclaimerSeen",
  /** Rehber sekmesinde son açılan bölüm: "sleep" ya da "food" */
  guideSection: "state.guideSection",
  /** Haftalık menüde değiştirilen öğünler ve alışveriş listesinde işaretlenenler (JSON, FoodMenuState) */
  foodMenu: "food.menu",
} as const;

export const ALL_SETTING_KEYS = Object.values(KEYS);

const themePreferenceSchema = z.enum(["dark", "light", "system"]);
export type StoredThemePreference = z.infer<typeof themePreferenceSchema>;

const foodMenuSchema = z.object({
  weekKey: z.string(),
  overrides: z.record(z.string(), z.string()),
  swaps: z.number(),
  checked: z.array(z.string()),
});
export type FoodMenuState = z.infer<typeof foodMenuSchema>;

const tastingSchema = z.object({
  firstAt: z.number(),
  reaction: z.enum(["liked", "disliked", "reaction"]).nullable(),
  note: z.string().optional(),
});

const adStateSchema = z.object({
  firstLaunchAt: z.number(),
  lastShownAt: z.number().nullable(),
  shownDayKey: z.string().nullable(),
  shownCount: z.number().int().min(0),
});

const recordingSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(40),
  createdAt: z.number(),
  durationSec: z.number().min(0),
});
export type VoiceRecording = z.infer<typeof recordingSchema>;

const routineSchema = z.object({
  dayKey: z.string(),
  done: z.array(z.string()),
});

const methodSchema = z.enum(["chair", "checkIn", "stayClose"]);
const dayKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const trainingSchema = z.object({
  method: methodSchema,
  startDayKey: dayKeySchema,
  extraDays: z.number().int().min(0),
  pausedDays: z.number().int().min(0),
  pausedSince: dayKeySchema.nullable(),
  done: z.record(z.string(), z.array(z.string())),
  morning: z.record(
    z.string(),
    z.object({
      fallAsleepMin: z.union([
        z.literal(5),
        z.literal(10),
        z.literal(20),
        z.literal(30),
      ]),
      wakings: z.number().int().min(0).max(3),
    }),
  ),
});

const leadSchema = z.number().int().min(0).max(60);
const notificationPrefsSchema = z.object({
  enabled: z.object({
    putDownSoon: z.boolean(),
    wakeUpDue: z.boolean(),
    bedtimeSoon: z.boolean(),
    shortNapRetry: z.boolean(),
    // Sonradan eklendi: eski kayıtlarda yok, varsayılan açık
    forgotLog: z.boolean().default(true),
    feedBeforeSleep: z.boolean().default(true),
    activityBeforeSleep: z.boolean().default(true),
  }),
  putDownLeadMin: leadSchema,
  bedtimeLeadMin: leadSchema,
  feedLeadMin: z.number().int().min(0).max(120).default(45),
  activityLeadMin: z.number().int().min(0).max(120).default(30),
});

/** Bir ayar okunamazsa varsayılan kullanılır; ayar yüzünden uygulama açılmaz hale gelmez. */
function safeRead(store: KeyValueStore, key: string): string | null {
  try {
    return store.getItemSync(key);
  } catch {
    return null;
  }
}

function safeWrite(store: KeyValueStore, key: string, value: string) {
  try {
    store.setItemSync(key, value);
  } catch {
    // Kaydedilemese de uygulama çalışmaya devam eder
  }
}

export function createSettings(store: KeyValueStore) {
  return {
    getThemePreference(): StoredThemePreference | null {
      const parsed = themePreferenceSchema.safeParse(
        safeRead(store, KEYS.themePreference),
      );
      return parsed.success ? parsed.data : null;
    },
    setThemePreference(value: StoredThemePreference) {
      try {
        store.setItemSync(KEYS.themePreference, value);
      } catch {
        // Ayar kaydedilemese de uygulama çalışmaya devam eder (ör. web önizlemesi ilk saniye)
      }
    },
    getAutoNight(): boolean {
      return safeRead(store, KEYS.autoNight) !== "0";
    },
    setAutoNight(on: boolean) {
      safeWrite(store, KEYS.autoNight, on ? "1" : "0");
    },
    /** Kayıtlı değilse ya da bozuksa varsayılanlar */
    getNotificationPrefs(): NotificationPrefs {
      const raw = safeRead(store, KEYS.notificationPrefs);
      if (!raw) return DEFAULT_NOTIFICATION_PREFS;
      try {
        const parsed = notificationPrefsSchema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : DEFAULT_NOTIFICATION_PREFS;
      } catch {
        return DEFAULT_NOTIFICATION_PREFS;
      }
    },
    setNotificationPrefs(value: NotificationPrefs) {
      try {
        store.setItemSync(
          KEYS.notificationPrefs,
          JSON.stringify(notificationPrefsSchema.parse(value)),
        );
      } catch {
        // Kaydedilemezse bir sonraki açılışta varsayılanlar kullanılır
      }
    },
    getShortNapWaitMin(): number {
      const value = Number(safeRead(store, KEYS.shortNapWaitMin));
      return (SHORT_NAP_WAIT_OPTIONS as readonly number[]).includes(value)
        ? value
        : DEFAULT_SCHEDULE_OPTIONS.shortNapWaitMin;
    },
    setShortNapWaitMin(value: number) {
      safeWrite(store, KEYS.shortNapWaitMin, String(value));
    },
    getWakeWindowOffsetMin(): number {
      const value = Number(safeRead(store, KEYS.wakeWindowOffsetMin) ?? 0);
      return (WAKE_WINDOW_OFFSETS as readonly number[]).includes(value)
        ? value
        : 0;
    },
    setWakeWindowOffsetMin(value: number) {
      safeWrite(store, KEYS.wakeWindowOffsetMin, String(value));
    },
    getParentCheckDay(): string | null {
      return safeRead(store, KEYS.parentCheckDay);
    },
    setParentCheckDay(dayKey: string) {
      safeWrite(store, KEYS.parentCheckDay, dayKey);
    },
    getBandNoticeDismissed(): string | null {
      return safeRead(store, KEYS.bandNoticeDismissed);
    },
    setBandNoticeDismissed(bandId: string) {
      safeWrite(store, KEYS.bandNoticeDismissed, bandId);
    },
    /** Şimdi ekranındaki "uyku eğitimi" davet kartı kapatıldı mı */
    getTrainingCardDismissed(): boolean {
      return safeRead(store, KEYS.trainingCardDismissed) === "1";
    },
    setTrainingCardDismissed() {
      safeWrite(store, KEYS.trainingCardDismissed, "1");
    },
    /** O günün işaretlenen rutin adımları; başka güne aitse boş */
    getRoutineDone(dayKey: string): string[] {
      try {
        const parsed = routineSchema.safeParse(
          JSON.parse(safeRead(store, KEYS.routine) ?? "null"),
        );
        return parsed.success && parsed.data.dayKey === dayKey
          ? parsed.data.done
          : [];
      } catch {
        return [];
      }
    },
    setRoutineDone(dayKey: string, done: string[]) {
      safeWrite(store, KEYS.routine, JSON.stringify({ dayKey, done }));
    },
    getShortNapDismissed(): string | null {
      return safeRead(store, KEYS.shortNapDismissed);
    },
    setShortNapDismissed(value: string) {
      safeWrite(store, KEYS.shortNapDismissed, value);
    },
    /** Kayıtlı paket bozuksa ya da bu sürüm anlayamıyorsa null */
    getGuidePack(): GuidePack | null {
      const raw = safeRead(store, KEYS.guidePack);
      if (!raw) return null;
      try {
        return parseGuidePack(JSON.parse(raw));
      } catch {
        return null;
      }
    },
    setGuidePack(pack: GuidePack) {
      safeWrite(store, KEYS.guidePack, JSON.stringify(pack));
    },
    getGuideCheckedAt(): number | null {
      const raw = safeRead(store, KEYS.guideCheckedAt);
      const value = raw === null ? NaN : Number(raw);
      return Number.isFinite(value) ? value : null;
    },
    setGuideCheckedAt(value: number) {
      safeWrite(store, KEYS.guideCheckedAt, String(value));
    },
    /** İlk okumada kurulum zamanı olarak "şimdi" kaydedilir */
    getAdState(now: number): AdState {
      const raw = safeRead(store, KEYS.adState);
      if (raw) {
        try {
          const parsed = adStateSchema.safeParse(JSON.parse(raw));
          if (parsed.success) return parsed.data;
        } catch {
          // bozuk kayıt: aşağıda yeniden oluşturulur
        }
      }
      const initial: AdState = {
        firstLaunchAt: now,
        lastShownAt: null,
        shownDayKey: null,
        shownCount: 0,
      };
      safeWrite(store, KEYS.adState, JSON.stringify(initial));
      return initial;
    },
    setAdState(value: AdState) {
      safeWrite(store, KEYS.adState, JSON.stringify(value));
    },
    getAdsRemoved(): boolean {
      return safeRead(store, KEYS.adsRemoved) === "true";
    },
    setAdsRemoved(value: boolean) {
      safeWrite(store, KEYS.adsRemoved, value ? "true" : "false");
    },
    /** Bozuk kayıtlar atlanır, diğerleri korunur */
    getRecordings(): VoiceRecording[] {
      try {
        const raw = JSON.parse(safeRead(store, KEYS.recordings) ?? "[]");
        if (!Array.isArray(raw)) return [];
        return raw.flatMap((r) => {
          const parsed = recordingSchema.safeParse(r);
          return parsed.success ? [parsed.data] : [];
        });
      } catch {
        return [];
      }
    },
    setRecordings(value: VoiceRecording[]) {
      safeWrite(
        store,
        KEYS.recordings,
        JSON.stringify(value.map((r) => recordingSchema.parse(r))),
      );
    },
    getRecordInviteDismissed(): boolean {
      return safeRead(store, KEYS.recordInviteDismissed) !== null;
    },
    setRecordInviteDismissed() {
      safeWrite(store, KEYS.recordInviteDismissed, String(Date.now()));
    },
    getTourSeen(): boolean {
      return safeRead(store, KEYS.tourSeen) !== null;
    },
    setTourSeen() {
      safeWrite(store, KEYS.tourSeen, String(Date.now()));
    },
    getTraining(): TrainingState | null {
      try {
        const parsed = trainingSchema.safeParse(
          JSON.parse(safeRead(store, KEYS.training) ?? "null"),
        );
        return parsed.success ? parsed.data : null;
      } catch {
        return null;
      }
    },
    setTraining(value: TrainingState | null) {
      if (value === null) store.removeItemSync(KEYS.training);
      else
        safeWrite(
          store,
          KEYS.training,
          JSON.stringify(trainingSchema.parse(value)),
        );
    },
    getTrainingPrep(): string[] {
      try {
        const parsed = z
          .array(z.string())
          .safeParse(JSON.parse(safeRead(store, KEYS.trainingPrep) ?? "[]"));
        return parsed.success ? parsed.data : [];
      } catch {
        return [];
      }
    },
    setTrainingPrep(value: string[]) {
      safeWrite(store, KEYS.trainingPrep, JSON.stringify(value));
    },
    getTrainingDoctorOk(): boolean {
      return safeRead(store, KEYS.trainingDoctorOk) === "1";
    },
    setTrainingDoctorOk(value: boolean) {
      safeWrite(store, KEYS.trainingDoctorOk, value ? "1" : "0");
    },
    /** Bozuk kayıtlar atlanır, diğerleri korunur */
    getFoodTastings(): Tastings {
      try {
        const raw = JSON.parse(safeRead(store, KEYS.foodTastings) ?? "{}");
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
        const out: Tastings = {};
        for (const [id, value] of Object.entries(raw)) {
          const parsed = tastingSchema.safeParse(value);
          if (parsed.success) out[id] = parsed.data;
        }
        return out;
      } catch {
        return {};
      }
    },
    setFoodTastings(value: Tastings) {
      safeWrite(store, KEYS.foodTastings, JSON.stringify(value));
    },
    getFoodSelected(): string[] {
      try {
        const parsed = z
          .array(z.string())
          .safeParse(JSON.parse(safeRead(store, KEYS.foodSelected) ?? "[]"));
        return parsed.success ? parsed.data : [];
      } catch {
        return [];
      }
    },
    setFoodSelected(value: string[]) {
      safeWrite(store, KEYS.foodSelected, JSON.stringify(value));
    },
    getFoodDisclaimerSeen(): boolean {
      return safeRead(store, KEYS.foodDisclaimerSeen) !== null;
    },
    setFoodDisclaimerSeen() {
      safeWrite(store, KEYS.foodDisclaimerSeen, String(Date.now()));
    },
    /** Haftalık menü durumu; başka haftaya aitse yeni hafta boş başlar */
    getFoodMenu(weekKey: string): FoodMenuState {
      const empty: FoodMenuState = {
        weekKey,
        overrides: {},
        swaps: 0,
        checked: [],
      };
      try {
        const parsed = foodMenuSchema.safeParse(
          JSON.parse(safeRead(store, KEYS.foodMenu) ?? "null"),
        );
        return parsed.success && parsed.data.weekKey === weekKey
          ? parsed.data
          : empty;
      } catch {
        return empty;
      }
    },
    setFoodMenu(value: FoodMenuState) {
      safeWrite(store, KEYS.foodMenu, JSON.stringify(value));
    },
    getGuideSection(): "sleep" | "food" {
      return safeRead(store, KEYS.guideSection) === "food" ? "food" : "sleep";
    },
    setGuideSection(value: "sleep" | "food") {
      safeWrite(store, KEYS.guideSection, value);
    },
    clear() {
      for (const key of ALL_SETTING_KEYS) store.removeItemSync(key);
    },
  };
}

export type Settings = ReturnType<typeof createSettings>;
