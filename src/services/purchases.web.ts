import type { PurchaseService } from './purchases.types';

/** Web önizlemesi: mağaza yok, örnek fiyat gösterilir */
export const purchaseService: PurchaseService = {
  connect: async () => true,
  getPrice: async () => '₺—',
  isOwned: async () => false,
  buy: async () => undefined,
  restore: async () => false,
  listen: () => () => undefined,
  disconnect: () => undefined,
};
