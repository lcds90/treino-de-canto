// src/services/interfaces/ISettingsService.ts
export interface ISettingsService {
  getSettings(): Promise<Record<string, unknown> | null>;
  saveSettings(settings: Record<string, unknown>): Promise<void>;
}
