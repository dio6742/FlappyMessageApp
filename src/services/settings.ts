import AsyncStorage from '@react-native-async-storage/async-storage';

export type Settings = {
  hapticsEnabled: boolean;
  theme: 'default' | 'theme_pack1';
};

const KEY = 'fm_settings_v1';

const DEFAULTS: Settings = {
  hapticsEnabled: true,
  theme: 'default',
};

export async function getSettings(): Promise<Settings> {
  const json = await AsyncStorage.getItem(KEY);
  if (!json) return DEFAULTS;
  try {
    const parsed = JSON.parse(json) as Partial<Settings>;
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

export async function setSettings(next: Settings): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
} 