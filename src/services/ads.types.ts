export type InterstitialController = {
  readonly loaded: boolean;
  load(): void;
  /** Reklam kapanınca biter */
  show(): Promise<void>;
  dispose(): void;
};

export type AdService = {
  /** Reklam izni (UMP), iOS'ta izleme izni ve SDK başlatma. Reklam istenebiliyorsa true. */
  prepare(): Promise<boolean>;
  createInterstitial(onLoadedChange: (loaded: boolean) => void): InterstitialController;
  /** AB/UK gibi bölgelerde reklam tercihlerinin değiştirilebilmesi gerekir */
  privacyOptionsRequired(): Promise<boolean>;
  showPrivacyOptions(): Promise<void>;
};
