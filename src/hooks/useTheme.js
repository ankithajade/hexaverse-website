import { useCallback, useEffect, useState } from 'react';

const KEY = 'sbg:theme';
const current = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function useTheme() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    // Enable colour transitions only after first paint (prevents a flash on load).
    const id = requestAnimationFrame(() => document.documentElement.classList.add('theme-ready'));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggle = useCallback(() => {
    const next = current() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0f0d15' : '#f6f4ef');
    try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
    setTheme(next);
  }, []);

  return [theme, toggle];
}
