import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

export type Theme = 'dark' | 'light' | 'system';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
};

const initialState: ThemeProviderState = {
  theme: 'system',
  setTheme: () => null,
  isDark: false,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

function hexToHslString(hex: string): string | null {
  const clean = hex.trim();
  if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean)) return null;

  let r = 0, g = 0, b = 0;
  if (clean.length === 4) {
    r = parseInt(clean[1] + clean[1], 16);
    g = parseInt(clean[2] + clean[2], 16);
    b = parseInt(clean[3] + clean[3], 16);
  } else {
    r = parseInt(clean.substring(1, 3), 16);
    g = parseInt(clean.substring(3, 5), 16);
    b = parseInt(clean.substring(5, 7), 16);
  }
  r /= 255; g /= 255; b /= 255;
  const cmin = Math.min(r, g, b);
  const cmax = Math.max(r, g, b);
  const delta = cmax - cmin;
  let h = 0, s = 0, l = 0;

  if (delta !== 0) {
    if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  l = (cmax + cmin) / 2;
  s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return `${h} ${+(s * 100).toFixed(1)}% ${+(l * 100).toFixed(1)}%`;
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'theme',
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      return (localStorage.getItem(storageKey) as Theme) || defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = (localStorage.getItem(storageKey) as Theme) || defaultTheme;
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyDynamicColor = (primaryColor?: string, resolvedDark?: boolean) => {
      if (resolvedDark || !primaryColor) {
        root.style.removeProperty('--primary');
        root.style.removeProperty('--ring');
        return;
      }
      const hsl = hexToHslString(primaryColor);
      if (hsl) {
        root.style.setProperty('--primary', hsl);
        root.style.setProperty('--ring', hsl);
      }
    };

    const applyTheme = () => {
      const resolvedDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      setIsDark(resolvedDark);

      if (resolvedDark) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }

      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.setAttribute('content', theme === 'system' ? 'light dark' : theme);
      }

      try {
        const cached = localStorage.getItem('sidiq_branding_cache');
        if (cached) {
          const parsed = JSON.parse(cached);
          applyDynamicColor(parsed.primaryColor, resolvedDark);
        } else {
          applyDynamicColor(undefined, resolvedDark);
        }
      } catch {
        applyDynamicColor(undefined, resolvedDark);
      }
    };

    applyTheme();

    let cancelled = false;
    api
      .get<{ pesantrenName?: string; loginBackgroundUrl?: string; primaryColor?: string }>(
        '/integrations/sidiq/branding',
      )
      .then(({ data }) => {
        if (cancelled || !data) return;
        const resolvedDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
        try {
          localStorage.setItem(
            'sidiq_branding_cache',
            JSON.stringify({
              pesantrenName: data.pesantrenName?.trim() || 'Pondok Pesantren',
              bgUrl: data.loginBackgroundUrl?.trim() || '',
              primaryColor: data.primaryColor?.trim() || '',
            }),
          );
        } catch {
          /* ignore */
        }
        applyDynamicColor(data.primaryColor, resolvedDark);
      })
      .catch(() => {
        /* ignore */
      });

    const listener = () => {
      if (theme === 'system') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => {
      cancelled = true;
      mediaQuery.removeEventListener('change', listener);
    };
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    try {
      localStorage.setItem(storageKey, newTheme);
    } catch {
      /* ignore */
    }
    setThemeState(newTheme);
  };

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeProviderContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
