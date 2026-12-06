import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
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

/** HTML'den PDF üretir, anlaşılır bir dosya adıyla paylaşım penceresini açar */
export async function sharePdf(fileName: string, html: string): Promise<ShareResult> {
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
  const target = new File(Paths.cache, fileName);
  if (target.exists) target.delete();
  new File(uri).move(target);
  await Sharing.shareAsync(target.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: fileName });
  return 'shared';
}

/**
 * Uygulamayla gelen bir görseli anlaşılır bir dosya adıyla paylaşır.
 * Sistem paylaşım penceresinde "Görüntüyü Kaydet" de vardır; ek izin gerekmez.
 */
export async function shareBundledImage(module: number, fileName: string, title: string): Promise<ShareResult> {
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  const [asset] = await Asset.loadAsync(module);
  if (!asset?.localUri) return 'unavailable';
  const target = new File(Paths.cache, fileName);
  if (target.exists) target.delete();
  await new File(asset.localUri).copy(target);
  await Sharing.shareAsync(target.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: title });
  return 'shared';
}
