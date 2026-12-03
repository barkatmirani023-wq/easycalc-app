import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_CURRENCY_CODE, isCurrencyCode } from './currency';

export interface HistoryItem {
  id: string;
  slug: string;
  name: string;
  result: string;
  at: number;
}

interface AppData {
  dark: boolean;
  toggleDark: () => void;
  // Theme accent, picked from the reference-style Themes row (Ref 4 Age+).
  accentName: string;
  setAccent: (name: string) => void;
  // Currency, picked from the Saved screen. USD is the default, money
  // results show in this currency and money amounts are typed in it.
  currencyCode: string;
  setCurrency: (code: string) => void;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  recents: string[];
  addRecent: (slug: string) => void;
  // How many times each calculator was opened, most used first.
  mostUsed: string[];
  usageCount: (slug: string) => number;
  history: HistoryItem[];
  addHistory: (item: Omit<HistoryItem, 'id' | 'at'>) => void;
  clearHistory: () => void;
  loaded: boolean;
}

const Ctx = createContext<AppData | null>(null);
const KEYS = { theme: 'easycalc:theme', accent: 'easycalc:accent', fav: 'easycalc:favorites', rec: 'easycalc:recents', hist: 'easycalc:history', use: 'easycalc:usage', currency: 'easycalc:currency' };

// Theme accents, from the reference designs: the Age+ screen (Ref 4) offers
// several theme colours plus Light and Dark mode, so the app does too.
export interface AccentChoice {
  name: string;
  accent: string;
  soft: string;
  light: string;
}
export const ACCENTS: AccentChoice[] = [
  { name: 'Blue', accent: '#2563eb', soft: '#E3EBFF', light: '#6EA8FE' },
  { name: 'Violet', accent: '#7c3aed', soft: '#EDE9FE', light: '#A78BFA' },
  { name: 'Green', accent: '#059669', soft: '#D1FAE5', light: '#34D399' },
  { name: 'Pink', accent: '#db2777', soft: '#FCE7F3', light: '#F472B6' },
  { name: 'Orange', accent: '#ea580c', soft: '#FFEDD5', light: '#FB923C' },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [accentName, setAccentName] = useState('Blue');
  const [currencyCode, setCurrencyCode] = useState(DEFAULT_CURRENCY_CODE);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [t, a, f, r, h, u, cur] = await Promise.all([
          AsyncStorage.getItem(KEYS.theme),
          AsyncStorage.getItem(KEYS.accent),
          AsyncStorage.getItem(KEYS.fav),
          AsyncStorage.getItem(KEYS.rec),
          AsyncStorage.getItem(KEYS.hist),
          AsyncStorage.getItem(KEYS.use),
          AsyncStorage.getItem(KEYS.currency),
        ]);
        if (t === 'dark') setDark(true);
        if (cur && isCurrencyCode(cur)) setCurrencyCode(cur);
        if (a && ACCENTS.some((x) => x.name === a)) setAccentName(a);
        if (f) setFavorites(JSON.parse(f));
        if (r) setRecents(JSON.parse(r));
        if (h) setHistory(JSON.parse(h));
        if (u) setUsage(JSON.parse(u));
      } catch {
        // Storage is a bonus, the app works without it
      }
      setLoaded(true);
    })();
  }, []);

  const toggleDark = useCallback(() => {
    setDark((d) => {
      AsyncStorage.setItem(KEYS.theme, d ? 'light' : 'dark').catch(() => {});
      return !d;
    });
  }, []);

  const setAccent = useCallback((name: string) => {
    if (!ACCENTS.some((x) => x.name === name)) return;
    setAccentName(name);
    AsyncStorage.setItem(KEYS.accent, name).catch(() => {});
  }, []);

  const setCurrency = useCallback((code: string) => {
    if (!isCurrencyCode(code)) return;
    setCurrencyCode(code);
    AsyncStorage.setItem(KEYS.currency, code).catch(() => {});
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((list) => {
      const next = list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list];
      AsyncStorage.setItem(KEYS.fav, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addRecent = useCallback((slug: string) => {
    setRecents((list) => {
      const next = [slug, ...list.filter((s) => s !== slug)].slice(0, 10);
      AsyncStorage.setItem(KEYS.rec, JSON.stringify(next)).catch(() => {});
      return next;
    });
    // Count the visit too, so the home screen can show most used calculators.
    setUsage((counts) => {
      const next = { ...counts, [slug]: (counts[slug] || 0) + 1 };
      AsyncStorage.setItem(KEYS.use, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const mostUsed = useMemo(
    () =>
      Object.entries(usage)
        .sort((a, b) => b[1] - a[1])
        .map(([slug]) => slug)
        .slice(0, 8),
    [usage],
  );

  const addHistory = useCallback((item: Omit<HistoryItem, 'id' | 'at'>) => {
    setHistory((list) => {
      const next = [{ ...item, id: String(Date.now()), at: Date.now() }, ...list].slice(0, 50);
      AsyncStorage.setItem(KEYS.hist, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    AsyncStorage.setItem(KEYS.hist, JSON.stringify([])).catch(() => {});
  }, []);

  const value = useMemo<AppData>(
    () => ({
      dark,
      toggleDark,
      accentName,
      setAccent,
      currencyCode,
      setCurrency,
      favorites,
      toggleFavorite,
      isFavorite: (slug: string) => favorites.includes(slug),
      recents,
      addRecent,
      mostUsed,
      usageCount: (slug: string) => usage[slug] || 0,
      history,
      addHistory,
      clearHistory,
      loaded,
    }),
    [dark, toggleDark, accentName, setAccent, currencyCode, setCurrency, favorites, toggleFavorite, recents, addRecent, mostUsed, usage, history, addHistory, clearHistory, loaded],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppData(): AppData {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppData must be used inside AppProvider');
  return ctx;
}

export interface Theme {
  bg: string;
  card: string;
  cardBorder: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  inputBg: string;
  chipBg: string;
  // Native sheet + floating tab bar colours. The app is not a web page:
  // surfaces are soft and borderless with shadows, not 1px bordered cards.
  sheet: string;
  fieldBg: string;
  tabBg: string;
}

export const lightTheme: Theme = {
  bg: '#F4F2EE',
  card: '#ffffff',
  cardBorder: 'transparent',
  text: '#171412',
  muted: '#7A7268',
  accent: '#2563eb',
  accentSoft: '#E3EBFF',
  inputBg: '#F4F2EE',
  chipBg: '#E9E4DC',
  sheet: '#ffffff',
  fieldBg: '#F4F2EE',
  tabBg: '#ffffff',
};

export const darkTheme: Theme = {
  bg: '#121214',
  card: '#1E1E24',
  cardBorder: 'transparent',
  text: '#F5F2EE',
  muted: '#9C978E',
  accent: '#6EA8FE',
  accentSoft: '#1E2F5E',
  inputBg: '#26262C',
  chipBg: '#2C2C34',
  sheet: '#1E1E24',
  fieldBg: '#26262C',
  tabBg: '#1E1E24',
};

export function useTheme(): Theme {
  const { dark, accentName } = useAppData();
  const base = dark ? darkTheme : lightTheme;
  const a = ACCENTS.find((x) => x.name === accentName) || ACCENTS[0];
  // The picked accent colours the whole app; dark mode uses its light shade.
  return { ...base, accent: dark ? a.light : a.accent, accentSoft: dark ? base.accentSoft : a.soft };
}
