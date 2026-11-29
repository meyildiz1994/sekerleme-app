export type PurchaseEvents = {
  /** Satın alma tamamlandı ve onaylandı */
  onOwned: () => void;
  /** Ödeme onay bekliyor (ör. aile onayı) */
  onPending: () => void;
  onError: (cancelled: boolean) => void;
};

export type PurchaseService = {
  connect(): Promise<boolean>;
  /** Mağazadaki yerel fiyat ("₺149,99"); ürün bulunamazsa null */
  getPrice(productId: string): Promise<string | null>;
  /** Mağazaya göre ürün bu hesapta var mı; sorulamazsa null */
  isOwned(productId: string): Promise<boolean | null>;
  /** Satın alma penceresini açar; sonuç olaylarla gelir */
  buy(productId: string): Promise<void>;
  /** Mağazadan geri yükler, sonra sahipliği döner; sorulamazsa null */
  restore(productId: string): Promise<boolean | null>;
  listen(productId: string, events: PurchaseEvents): () => void;
  disconnect(): void;
};
