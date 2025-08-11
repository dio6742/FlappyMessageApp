import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getSettings, setSettings, Settings } from '../services/settings';

export type SettingsContextValue = {
  settings: Settings;
  update: (patch: Partial<Settings>) => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [settings, setState] = useState<Settings>({ hapticsEnabled: true, theme: 'default' });

  useEffect(() => {
    (async () => setState(await getSettings()))();
  }, []);

  const update = async (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setState(next);
    await setSettings(next);
  };

  const value = useMemo(() => ({ settings, update }), [settings]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
} 