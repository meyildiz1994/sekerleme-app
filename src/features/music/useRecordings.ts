import { useSyncExternalStore } from 'react';

import type { Sound } from '@/content/sounds';
import type { Settings, VoiceRecording } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { tr } from '@/i18n/tr';
import { deleteRecordingFile, keepRecording, recordingFile } from '@/services/recordings';

/** Kayıt listesi değişince Müzik ve kayıt ekranı birlikte tazelenir */
const listeners = new Set<() => void>();
let version = 0;
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const notify = () => {
  version += 1;
  listeners.forEach((fn) => fn());
};

/** En fazla kaç kayıt tutulur */
export const MAX_RECORDINGS = 10;
/** Tek kaydın en uzun süresi (sn) */
export const MAX_RECORDING_SEC = 5 * 60;

export const RECORDING_PREFIX = 'kayit-';

export function recordingSound(r: VoiceRecording): Sound {
  return {
    id: `${RECORDING_PREFIX}${r.id}`,
    file: `${r.id}.m4a`,
    title: r.title,
    description: tr.music.mine.length(Math.round(r.durationSec)),
    category: 'mine',
    icon: { ios: 'mic', android: 'mic', web: 'mic' },
    source: { uri: recordingFile(r.id).uri },
    credit: '',
  };
}

/** Listeyi sürüm numarasıyla okur: sürüm değişince yeniden okunur */
function readRecordings(settings: Settings, v: number): VoiceRecording[] {
  void v;
  return settings.getRecordings();
}

export function useRecordings() {
  const { settings } = useData();
  const v = useSyncExternalStore(subscribe, () => version);
  const recordings = readRecordings(settings, v);

  const add = (tempUri: string, title: string, durationSec: number) => {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    keepRecording(tempUri, id);
    settings.setRecordings([...settings.getRecordings(), { id, title, createdAt: Date.now(), durationSec }]);
    notify();
  };

  const remove = (id: string) => {
    deleteRecordingFile(id);
    settings.setRecordings(settings.getRecordings().filter((r) => r.id !== id));
    notify();
  };

  return { recordings, sounds: recordings.map(recordingSound), add, remove, canAdd: recordings.length < MAX_RECORDINGS };
}
