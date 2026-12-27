export const THEME_STORAGE_KEY = 'planka-theme';

export const Themes = {
  LIGHT: 'light',
  DARK: 'dark',
};

const normalizeTheme = (theme) => (theme === Themes.DARK ? Themes.DARK : Themes.LIGHT);

export const getStoredTheme = () => {
  try {
    return normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch (error) {
    return Themes.LIGHT;
  }
};

export const setStoredTheme = (theme) => {
  const normalizedTheme = normalizeTheme(theme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);
  } catch (error) {
    return normalizedTheme;
  }

  return normalizedTheme;
};

export const applyTheme = (theme) => {
  const normalizedTheme = normalizeTheme(theme);

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.theme = normalizedTheme;
  }

  return normalizedTheme;
};

export const getNextTheme = (theme) => (theme === Themes.DARK ? Themes.LIGHT : Themes.DARK);
