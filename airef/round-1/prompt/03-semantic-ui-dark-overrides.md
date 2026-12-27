Read `airef/round-1/task/03-semantic-ui-dark-overrides.md` thoroughly and complete every unchecked implementation and verification item.

Requirements:
- Create `client/src/semantic-dark.scss` with all rules strictly scoped under `[data-theme='dark']` covering every Semantic UI component type used across Planka without modifying `client/src/lib/custom-ui/styles.css`.
- Tokenize `client/src/lib/popup/Popup.module.css` and `client/src/lib/custom-ui/components/Popup/PopupHeader.module.css`, and import `../../semantic-dark.scss` in `client/src/components/common/Root.jsx`.
- Run all verification commands listed in the task file, fix any lint, test, or build failures, and check off every completed item (`- [x]`) in `airef/round-1/task/03-semantic-ui-dark-overrides.md` before finishing.
