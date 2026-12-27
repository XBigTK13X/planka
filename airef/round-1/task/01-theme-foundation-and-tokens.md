# Task 01: Theme Foundation, Persistence, and CSS Tokens

## Goal

Establish the client-side theming foundation for Planka so light mode remains the exact default appearance while dark mode can be toggled persistently via `localStorage` and driven by semantic CSS custom properties and Gravity UI's `ThemeProvider`.

## Context

- Repository root: `/home/kretst/develop/intranet/planka`
- Frontend lives in `client/` (React 18, Vite 7, Redux, Semantic UI React 2, Gravity UI UIKit 7, Sass modules).
- Currently, `client/src/components/common/Root.jsx` hardcodes `<ThemeProvider theme="light">` and there are zero CSS custom properties across component stylesheets.
- `client/index.html` renders `<body id="app">` and is transformed into `index.ejs` during Docker builds (`INDEX_FORMAT=ejs npm run build` via `client/vite.config.js`).
- `client/node_modules` may not be installed yet on disk; install dependencies in `client/` if missing before running lint, test, or build commands.
- Existing contexts live in `client/src/contexts/` and hooks in `client/src/hooks/`. Existing Jest unit test pattern is in `client/src/utils/local-id.test.js`.

## Relevant Files

- `client/index.html`
- `client/src/components/common/Root.jsx`
- `client/src/contexts/index.js`
- `client/src/hooks/index.js`
- `client/src/utils/theme.js` (new)
- `client/src/utils/theme.test.js` (new)
- `client/src/contexts/ThemeContext.js` (new)
- `client/src/hooks/use-theme.js` (new)
- `client/src/theme.scss` (new)

## Constraints and Design Decisions

- **Default theme must be `'light'`.** Do not auto-enable dark mode from `prefers-color-scheme`; if `localStorage` has no value or an unrecognized value, always fall back to `'light'`.
- Storage key: `'planka-theme'`, valid values: `'light'` and `'dark'`.
- Apply theme via `document.documentElement.dataset.theme = theme` (i.e., `data-theme="light"` or `data-theme="dark"` on `<html>`).
- Wrap `localStorage` access in `try/catch` so restricted browser storage environments never throw.
- Light-mode CSS custom property values under `:root` and `[data-theme='light']` must match Planka's exact current light colors so light mode stays visually identical.
- Dark-mode CSS custom property values under `[data-theme='dark']` should build coherently on Planka's existing dark backdrop (`#22252a`) with strong WCAG-friendly contrast across surfaces, borders, text, inputs, and interactive states.
- Define a clear, reusable semantic token vocabulary in `client/src/theme.scss` (used by tasks 03 through 08), covering at minimum:
  - Backgrounds and surfaces: `--color-bg-app`, `--color-bg-surface`, `--color-bg-surface-hover`, `--color-bg-surface-active`, `--color-bg-surface-subtle`, `--color-bg-surface-elevated`, `--color-bg-list`, `--color-bg-list-translucent`, `--color-bg-modal`, `--color-bg-popup`, `--color-bg-input`, `--color-bg-input-focus`, `--color-bg-input-disabled`, `--color-bg-button`, `--color-bg-button-hover`, `--color-bg-button-active`, `--color-bg-overlay-subtle`, `--color-bg-overlay-hover`, `--color-bg-overlay-active`, `--color-bg-draft`, `--color-bg-mention`
  - Text: `--color-text-primary`, `--color-text-heading`, `--color-text-secondary`, `--color-text-muted`, `--color-text-subtle`, `--color-text-disabled`, `--color-text-link`, `--color-text-link-hover`, `--color-text-on-accent`, `--color-text-mention`
  - Borders and dividers: `--color-border`, `--color-border-subtle`, `--color-border-strong`, `--color-border-input`, `--color-border-input-focus`, `--color-divider`
  - Shadows: `--color-shadow-card`, `--color-shadow-card-hover`, `--color-shadow-popup`, `--color-shadow-modal`, `--color-shadow-button`
  - Status and accents: `--color-accent`, `--color-accent-hover`, `--color-danger`, `--color-danger-bg`, `--color-danger-border`, `--color-danger-text`, `--color-warning`, `--color-warning-bg`, `--color-success`, `--color-success-bg`, `--color-info-bg`
  - Scrollbars: `--color-scrollbar-track`, `--color-scrollbar-thumb`, `--color-scrollbar-thumb-inactive`, `--color-scrollbar-thumb-hover`
- Follow existing Planka ESLint rules (`client/package.json` uses `airbnb` + `prettier`) so `npm run client:lint` passes cleanly on all created and edited JS/JSX files.

## Implementation Steps

- [x] Verify `client/node_modules` exists; if missing, run `npm --prefix client ci` (or `npm --prefix client install` if lockfile requires it).
- [x] Create `client/src/utils/theme.js` exporting `THEME_STORAGE_KEY`, `Themes` (`{ LIGHT: 'light', DARK: 'dark' }`), `getStoredTheme()`, `setStoredTheme(theme)`, `applyTheme(theme)`, and `getNextTheme(theme)`.
- [x] Create `client/src/contexts/ThemeContext.js` providing `{ theme, isDark, setTheme, toggleTheme }` with a `AppThemeProvider` component that initializes from `getStoredTheme()`, applies `data-theme` on mount and change, and persists updates via `setStoredTheme()`.
- [x] Export `ThemeContext` (and `AppThemeProvider` if exported there) from `client/src/contexts/index.js`.
- [x] Create `client/src/hooks/use-theme.js` returning the `ThemeContext` value and export it from `client/src/hooks/index.js`.
- [x] Update `client/index.html` to include a tiny synchronous inline `<script>` inside `<head>` that reads `localStorage.getItem('planka-theme')` inside `try/catch` and sets `document.documentElement.dataset.theme = stored === 'dark' ? 'dark' : 'light'` before first paint. Confirm this does not interfere with `createEjsTemplate()` in `client/vite.config.js` (which replaces `</head>`).
- [x] Create `client/src/theme.scss` defining all semantic CSS custom properties for `:root, [data-theme='light']` (exact current light colors) and `[data-theme='dark']` (cohesive dark palette, plus `color-scheme: dark;`).
- [x] Update `client/src/components/common/Root.jsx` to import `../../theme.scss` before `../../styles.module.scss`, wrap the app in `AppThemeProvider`, and pass the active `theme` into Gravity UI's `<ThemeProvider theme={theme}>`.
- [x] Create `client/src/utils/theme.test.js` with unit tests verifying default `'light'` when storage is empty, `'light'` fallback for invalid stored values, reading/writing `'dark'`, `getNextTheme` toggling, `applyTheme` setting `document.documentElement.dataset.theme`, and safe handling when `localStorage` throws.

## Verification

- [x] Run `npm run client:test` and confirm all Jest tests pass (including `theme.test.js` and `local-id.test.js`).
- [x] Run `npx --prefix client eslint src/utils/theme.js src/utils/theme.test.js src/contexts/ThemeContext.js src/contexts/index.js src/hooks/use-theme.js src/hooks/index.js src/components/common/Root.jsx` and confirm zero errors.
- [x] Run `npm run client:build` and confirm Vite builds cleanly with zero CSS/JS errors.
- [x] Run `INDEX_FORMAT=ejs npm --prefix client run build` and inspect `client/dist/index.ejs` to verify both the inline theme bootstrap script and `window.BASE_PATH` are present and valid.

## Acceptance Criteria

- App defaults to light mode with `data-theme="light"` when no preference is saved.
- Setting `localStorage.setItem('planka-theme', 'dark')` causes `data-theme="dark"` on load before React mounts and passes `theme="dark"` to Gravity UI's `ThemeProvider`.
- All semantic CSS custom properties exist for both light and dark themes in `client/src/theme.scss`.
- Unit tests, ESLint checks, and both standard and EJS production builds pass.
