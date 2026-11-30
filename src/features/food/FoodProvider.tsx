import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { foodMonthFor, getAge, recordTasting, removeTasting, type FoodMonth, type Reaction, type Tastings } from '@/core';
import { toBirthInfo } from '@/data';
import { useData } from '@/data/DatabaseProvider';
import { useProfile } from '@/features/profile/ProfileProvider';

type FoodContextValue = {
  /** Bebeğin ek gıda ayı; 6 aydan küçükse null */
  month: FoodMonth | null;
  tastings: Tastings;
  setReaction: (foodId: string, reaction: Reaction | null) => void;
  /** Tarifteki besinlerden henüz denenmemişleri "denedi" olarak işaretler */
  markTried: (foodIds: string[]) => void;
  clearTasting: (foodId: string) => void;
  selected: string[];
  setSelected: (ids: string[]) => void;
  disclaimerSeen: boolean;
  acceptDisclaimer: () => void;
};

const FoodContext = createContext<FoodContextValue | null>(null);

/** Ek gıda durumu: tadım günlüğü, seçili malzemeler ve sağlık uyarısı onayı (cihazda, ayarlar deposunda). */
export function FoodProvider({ children }: PropsWithChildren) {
  const { settings } = useData();
  const { baby } = useProfile();
  const [tastings, setTastings] = useState<Tastings>(() => settings.getFoodTastings());
  const [selected, setSelectedState] = useState<string[]>(() => settings.getFoodSelected());
  const [disclaimerSeen, setDisclaimerSeen] = useState(() => settings.getFoodDisclaimerSeen());

  const month = useMemo(
    () => (baby ? foodMonthFor(getAge(toBirthInfo(baby), new Date()).planAgeMonths) : null),
    [baby],
  );

  const save = useCallback(
    (next: Tastings) => {
      settings.setFoodTastings(next);
      setTastings(next);
    },
    [settings],
  );

  const value = useMemo<FoodContextValue>(
    () => ({
      month,
      tastings,
      setReaction: (foodId, reaction) => save(recordTasting(tastings, foodId, reaction, Date.now())),
      markTried: (foodIds) => {
        let next = tastings;
        for (const id of foodIds) if (!next[id]) next = recordTasting(next, id, null, Date.now());
        if (next !== tastings) save(next);
      },
      clearTasting: (foodId) => save(removeTasting(tastings, foodId)),
      selected,
      setSelected: (ids) => {
        settings.setFoodSelected(ids);
        setSelectedState(ids);
      },
      disclaimerSeen,
      acceptDisclaimer: () => {
        settings.setFoodDisclaimerSeen();
        setDisclaimerSeen(true);
      },
    }),
    [month, tastings, selected, disclaimerSeen, save, settings],
  );

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>;
}

export function useFood(): FoodContextValue {
  const value = useContext(FoodContext);
  if (!value) throw new Error('useFood, FoodProvider içinde kullanılmalı.');
  return value;
}
