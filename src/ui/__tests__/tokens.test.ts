import { contrastRatio } from '../contrast';
import { DEFAULT_THEME_PREFERENCE, resolveThemeName } from '../theme';
import { colors } from '../tokens';

describe('tasarım tokenları', () => {
  it('iki temada da aynı renk anahtarları var', () => {
    expect(Object.keys(colors.light).sort()).toEqual(Object.keys(colors.dark).sort());
  });

  it.each(['dark', 'light'] as const)('%s temada metinler okunabilir (WCAG AA)', (name) => {
    const c = colors[name];
    // Normal metin için 4.5:1
    expect(contrastRatio(c.text, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.text, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textSecondary, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textSecondary, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.primary, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textSecondary, c.surfaceRaised)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.positive, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.caution, c.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('koyu temada saf beyaz metin yok', () => {
    expect(colors.dark.text.toUpperCase()).not.toBe('#FFFFFF');
  });
});

describe('tema seçimi', () => {
  it('varsayılan açık, sistem seçilince cihazı izler', () => {
    expect(DEFAULT_THEME_PREFERENCE).toBe('light');
    expect(resolveThemeName('dark', 'light')).toBe('dark');
    expect(resolveThemeName('light', 'dark')).toBe('light');
    expect(resolveThemeName('light', 'light', true)).toBe('dark');
    expect(resolveThemeName('system', 'light')).toBe('light');
    expect(resolveThemeName('system', 'dark')).toBe('dark');
    expect(resolveThemeName('system', null)).toBe('light');
  });
});
