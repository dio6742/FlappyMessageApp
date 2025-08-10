import * as RNIap from 'react-native-iap';

export const PRODUCT_IDS = {
  removeAds: 'com.yourco.flappy.remove_ads',
  themePack1: 'com.yourco.flappy.theme_pack1',
} as const;

export type Entitlements = {
  removeAds: boolean;
  themePack1: boolean;
};

export async function initIap(): Promise<void> {
  await RNIap.initConnection();
  if (RNIap.flushFailedPurchasesCachedAsPendingAndroid) {
    await RNIap.flushFailedPurchasesCachedAsPendingAndroid();
  }
}

export async function endIap(): Promise<void> {
  await RNIap.endConnection();
}

export async function fetchProducts() {
  const skus = Object.values(PRODUCT_IDS);
  return RNIap.getProducts({ skus } as any);
}

export async function buy(productId: string) {
  await RNIap.requestPurchase({ sku: productId } as any);
}

export async function restore(): Promise<string[]> {
  const purchases = await RNIap.getAvailablePurchases();
  return purchases.map(p => (p.productId || (p as any).productIds?.[0]) as string).filter(Boolean);
} 