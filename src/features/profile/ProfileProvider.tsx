import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { LEGAL_VERSIONS } from '@/content/legal';
import { getBaby, hasValidConsent, recordConsent, saveBaby, type Baby, type BabyInput } from '@/data';
import { useData } from '@/data/DatabaseProvider';

type ProfileContextValue = {
  baby: Baby | null;
  /** Güncel aydınlatma metni okundu ve açık rıza verildi mi */
  consentsAccepted: boolean;
  /** Açılış akışı bitti mi: onaylar + profil */
  isReady: boolean;
  acceptConsents: () => void;
  saveProfile: (input: BabyInput) => Baby;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: PropsWithChildren) {
  const { db } = useData();
  const [baby, setBaby] = useState(() => getBaby(db));
  const [consentsAccepted, setConsentsAccepted] = useState(
    () =>
      hasValidConsent(db, 'privacyNotice', LEGAL_VERSIONS.privacyNotice) &&
      hasValidConsent(db, 'healthData', LEGAL_VERSIONS.healthData),
  );

  const acceptConsents = useCallback(() => {
    const at = new Date();
    recordConsent(db, { kind: 'privacyNotice', version: LEGAL_VERSIONS.privacyNotice, granted: true, at });
    recordConsent(db, { kind: 'healthData', version: LEGAL_VERSIONS.healthData, granted: true, at });
    setConsentsAccepted(true);
  }, [db]);

  const saveProfile = useCallback(
    (input: BabyInput) => {
      const saved = saveBaby(db, input);
      setBaby(saved);
      return saved;
    },
    [db],
  );

  const value = useMemo(
    () => ({ baby, consentsAccepted, isReady: consentsAccepted && !!baby, acceptConsents, saveProfile }),
    [baby, consentsAccepted, acceptConsents, saveProfile],
  );
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const value = useContext(ProfileContext);
  if (!value) throw new Error('useProfile, ProfileProvider içinde kullanılmalı.');
  return value;
}
