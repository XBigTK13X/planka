# Task 02: Add Dark Mode Toggle Button in Top Right Header

## Goal

Add a persistent dark mode toggle button in the top-right corner of the app header so users can switch between light and dark themes with a single click from anywhere in the app.

## Context

- Task 01 established `useTheme()` (`{ theme, isDark, setTheme, toggleTheme }`), `data-theme` synchronization, and `localStorage` persistence.
- The top navigation bar is rendered by `client/src/components/common/Header/Header.jsx` with styles in `client/src/components/common/Header/Header.module.scss`.
- `<Menu.Menu position="right">` currently contains (in order): optional favorites star toggle, optional edit-mode lock toggle, notifications bell popup, and user avatar/name menu.
- Translations live in `client/src/locales/en-US/core.js` (and other locale folders fall back to `en-US` via `i18next`).

## Relevant Files

- `client/src/components/common/Header/Header.jsx`
- `client/src/components/common/Header/Header.module.scss`
- `client/src/locales/en-US/core.js`
- `client/src/components/common/Header/Header.test.jsx` (optional if jsdom/testing setup supports it; otherwise verify via unit tests and build)

## Constraints and Edge Cases

- The toggle button must always be visible in the top-right menu regardless of whether a project/board is open or what role the user has.
- Place the toggle button inside `<Menu.Menu position="right">` using the same `<Menu.Item className={classNames(styles.item, styles.itemHoverable)}>` visual style as the existing icon buttons (favorites, edit mode, notifications). Placing it immediately after the user avatar (far top-right) or alongside the icon controls before notifications is acceptable; putting it as the rightmost item or immediately next to notifications keeps it cleanly positioned in the top-right corner. Prefer placing it as the rightmost `<Menu.Item>` in `<Menu.Menu position="right">` so it sits literally in the top-right corner.
- Icon behavior:
  - In light mode (`!isDark`): show a moon icon (`name="moon"`) indicating clicking switches to dark mode.
  - In dark mode (`isDark`): show a sun icon (`name="sun"`) indicating clicking switches to light mode.
- Accessibility: include `title` and `aria-label` (using `useTranslation()` keys such as `common.switchToDarkMode` and `common.switchToLightMode`) and support keyboard activation (`as="button"` or standard Semantic UI interactive `Menu.Item` with `onClick` and `type="button"` if button). Ensure no button border/background regressions inside the Semantic UI `Menu`.
- Keep the existing `Header.module.scss` dark translucent header styling working cleanly in both light and dark modes.
- Keep `client/src/locales/en-US/core.js` keys sorted alphabetically within `translation.common`, matching the rest of the file.

## Implementation Steps

- [x] Add `switchToDarkMode: 'Switch to dark mode'` and `switchToLightMode: 'Switch to light mode'` in alphabetical order under `translation.common` in `client/src/locales/en-US/core.js`.
- [x] Update `client/src/components/common/Header/Header.jsx` to import `useTranslation` from `react-i18next` and `useTheme` from `../../../hooks`.
- [x] Add the theme toggle `<Menu.Item>` in `<Menu.Menu position="right">` calling `toggleTheme`, rendering `<Icon fitted name={isDark ? 'sun' : 'moon'} />`, and setting `title` and `aria-label` to the appropriate translated string.
- [x] Verify in `client/src/components/common/Header/Header.module.scss` that the new toggle item has clean alignment, pointer cursor, and hover styling matching the adjacent header items (and no focus outline glitches or unwanted button chrome).

## Verification

- [x] Run `npx --prefix client eslint src/components/common/Header/Header.jsx src/locales/en-US/core.js` and confirm zero lint errors.
- [x] Run `npm run client:test` and confirm all unit tests pass.
- [x] Run `npm run client:build` and confirm Vite builds cleanly.
- [x] Review `Header.jsx` diff to verify clicking the toggle invokes `toggleTheme` from `useTheme`, switches the icon between `moon` and `sun`, and updates `data-theme` and `localStorage`.

## Acceptance Criteria

- A dark mode toggle button appears in the top-right corner of the app header on all authenticated views.
- Clicking it toggles persistently between light and dark themes and updates the icon, `title`, and `aria-label`.
- Lint, tests, and build pass with zero errors.
