import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  actualTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/** Set once someone picks a theme themselves, so a stored "system" can be told apart from the old automatic default. */
const CHOSEN_KEY = 'theme-chosen';

/**
 * The theme to start with. GenLink opens in light mode unless the visitor picked a theme themselves:
 * light or dark from the toggle, or "system" from their settings. Earlier versions saved "system" automatically
 * on the first visit, so a stored "system" without the chosen marker counts as light.
 */
export function readStoredTheme(): Theme {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  if (stored === 'system' && localStorage.getItem(CHOSEN_KEY) === '1') return 'system';
  return 'light';
}

/** Resolves a theme to the class applied on <html>. */
export function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(readStoredTheme);
  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>(() => resolveTheme(readStoredTheme()));

  useEffect(() => {
    const updateActualTheme = () => setActualTheme(resolveTheme(theme));

    updateActualTheme();

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        updateActualTheme();
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(actualTheme);
  }, [actualTheme]);

  // Saved only when someone picks a theme, never automatically.
  const handleSetTheme = (newTheme: Theme) => {
    localStorage.setItem('theme', newTheme);
    localStorage.setItem(CHOSEN_KEY, '1');
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: handleSetTheme, actualTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
