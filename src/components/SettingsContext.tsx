import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadSettings, saveSettings, type Settings } from '../data/storage';

interface SettingsValue {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.colourBlind = String(settings.colourBlind);
    root.dataset.reduceMotion = String(settings.reduceMotion);
    saveSettings(settings);
  }, [settings]);

  const update = (change: Partial<Settings>) => setSettings((old) => ({ ...old, ...change }));

  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside SettingsProvider');
  return value;
}
