import AsyncStorage from '@react-native-async-storage/async-storage';

export type Entitlements = {
  removeAds: boolean;
  themePack1: boolean;
};

const KEY = 'fm_entitlements_v1';

const DEFAULTS: Entitlements = {
  removeAds: false,
  themePack1: false,
};

export async function getEntitlements(): Promise<Entitlements> {
  const json = await AsyncStorage.getItem(KEY);
  if (!json) return DEFAULTS;
  try {
    const parsed = JSON.parse(json) as Partial<Entitlements>;
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

export async function setEntitlements(next: Entitlements): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export function applyProductToEntitlements(current: Entitlements, productId: string): Entitlements {
  if (productId.endsWith('.remove_ads')) return { ...current, removeAds: true };
  if (productId.endsWith('.theme_pack1')) return { ...current, themePack1: true };
  return current;
} 