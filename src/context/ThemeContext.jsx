import { useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext } from './useTheme';

export function ThemeProvider({ children }) {
  const [theme, updateTheme] = useState(() => {
    const saved = localStorage.getItem('kp_admin_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const isDark = theme === 'dark';

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('kp_admin_theme', theme);
  }, [isDark, theme]);

  function setTheme(next) {
    if (theme === next) return;
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateTheme(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => updateTheme(next)));
  }

  return (
    <ThemeContext.Provider value={{
      theme, isDark, setTheme,
      toggleTheme: () => setTheme(isDark ? 'light' : 'dark'),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}
