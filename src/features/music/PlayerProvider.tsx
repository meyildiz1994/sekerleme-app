import { Asset } from 'expo-asset';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioPlayer } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { timerFinished, timerVolume } from '@/core';
import { CALMING_TIMER_MIN, isCalmingSound, type Sound } from '@/content/sounds';
import { tr } from '@/i18n/tr';

type PlayerContextValue = {
  current: Sound | null;
  playing: boolean;
  /** Bir sese dokununca: çalan sesse durdur/devam, başka sesse ona geç */
  toggle: (sound: Sound) => void;
  pause: () => void;
  resume: () => void;
  /** Kapanma zamanlayıcısı (dk); null kapalı */
  timerMinutes: number | null;
  timerEndsAt: number | null;
  setTimer: (minutes: number | null) => void;
};

// Oynatıcı ayarları bileşen dışında değiştirilir (React Compiler hook dönüş değerinin değiştirilmesine izin vermez)
function setVolume(player: AudioPlayer, volume: number) {
  player.volume = volume;
}
function setLoop(player: AudioPlayer, loop: boolean) {
  player.loop = loop;
}

// Kilit ekranı görseli: Lokum. Yerel dosya adresi (file://) olarak bir kez hazırlanır.
let artworkUrl: Promise<string | undefined> | null = null;
function lockScreenArtwork(): Promise<string | undefined> {
  artworkUrl ??= Asset.fromModule(require('../../../assets/images/lokum/kilit-ekrani.png'))
    .downloadAsync()
    .then((a) => a.localUri ?? a.uri)
    .catch(() => undefined);
  return artworkUrl;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

/**
 * Tek bir oynatıcı tüm uygulamada yaşar: sekme değişse de ekran kilitlense de ses sürer.
 * Kapanma zamanlayıcısı son dakikada sesi yavaşça kısar, sonra durdurur.
 */
export function PlayerProvider({ children }: PropsWithChildren) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [current, setCurrent] = useState<Sound | null>(null);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const modeSet = useRef(false);

  const ensureMode = useCallback(async () => {
    if (modeSet.current) return;
    modeSet.current = true;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'doNotMix',
      });
    } catch {
      modeSet.current = false;
    }
  }, []);

  const start = useCallback(
    async (sound: Sound) => {
      await ensureMode();
      if (current?.id !== sound.id) {
        player.replace(sound.source);
        setCurrent(sound);
      }
      setLoop(player, true);
      setVolume(player, timerVolume(Date.now(), timerEndsAt));
      player.play();
      const artwork = await lockScreenArtwork();
      try {
        player.setActiveForLockScreen(true, { title: sound.title, artist: tr.appName, artworkUrl: artwork });
      } catch {
        // Kilit ekranı kontrolleri bazı platformlarda yok (web)
      }
    },
    [current, ensureMode, player, timerEndsAt],
  );

  const pause = useCallback(() => player.pause(), [player]);
  const resume = useCallback(() => {
    if (current) void start(current);
  }, [current, start]);

  const applyTimer = useCallback(
    (minutes: number | null) => {
      setTimerMinutes(minutes);
      setTimerEndsAt(minutes === null ? null : Date.now() + minutes * 60_000);
      setVolume(player, 1);
    },
    [player],
  );

  // Ebeveyn zamanlayıcıyı bilerek kapattıysa sakinleştirme seslerinde yeniden açılmaz
  const timerTurnedOff = useRef(false);
  const setTimer = useCallback(
    (minutes: number | null) => {
      timerTurnedOff.current = minutes === null;
      applyTimer(minutes);
    },
    [applyTimer],
  );

  const toggle = useCallback(
    (sound: Sound) => {
      if (current?.id === sound.id && status.playing) {
        player.pause();
        return;
      }
      // Gürültü ve ev sesleri sakinleştirmek içindir: uyku boyunca değil, varsayılan 30 dk sonra kısılarak kapanır
      if (isCalmingSound(sound) && timerEndsAt === null && !timerTurnedOff.current) applyTimer(CALMING_TIMER_MIN);
      void start(sound);
    },
    [applyTimer, current, player, start, status.playing, timerEndsAt],
  );

  // Zamanlayıcı: her saniye sesi ayarla, süre dolunca durdur
  useEffect(() => {
    if (timerEndsAt === null || !status.playing) return;
    const id = setInterval(() => {
      const now = Date.now();
      if (timerFinished(now, timerEndsAt)) {
        player.pause();
        setVolume(player, 1);
        setTimerMinutes(null);
        setTimerEndsAt(null);
        return;
      }
      setVolume(player, timerVolume(now, timerEndsAt));
    }, 1000);
    return () => clearInterval(id);
  }, [player, status.playing, timerEndsAt]);

  const value = useMemo(
    () => ({ current, playing: status.playing, toggle, pause, resume, timerMinutes, timerEndsAt, setTimer }),
    [current, status.playing, toggle, pause, resume, timerMinutes, timerEndsAt, setTimer],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer, PlayerProvider içinde kullanılmalı');
  return ctx;
}

