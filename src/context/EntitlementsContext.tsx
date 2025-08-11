import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { applyProductToEntitlements, Entitlements, getEntitlements, setEntitlements } from '../services/entitlements';

export type EntitlementsContextValue = {
  entitlements: Entitlements;
  markOwned: (productId: string) => Promise<void>;
};

const EntitlementsContext = createContext<EntitlementsContextValue | undefined>(undefined);

export const EntitlementsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [entitlements, setState] = useState<Entitlements>({ removeAds: false, themePack1: false });

  useEffect(() => {
    (async () => setState(await getEntitlements()))();
  }, []);

  const markOwned = async (productId: string) => {
    const next = applyProductToEntitlements(entitlements, productId);
    setState(next);
    await setEntitlements(next);
  };

  const value = useMemo(() => ({ entitlements, markOwned }), [entitlements]);
  return <EntitlementsContext.Provider value={value}>{children}</EntitlementsContext.Provider>;
};

export function useEntitlements() {
  const ctx = useContext(EntitlementsContext);
  if (!ctx) throw new Error('useEntitlements must be used within EntitlementsProvider');
  return ctx;
} 