import type { Theme } from '@gym-log/shared';
import { useEffect } from 'react';

/** The script in index.html reads the same key to apply the theme before the first paint. */
export const themeStorageKey = 'gym-log-theme';

// The background of each theme from styles/_tokens.scss, for the browser bar on phones.
const barColors = { dark: '#262d31', light: '#edf1ef' };
const lightQuery = '(prefers-color-scheme: light)';

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const light = theme === 'light' || (theme === 'system' && matchMedia(lightQuery).matches);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', barColors[light ? 'light' : 'dark']);
}

/**
 * Applies the theme of the user and remembers it on the phone, so the next start shows it
 * at once, before the session is loaded.
 */
export function useTheme(theme: Theme | undefined) {
  useEffect(() => {
    if (!theme) return;
    applyTheme(theme);
    localStorage.setItem(themeStorageKey, theme);
    if (theme !== 'system') return;

    // The system theme can change while the app is open, for example at sunset.
    const media = matchMedia(lightQuery);
    const update = () => applyTheme(theme);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);
}
