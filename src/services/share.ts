import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export type ShareResult = 'shared' | 'unavailable';

/** Metin dosyasını geçici klasöre yazar ve sistem paylaşım penceresini açar */
export async function shareTextFile(fileName: string, content: string, mimeType: string, uti: string): Promise<ShareResult> {
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  file.writeSync(content);
  await Sharing.shareAsync(file.uri, { mimeType, UTI: uti, dialogTitle: fileName });
  return 'shared';
}

/** Ekran görüntüsü alınmış bir görseli paylaşır */
export async function shareImage(uri: string, title: string): Promise<ShareResult> {
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
  return 'shared';
}
