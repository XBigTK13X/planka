import fs from 'fs';
import path from 'path';
import {
  THEME_STORAGE_KEY,
  Themes,
  applyTheme,
  getNextTheme,
  getStoredTheme,
  setStoredTheme,
} from './theme';

const createStorageMock = () => {
  const store = new Map();

  return {
    getItem: jest.fn((key) => (store.has(key) ? store.get(key) : null)),
    setItem: jest.fn((key, value) => {
      store.set(key, String(value));
    }),
    clear: jest.fn(() => {
      store.clear();
    }),
  };
};

describe('theme utilities', () => {
  const originalLocalStorage = global.localStorage;
  const originalDocument = global.document;

  beforeEach(() => {
    Object.defineProperty(global, 'localStorage', {
      configurable: true,
      writable: true,
      value: createStorageMock(),
    });

    Object.defineProperty(global, 'document', {
      configurable: true,
      writable: true,
      value: {
        documentElement: {
          dataset: {},
        },
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(global, 'localStorage', {
      configurable: true,
      writable: true,
      value: originalLocalStorage,
    });

    Object.defineProperty(global, 'document', {
      configurable: true,
      writable: true,
      value: originalDocument,
    });
  });

  test('defaults to light when storage is empty', () => {
    expect(getStoredTheme()).toBe(Themes.LIGHT);
  });

  test('falls back to light for invalid stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'invalid-theme');
    expect(getStoredTheme()).toBe(Themes.LIGHT);
  });

  test('reads and writes dark theme in storage', () => {
    setStoredTheme(Themes.DARK);
    expect(localStorage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, Themes.DARK);
    expect(getStoredTheme()).toBe(Themes.DARK);
  });

  test('normalizes invalid theme to light when writing', () => {
    setStoredTheme('unknown');
    expect(localStorage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, Themes.LIGHT);
    expect(getStoredTheme()).toBe(Themes.LIGHT);
  });

  test('toggles between light and dark with getNextTheme', () => {
    expect(getNextTheme(Themes.LIGHT)).toBe(Themes.DARK);
    expect(getNextTheme(Themes.DARK)).toBe(Themes.LIGHT);
  });

  test('applies theme to documentElement dataset', () => {
    applyTheme(Themes.DARK);
    expect(document.documentElement.dataset.theme).toBe(Themes.DARK);

    applyTheme(Themes.LIGHT);
    expect(document.documentElement.dataset.theme).toBe(Themes.LIGHT);

    applyTheme('unsupported');
    expect(document.documentElement.dataset.theme).toBe(Themes.LIGHT);
  });

  test('handles localStorage errors safely', () => {
    Object.defineProperty(global, 'localStorage', {
      configurable: true,
      writable: true,
      value: {
        getItem: jest.fn(() => {
          throw new Error('Storage disabled');
        }),
        setItem: jest.fn(() => {
          throw new Error('Storage disabled');
        }),
      },
    });

    expect(getStoredTheme()).toBe(Themes.LIGHT);
    expect(() => setStoredTheme(Themes.DARK)).not.toThrow();
  });

  test('toggles light -> dark -> light and persists under planka-theme', () => {
    let currentTheme = getStoredTheme();
    expect(currentTheme).toBe(Themes.LIGHT);

    currentTheme = getNextTheme(currentTheme);
    setStoredTheme(currentTheme);
    applyTheme(currentTheme);
    expect(currentTheme).toBe(Themes.DARK);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(Themes.DARK);
    expect(document.documentElement.dataset.theme).toBe(Themes.DARK);

    currentTheme = getNextTheme(currentTheme);
    setStoredTheme(currentTheme);
    applyTheme(currentTheme);
    expect(currentTheme).toBe(Themes.LIGHT);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(Themes.LIGHT);
    expect(document.documentElement.dataset.theme).toBe(Themes.LIGHT);
  });

  test('restores persisted dark theme on reload and sets dataset.theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, Themes.DARK);

    const restoredTheme = getStoredTheme();
    applyTheme(restoredTheme);

    expect(restoredTheme).toBe(Themes.DARK);
    expect(document.documentElement.dataset.theme).toBe(Themes.DARK);
  });

  test('defines matching CSS custom property token sets for light and dark themes', () => {
    const themeFilePath = path.resolve(process.cwd(), 'src', 'theme.scss');
    const themeContent = fs.readFileSync(themeFilePath, 'utf8');

    const lightBlockMatch = themeContent.match(/:root\s*,\s*\[data-theme='light'\]\s*\{([^}]*)\}/s);
    const darkBlockMatch = themeContent.match(/\[data-theme='dark'\]\s*\{([^}]*)\}/s);

    expect(lightBlockMatch).not.toBeNull();
    expect(darkBlockMatch).not.toBeNull();

    const extractTokens = (blockText) =>
      Array.from(blockText.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g), (match) => match[1]).sort();

    const lightTokens = extractTokens(lightBlockMatch[1]);
    const darkTokens = extractTokens(darkBlockMatch[1]);

    expect(lightTokens.length).toBeGreaterThan(0);
    expect(darkTokens).toEqual(lightTokens);
  });
});
