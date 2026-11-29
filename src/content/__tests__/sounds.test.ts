import fs from 'fs';
import path from 'path';

import { SOUNDS } from '../sounds';

const dir = path.join(__dirname, '../../../assets/sounds');
const licenses = JSON.parse(fs.readFileSync(path.join(dir, 'LICENSES.json'), 'utf8')) as {
  files: Record<string, { license: string; source: string; createdAt: string }>;
};
const audioFiles = fs.readdirSync(dir).filter((f) => /\.(m4a|mp3|wav|aac|ogg)$/.test(f));

describe('ses lisansları', () => {
  it.each(audioFiles)('%s için lisans kaydı var', (file) => {
    const entry = licenses.files[file];
    expect(entry).toBeDefined();
    expect(entry.license).toBeTruthy();
    expect(entry.source).toBeTruthy();
  });

  it('listedeki her ses dosyası mevcut ve kimlikler benzersiz', () => {
    for (const sound of SOUNDS) expect(audioFiles).toContain(sound.file);
    expect(new Set(SOUNDS.map((s) => s.id)).size).toBe(SOUNDS.length);
  });

  it('lisans dosyasında olmayan bir dosyaya atıf yok', () => {
    for (const file of Object.keys(licenses.files)) expect(audioFiles).toContain(file);
  });
});
