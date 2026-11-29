export type ShareResult = 'shared' | 'unavailable';

/** Web önizlemesi: dosyayı indirir */
export async function shareTextFile(fileName: string, content: string, mimeType: string): Promise<ShareResult> {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
  return 'shared';
}

export async function shareImage(uri: string, title: string): Promise<ShareResult> {
  const a = document.createElement('a');
  a.href = uri;
  a.download = `${title}.png`;
  a.click();
  return 'shared';
}
