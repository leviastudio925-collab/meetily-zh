'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';

type Mode = 'system' | 'light' | 'dark';
type Preferences = { mode: Mode; tint: string | null };
const defaults: Preferences = { mode: 'system', tint: null };
const storageKey = 'meetily.appearance.v1';

function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return {
      mode: saved?.mode === 'light' || saved?.mode === 'dark' ? saved.mode : 'system',
      tint: typeof saved?.tint === 'string' && /^#[\da-f]{6}$/i.test(saved.tint) ? saved.tint : null,
    };
  } catch {
    return defaults;
  }
}

type Appearance = Preferences & {
  resolved: 'light' | 'dark';
  change: (patch: Partial<Preferences>) => void;
  error: string;
};
const Context = createContext<Appearance | null>(null);

export function useAppearance() {
  const appearance = useContext(Context);
  if (!appearance) throw new Error('AppearanceProvider is required');
  return appearance;
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(defaults);
  const [ready, setReady] = useState(false);
  const [systemDark, setSystemDark] = useState(false);
  const [error, setError] = useState('');
  const resolved = prefs.mode === 'system' ? (systemDark ? 'dark' : 'light') : prefs.mode;

  useEffect(() => {
    setPrefs(loadPreferences());
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(media.matches);
    sync();
    setReady(true);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
    if (prefs.tint) root.style.setProperty('--appearance-tint', prefs.tint);
    else root.style.removeProperty('--appearance-tint');
  }, [ready, resolved, prefs.tint]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(prefs));
      setError('');
    } catch {
      setError('当前外观已应用，但无法保存到本机。');
    }
  }, [ready, prefs]);

  useEffect(() => {
    if (ready && isTauri()) {
      getCurrentWindow().setTheme(prefs.mode === 'system' ? null : prefs.mode)
        .catch(() => console.warn('Unable to sync the native window theme'));
    }
  }, [ready, prefs.mode]);

  function change(patch: Partial<Preferences>) {
    setPrefs(previous => ({ ...previous, ...patch }));
  }

  return <Context.Provider value={{ ...prefs, resolved, change, error }}>{children}</Context.Provider>;
}
