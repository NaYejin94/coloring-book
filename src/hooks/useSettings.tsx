import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

interface SettingsContextValue {
  settings: AppSettings;
  loading: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setVibrationEnabled: (enabled: boolean) => void;
  resetAllProgress: () => Promise<void>;
}

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  vibrationEnabled: true,
};

const STORAGE_KEY = 'app_settings';

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  setSoundEnabled: () => {},
  setVibrationEnabled: () => {},
  resetAllProgress: async () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
        } catch {}
      }
      setLoading(false);
    });
  }, []);

  const persist = useCallback((next: AppSettings) => {
    setSettings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    persist({ ...settings, soundEnabled: enabled });
  }, [settings, persist]);

  const setVibrationEnabled = useCallback((enabled: boolean) => {
    persist({ ...settings, vibrationEnabled: enabled });
  }, [settings, persist]);

  const resetAllProgress = useCallback(async () => {
    const allKeys = await AsyncStorage.getAllKeys();
    const progressKeys = allKeys.filter(k => k.startsWith('pixelgrid_'));
    if (progressKeys.length > 0) {
      await AsyncStorage.multiRemove(progressKeys);
    }
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, setSoundEnabled, setVibrationEnabled, resetAllProgress }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
