# Task 03: Semantic UI Dark Mode Overrides and Custom UI Popup Styles

## Goal

Create a scoped dark-mode override stylesheet for Semantic UI 2.4.0 components and tokenize the custom popup/UI library stylesheets so every Semantic UI control, modal, popup, form, table, and menu renders cleanly in dark mode without affecting light mode or modifying the vendored 40k-line `styles.css`.

## Context

- Planka imports a precompiled Semantic UI 2.4.0 stylesheet at `client/src/lib/custom-ui/styles.css` (40,881 lines) and uses `semantic-ui-react` in 166 component files.
- The exact Semantic UI components used in the codebase are:
  - `Button` (101), `Icon` (70), `Form` (46), `Tab` (21), `Menu` (20), `Loader` (14), `Message` (12), `Input` (11), `TextArea` (10), `Header` (10), `Dropdown` (9), `Divider` (9), `Radio` (8), `Comment` (6), `Segment` (5), `Modal` (4), `Grid` (4), `Checkbox` (4), `Table` (3), `Progress` (3), `Popup` (3), `Label` (3), `Accordion` (2), `Pagination` (1), `Image` (1).
- Custom UI wrappers also have stylesheets in `client/src/lib/popup/Popup.module.css` and `client/src/lib/custom-ui/components/Popup/PopupHeader.module.css`.
- Task 01 created `client/src/theme.scss` with semantic CSS custom properties under `[data-theme='dark']`.
- Note: Semantic UI modals and popups are rendered via portals directly as children of `<body>` (`#app`), which is a descendant of `html[data-theme='dark']`. Scoping overrides under `[data-theme='dark']` (on `html`) guarantees portals are covered too.

## Relevant Files

- `client/src/theme.scss` (reference tokens; extend if any Semantic UI-specific token is genuinely needed)
- `client/src/semantic-dark.scss` (new)
- `client/src/components/common/Root.jsx` (import `../../semantic-dark.scss` right after `../../lib/custom-ui/styles.css`)
- `client/src/lib/popup/Popup.module.css`
- `client/src/lib/custom-ui/components/Popup/PopupHeader.module.css`
- `client/src/lib/custom-ui/styles.css` (read-only reference for selector specificity)

## Constraints and Edge Cases

- **Do not edit `client/src/lib/custom-ui/styles.css`.** Keep all dark overrides isolated in `client/src/semantic-dark.scss`.
- **Every single rule in `client/src/semantic-dark.scss` MUST be scoped under `[data-theme='dark']`** so light mode is 100% untouched.
- Preserve Semantic UI colored/semantic button and message variants (e.g., `.ui.positive.button`, `.ui.negative.button`, `.ui.green.button`, `.ui.red.button`, `.ui.blue.button`, `.ui.primary.button`) so action buttons stay clearly distinguishable; do not accidentally override them with grey neutral button backgrounds.
- Preserve explicitly `.inverted` menus/elements (such as the top `Header` `<Menu inverted>`).
- Handle specificity carefully: Semantic UI uses selectors like `.ui.form input[type="text"]`, `.ui.selection.dropdown`, `.ui.modal > .header`, `.ui.secondary.pointing.menu .active.item`, `.ui.popup`, `.ui.popup:before`. Match or exceed those selectors cleanly inside `[data-theme='dark']` without overusing `!important` unless needed to beat Semantic UI `!important` rules.
- Ensure Popup pointer arrows (`.ui.popup:before` and directional variants) match the dark popup background and border.

## Implementation Steps

- [x] Inspect how Semantic UI components are used in key modals/popups/forms (e.g., `AdministrationModal`, `UserSettingsModal`, `ProjectSettingsModal`, `BoardSettingsModal`, `CardModal`, `Login/Content.jsx`) to verify exact class combinations (`tabular menu`, `secondary pointing menu`, `selection dropdown`, `toggle checkbox`, `basic button`, `attached segment`, etc.).
- [x] Create `client/src/semantic-dark.scss` scoped entirely under `[data-theme='dark']` covering:
  - [x] Base body/link/heading defaults and `.ui.header`, `.ui.divider`, `.ui.horizontal.divider`
  - [x] `.ui.modal` (`.header`, `.content`, `.scrolling.content`, `.actions`, `.close.icon`), `.ui.dimmer`
  - [x] `.ui.popup` (background, text color, border, box-shadow, `:before` arrow backgrounds)
  - [x] `.ui.button` (neutral default, hover, focus, active, disabled, `.basic.button`, `.icon.button`, while preserving `.positive`, `.negative`, `.primary`, `.green`, `.red`, `.blue`, `.orange`, `.yellow` variants)
  - [x] `.ui.form` (labels, `input`, `textarea`, `select`, focus/disabled/error states, `.ui.input`, `.ui.labeled.input` labels, placeholders)
  - [x] `.ui.dropdown` and `.ui.selection.dropdown` (trigger, `.menu`, `.item`, hover/selected/active states, search input, `.divider`, `.header`, dropdown icon)
  - [x] `.ui.checkbox` and `.ui.radio.checkbox` and `.ui.toggle.checkbox` (label color, box border/bg, checked state, toggle track/thumb)
  - [x] `.ui.menu` (default, `.secondary.menu`, `.pointing.menu`, `.tabular.menu`, `.vertical.menu`, `.item` hover/active, excluding `.inverted.menu`) and `.ui.tab` / `.ui.attached.segment`
  - [x] `.ui.segment` (default, `.secondary`, `.tertiary`, `.attached`, `.loading`)
  - [x] `.ui.table` (`thead th`, `tbody td`, borders, `.striped`, `.selectable` row hover, `.celled`, `tfoot`)
  - [x] `.ui.message` (default, `.info`, `.warning`, `.negative`/`.error`, `.positive`/`.success`, `.header`, `.close.icon`)
  - [x] `.ui.label`, `.ui.comments` / `.comment` (`.author`, `.metadata`, `.text`, `.actions`), `.ui.accordion`, `.ui.progress`, `.ui.pagination.menu`, `.ui.loader`
- [x] Update `client/src/lib/popup/Popup.module.css` to use CSS custom properties (`--color-shadow-popup`, close button icon/text color) so popups look crisp in both themes.
- [x] Update `client/src/lib/custom-ui/components/Popup/PopupHeader.module.css` to replace `#eee` border with `var(--color-border-subtle)` and ensure header text/back button colors inherit properly in dark mode.
- [x] Import `../../semantic-dark.scss` in `client/src/components/common/Root.jsx` immediately after `../../lib/custom-ui/styles.css`.

## Verification

- [x] Confirm every top-level rule in `client/src/semantic-dark.scss` is nested inside `[data-theme='dark']` (zero leaks into light mode).
- [x] Confirm `client/src/lib/custom-ui/styles.css` has no git diff (`git diff client/src/lib/custom-ui/styles.css` is empty).
- [x] Run `npx --prefix client eslint src/components/common/Root.jsx` and confirm zero lint errors.
- [x] Run `npm run client:build` and confirm Sass compilation and Vite bundling succeed with zero warnings or errors.
- [x] Run `npm run client:test` and confirm tests pass.

## Acceptance Criteria

- All ~25 Semantic UI component types used in Planka have complete, readable dark-mode styles under `[data-theme='dark']`.
- Custom popup wrapper and header use CSS custom properties.
- Light mode styling is completely unaffected.
- Build, lint, and tests pass.
