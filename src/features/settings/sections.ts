export type SettingsSectionId = 'bildirimler' | 'uyku' | 'gorunum' | 'veriler' | 'hakkinda';

export const SETTINGS_SECTION_IDS: readonly SettingsSectionId[] = ['bildirimler', 'uyku', 'gorunum', 'veriler', 'hakkinda'];

export const isSettingsSection = (id: string): id is SettingsSectionId =>
  (SETTINGS_SECTION_IDS as readonly string[]).includes(id);
