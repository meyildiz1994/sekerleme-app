import { createContext, Fragment, useCallback, useContext, useState, type PropsWithChildren } from 'react';

import { resetTrainingCache } from '@/features/training/useTraining';

const ResetContext = createContext<() => void>(() => undefined);

/**
 * Altındaki tüm sağlayıcıları sıfırdan kurar. "Tüm verilerimi sil" sonrası bellekte
 * eski profil, gün, bildirim tercihi veya çalan ses kalmaz; uygulama açılış akışına döner.
 */
export function AppResetBoundary({ children }: PropsWithChildren) {
  const [generation, setGeneration] = useState(0);
  const reset = useCallback(() => {
    resetTrainingCache();
    setGeneration((g) => g + 1);
  }, []);
  return (
    <ResetContext.Provider value={reset}>
      <Fragment key={generation}>{children}</Fragment>
    </ResetContext.Provider>
  );
}

export function useAppReset(): () => void {
  return useContext(ResetContext);
}
