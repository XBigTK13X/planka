import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Themes, applyTheme, getNextTheme, getStoredTheme, setStoredTheme } from '../utils/theme';

const ThemeContext = createContext({
  theme: Themes.LIGHT,
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function AppThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    const normalizedTheme = nextTheme === Themes.DARK ? Themes.DARK : Themes.LIGHT;
    setStoredTheme(normalizedTheme);
    setThemeState(normalizedTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((currentTheme) => {
      const nextTheme = getNextTheme(currentTheme);
      setStoredTheme(nextTheme);
      return nextTheme;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === Themes.DARK,
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return React.createElement(ThemeContext.Provider, { value }, children);
}

AppThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ThemeContext;
