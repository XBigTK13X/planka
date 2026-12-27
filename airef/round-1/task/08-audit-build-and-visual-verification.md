# Task 08: Full Dark Mode Audit, Consistency Verification, and End-to-End Build Check

## Goal

Perform a comprehensive audit of the entire client codebase to catch any missed hardcoded colors, undefined CSS variables, contrast issues, lint regressions, or build problems across both standard and EJS builds, and verify theme toggling and persistence end to end.

## Context

- Tasks 01 through 07 implemented:
  - Theme storage, context, hook, `index.html` pre-paint bootstrap, Gravity UI `ThemeProvider`, and CSS custom properties (`client/src/theme.scss`)
  - Top-right dark mode toggle in `Header.jsx`
  - Scoped Semantic UI dark overrides (`client/src/semantic-dark.scss`) and custom popup styles
  - Global and third-party widget dark styles (`styles.module.scss`, `MarkdownEditor.module.scss`)
  - Tokenization of all 144 component `.module.scss` files across all component directories
- This final task validates completeness, catches edge cases, fixes any defects found, and confirms all build, lint, and test checks pass.

## Relevant Files

- `client/src/theme.scss`
- `client/src/semantic-dark.scss`
- `client/src/styles.module.scss`
- `client/src/components/common/Root.jsx`
- `client/src/components/common/Header/Header.jsx`
- `client/index.html`
- All `client/src/**/*.scss` and `client/src/**/*.css` files (excluding vendored `client/src/lib/custom-ui/styles.css`)

## Constraints and Edge Cases

- Do not leave any undefined `var(--...)` references in any stylesheet.
- Do not leave any unscoped dark-mode rules leaking into light mode.
- Confirm `client/src/lib/custom-ui/styles.css` remains completely unmodified.
- Verify no inline `style={{ ... }}` props in `client/src/components/**/*.jsx` or `client/src/lib/**/*.jsx` hardcode light background/text colors that break dark mode.
- Verify `INDEX_FORMAT=ejs npm --prefix client run build` produces a valid `client/dist/index.ejs` that retains both the inline theme bootstrap script and `window.BASE_PATH`.
- Keep all test commands under 5 minutes.

## Implementation Steps

- [x] Run a script/command to extract every `var(--...)` referenced across `client/src/` (excluding `client/src/lib/custom-ui/styles.css`, `--g-*`, and `--yfm-*` third-party variables) and verify every single one is defined in both `:root` (light) and `[data-theme='dark']` in `client/src/theme.scss`. Fix any missing or mismatched variable names.
- [x] Run a grep audit for remaining light-surface or dark-text hardcoded hex literals (`#fff`, `#ffffff`, `#f5f6f7`, `#dfe3e6`, `#ebeef0`, `#e9e9e9`, `#eee`, `#17394d`, `#092d42`, `#444`, `#333`, `#212121`, `#000`) across `client/src/components/` and `client/src/lib/` (excluding `client/src/lib/custom-ui/styles.css`). Review every hit and convert any missed UI colors to semantic CSS variables.
- [x] Inspect all inline `style={{` usages in `client/src/components/` and `client/src/lib/` to confirm none hardcode conflicting light colors.
- [x] Review `client/src/semantic-dark.scss` to confirm 100% of selectors are scoped under `[data-theme='dark']` and check contrast of primary surfaces, borders, text, buttons, inputs, dropdowns, modals, popups, and tables.
- [x] Add or expand automated verification in `client/src/utils/theme.test.js` (or a dedicated test) confirming:
  - Default theme is `'light'` when `localStorage` is empty
  - Toggling switches `'light'` -> `'dark'` -> `'light'` and persists to `localStorage` under `'planka-theme'`
  - Reloading state from persisted `'dark'` restores `'dark'` and sets `document.documentElement.dataset.theme === 'dark'`
  - Light mode `:root` and dark mode `[data-theme='dark']` in `client/src/theme.scss` define matching token sets

## Verification

- [x] Verify `git diff client/src/lib/custom-ui/styles.css` is empty.
- [x] Run `npm run client:lint` (or if pre-existing untouched files fail lint, run ESLint on every JS/JSX file changed in this branch via `git diff --name-only` and confirm zero errors on all touched files).
- [x] Run `npm run client:test` and confirm all Jest tests pass.
- [x] Run `npm run client:build` and confirm clean Vite build with zero errors.
- [x] Run `INDEX_FORMAT=ejs npm --prefix client run build` and verify `client/dist/index.ejs` contains both the pre-paint `planka-theme` script and `window.BASE_PATH`, then re-run `npm run client:build` (or remove `client/dist` if untracked) so the repo stays clean.
- [x] Run `git status` and review `git diff --stat` to confirm no stray temporary files or accidental edits remain.

## Acceptance Criteria

- Zero undefined CSS custom properties across the client.
- Zero missed light-only UI surfaces or unreadable dark-on-dark text in component/widget/Semantic UI stylesheets.
- Default theme is light mode with unchanged appearance; top-right header toggle switches persistently between light and dark mode across page reloads.
- ESLint, Jest tests, standard Vite build, and EJS Docker-style build all pass cleanly.
