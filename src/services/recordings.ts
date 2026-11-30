import { Directory, File, Paths } from 'expo-file-system';

/** Ebeveynin ses kayıtları uygulamanın belge klasöründe durur; hiçbir yere gönderilmez. */
function folder(): Directory {
  const dir = new Directory(Paths.document, 'kayitlar');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

export function recordingFile(id: string): File {
  return new File(folder(), `${id}.m4a`);
}

/** Kaydedicinin geçici dosyasını kalıcı yere taşır */
export function keepRecording(tempUri: string, id: string): string {
  const target = recordingFile(id);
  if (target.exists) target.delete();
  new File(tempUri).move(target);
  return target.uri;
}

export function deleteRecordingFile(id: string) {
  try {
    const file = recordingFile(id);
    if (file.exists) file.delete();
  } catch {
    // Dosya zaten yoksa listeden silinmesi yeterli
  }
}

export function deleteAllRecordingFiles() {
  try {
    const dir = new Directory(Paths.document, 'kayitlar');
    if (dir.exists) dir.delete();
  } catch {
    // Web önizlemesinde ya da klasör yoksa yapılacak bir şey yok
  }
}
