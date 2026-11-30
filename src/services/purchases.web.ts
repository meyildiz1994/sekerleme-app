import type { PurchaseService } from './purchases.types';

/** Web önizlemesi: mağaza yok, örnek fiyat gösterilir */
export const purchaseService: PurchaseService = {
  connect: async () => true,
  // Web önizlemesi: mağaza yok, null dönünce ekranlar varsayılan fiyatı (99,99 TL) gösterir
  getPrice: async () => null,
  isOwned: async () => false,
  buy: async () => undefined,
  restore: async () => false,
  listen: () => () => undefined,
  disconnect: () => undefined,
};
