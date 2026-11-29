import {
  endConnection,
  ErrorCode,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  restorePurchases,
} from 'expo-iap';

import type { PurchaseService } from './purchases.types';

async function owned(productId: string): Promise<boolean | null> {
  try {
    const purchases = await getAvailablePurchases();
    return purchases.some((p) => p.productId === productId && p.purchaseState === 'purchased');
  } catch {
    return null;
  }
}

/**
 * Tek seferlik "reklamları kaldır" ürünü. Ürün kullanıcının Apple ID'sine ya da Google
 * hesabına bağlıdır; uygulama hesap tutmaz. Yeni cihazda "Geri yükle" ile gelir.
 */
export const purchaseService: PurchaseService = {
  async connect() {
    try {
      return await initConnection();
    } catch {
      return false;
    }
  },

  async getPrice(productId) {
    try {
      const products = await fetchProducts({ skus: [productId], type: 'in-app' });
      const product = products?.find((p) => p.id === productId);
      return product?.displayPrice ?? null;
    } catch {
      return null;
    }
  },

  isOwned: owned,

  async buy(productId) {
    await requestPurchase({ request: { apple: { sku: productId }, google: { skus: [productId] } }, type: 'in-app' });
  },

  async restore(productId) {
    try {
      await restorePurchases();
    } catch {
      // Geri yükleme başarısızsa yine de eldeki satın alımlara bakılır
    }
    return owned(productId);
  },

  listen(productId, events) {
    const updated = purchaseUpdatedListener(async (purchase) => {
      if (purchase.productId !== productId) return;
      if (purchase.purchaseState === 'pending') {
        events.onPending();
        return;
      }
      if (purchase.purchaseState !== 'purchased') return;
      try {
        await finishTransaction({ purchase, isConsumable: false });
      } catch {
        // Onaylanamazsa bir sonraki açılışta tekrar gelir; ürün yine de kullanıcının
      }
      events.onOwned();
    });
    const failed = purchaseErrorListener((error) => events.onError(error.code === ErrorCode.UserCancelled));
    return () => {
      updated.remove();
      failed.remove();
    };
  },

  disconnect() {
    endConnection().catch(() => undefined);
  },
};
