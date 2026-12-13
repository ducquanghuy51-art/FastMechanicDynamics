import { useEffect, useState } from 'react';

export type UiTheme = 'light' | 'dark';

export function useTheme() {
  const [theme, setTheme] = useState<UiTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('jsatlas-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('jsatlas-theme', theme);
    } catch {
      // Ignore storage quota / sandbox restrictions
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return { theme, setTheme, toggleTheme };
}
