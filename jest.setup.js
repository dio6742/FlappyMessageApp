jest.mock('react-native-iap', () => {
  const products = [
    { productId: 'com.yourco.flappy.remove_ads', title: 'Remove Ads', type: 'non_consumable', localizedPrice: '$1.99' },
    { productId: 'com.yourco.flappy.theme_pack1', title: 'Theme Pack 1', type: 'non_consumable', localizedPrice: '$0.99' },
  ];
  return {
    initConnection: jest.fn().mockResolvedValue(true),
    endConnection: jest.fn().mockResolvedValue(undefined),
    getProducts: jest.fn().mockResolvedValue(products),
    requestPurchase: jest.fn().mockResolvedValue({}),
    getAvailablePurchases: jest.fn().mockResolvedValue([]),
    flushFailedPurchasesCachedAsPendingAndroid: jest.fn().mockResolvedValue(undefined),
    validateReceiptIos: jest.fn(),
    validateReceiptAndroid: jest.fn(),
    purchaseUpdatedListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
    purchaseErrorListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
    ProductPurchase: {},
    PurchaseError: {},
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
); 