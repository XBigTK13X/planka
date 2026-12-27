# Task 04: Global Styles and Third-Party Widget Dark Mode

## Goal

Update global application styles and third-party widget overrides (Gravity UI Markdown Editor / YFM, `highlight.js`, `react-datepicker`, `react-mentions`, error inputs, and scrollbars) to respect the light/dark theme tokens while leaving board/project background color classes untouched.

## Context

- `client/src/styles.module.scss` (742 lines) defines global styles for:
  - `#app` base background (`#22252a`)
  - `.mentions-input` (`react-mentions` suggestions dropdown, borders, hover/focused item)
  - `.react-datepicker` (calendar header, day names, day grid, borders, outside-month text, selected states)
  - `.ui.input.error > input`
  - `.g-root` and `.yfm` (Gravity UI / Yandex Flavored Markdown variables `--yfm-color-accent`, `--yfm-color-link`, `--yfm-color-text`, `.mention`, `.yfm-note`)
  - `.hljs` and `.hljs-*` syntax highlighting classes (currently hardcoded GitHub-light colors)
  - `::-webkit-scrollbar` styles
  - `.background*` and `.color*` board/project/label utility classes (lines 329-741)
- `client/src/components/common/MarkdownEditor/MarkdownEditor.module.scss` currently hardcodes `#fff` for `.g-md-markup-editor__editor` / `.g-md-wysiwyg-editor__editor`, `#f5f6f7` for `.g-md-markup-editor__toolbar` / `.g-md-wysiwyg-editor__toolbar`, and `rgba(9, 30, 66, 0.13)` for wrapper border.
- Gravity UI `<ThemeProvider theme={theme}>` is already wired in Task 01, so Gravity UI's internal tokens switch automatically once hardcoded `#fff`/`#f5f6f7` overrides are replaced with CSS variables.

## Relevant Files

- `client/src/styles.module.scss`
- `client/src/components/common/MarkdownEditor/MarkdownEditor.module.scss`
- `client/src/theme.scss` (reference or add widget-specific tokens if helpful)

## Constraints and Edge Cases

- **Do not alter `.background*` or `.color*` utility classes** in `client/src/styles.module.scss` (lines ~329-741). Those represent user-selected project backgrounds, label colors, and list colors.
- Preserve exact light-mode colors for all widgets under `:root` / `[data-theme='light']`.
- In `client/src/styles.module.scss`, note that `:global { ... }` wraps the global rules. Any dark-mode selectors like `[data-theme='dark']` must also be inside `:global { ... }` so CSS modules do not hash them.
- Check `react-datepicker` carefully: selected day background, hover background, header background, border colors, and day text color must all be legible in dark mode (and navigation arrows must remain visible against a dark background).
- Check `react-mentions`: the suggestions dropdown background, border, item text, and focused item background/text must be legible in dark mode.
- Check `.yfm` markdown rendering: in dark mode, `--yfm-color-text`, `--yfm-color-link`, `--yfm-color-accent`, `.mention` background/color, inline `code` / `pre` blocks, blockquotes, and tables must have strong contrast.
- Check `.hljs` syntax highlighting: keep the existing light theme colors as default and provide a readable dark syntax palette (e.g., GitHub Dark / One Dark inspired) under `[data-theme='dark']`.

## Implementation Steps

- [x] Update `.mentions-input` rules in `client/src/styles.module.scss` to use theme CSS variables (surface background, border, shadow, text color, and focused item highlight).
- [x] Update `.react-datepicker*` rules in `client/src/styles.module.scss` to use theme CSS variables for calendar background, header, day-name strip, borders, day text, hover state, outside-month text, and navigation arrow contrast in dark mode.
- [x] Update `.ui.input.error > input` in `client/src/styles.module.scss` to use `--color-danger-bg`, `--color-danger-border`, and `--color-danger-text`.
- [x] Update `.yfm` rules in `client/src/styles.module.scss` so `--yfm-color-accent`, `--yfm-color-link`, `--yfm-color-text`, and `.mention` use theme CSS variables (with readable light-blue-on-dark-tint mention styling in dark mode).
- [x] Add `[data-theme='dark']` overrides for `.hljs` and all `.hljs-*` token classes in `client/src/styles.module.scss` (background, base text, comments, keywords, strings, numbers, titles, types, attributes, builtins, additions, deletions).
- [x] Update `::-webkit-scrollbar-*` rules in `client/src/styles.module.scss` to use the scrollbar CSS variables from `client/src/theme.scss`.
- [x] Update `client/src/components/common/MarkdownEditor/MarkdownEditor.module.scss` to replace hardcoded `#fff`, `#f5f6f7`, `rgba(9, 30, 66, 0.13)`, and `#cf513d` with CSS custom properties (`var(--color-bg-input)`, `var(--color-bg-surface-subtle)`, `var(--color-border)`, `var(--color-danger)`).

## Verification

- [x] Verify `.background*` and `.color*` utility classes in `client/src/styles.module.scss` are unchanged in `git diff`.
- [x] Verify all `[data-theme='dark']` selectors in `client/src/styles.module.scss` and `MarkdownEditor.module.scss` are inside `:global` so Vite CSS modules do not mangle them.
- [x] Run `npm run client:build` and confirm Sass compilation and production build succeed with zero errors.
- [x] Run `npm run client:test` and confirm tests pass.

## Acceptance Criteria

- Markdown editor, YFM rendered markdown, syntax-highlighted code blocks, datepicker, mention suggestions, error inputs, and scrollbars all adapt cleanly to `[data-theme='dark']` while preserving their exact light-mode appearance.
- Board/project/label background utility classes remain untouched.
- Production build and tests pass.
