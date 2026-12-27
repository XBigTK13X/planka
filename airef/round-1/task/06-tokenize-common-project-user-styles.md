# Task 06: Tokenize Common, Project, User, Notification, and Activity Stylesheets

## Goal

Migrate all hardcoded UI colors across `common/`, `projects/`, `users/`, `notifications/`, and `activities/` component stylesheets (46 files total) to the semantic CSS custom properties defined in `client/src/theme.scss`, keeping light mode visually unchanged and making Login, Home, Projects, Settings modals, Notifications, and Activities cleanly themed in dark mode.

## Context

- `client/src/theme.scss` (Task 01) defines semantic CSS custom properties for light and dark themes.
- `MarkdownEditor.module.scss` was already handled in Task 04.
- This task covers 46 remaining color-containing `.module.scss` files across five directories:
  - `client/src/components/common/` (21 files)
  - `client/src/components/projects/` (13 files)
  - `client/src/components/users/` (8 files)
  - `client/src/components/notifications/` (2 files)
  - `client/src/components/activities/` (2 files)
- Pay attention to components that intentionally sit directly on the dark `#22252a` backdrop or project cover images (`Header`, `Static` error/empty state message, `Favorites` bar, `HomeActions`, `ProjectCard` overlay, `Project` wrapper, `Login` cover image overlay): preserve white/light text on dark overlays so they stay legible in both light and dark modes.
- Opaque light screens and modals (`Login/Content.module.scss` white login panel, `Login/TermsModal`, `AdministrationModal/*`, `ProjectSettingsModal/*`, `AddProjectModal`, `UserSettingsModal/*`, `UserActionsStep`, `EditUser*`, `NotificationsStep/*`, `BoardActivitiesModal`, `CardActivities`, `ConfirmationStep`, `ExpandableMarkdown`, `Toaster/EmptyTrashToast`) MUST be tokenized for dark mode.

## Relevant Files

- `client/src/theme.scss` (reference; add any needed tokens with exact light defaults)
- `client/src/components/common/` (21 files):
  - `AdministrationModal/SmtpPane.module.scss`
  - `AdministrationModal/UsersPane/AddStep.module.scss`
  - `AdministrationModal/UsersPane/ApiKeyStep.module.scss`
  - `AdministrationModal/UsersPane/Item.module.scss`
  - `AdministrationModal/UsersPane/UsersPane.module.scss`
  - `ConfirmationStep/ConfirmationStep.module.scss`
  - `Core/Message.module.scss`
  - `ExpandableMarkdown/ExpandableMarkdown.module.scss`
  - `Favicon/Favicon.module.scss`
  - `Favorites/Favorites.module.scss`
  - `GhostError/GhostError.module.scss`
  - `Header/Header.module.scss`
  - `Home/Home.module.scss`
  - `Home/Projects.module.scss`
  - `HomeActions/Filters.module.scss`
  - `HomeActions/RightSide/RightSide.module.scss`
  - `Login/Content.module.scss`
  - `Login/TermsModal.module.scss`
  - `Static/Static.module.scss`
  - `TimeAgo/ExpirableTime.module.scss`
  - `Toaster/EmptyTrashToast.module.scss`
- `client/src/components/projects/` (13 files):
  - `AddProjectModal/AddProjectModal.module.scss`
  - `Project/Project.module.scss`
  - `ProjectCard/ProjectCard.module.scss`
  - `ProjectSettingsModal/BackgroundPane/AddImageZone.module.scss`
  - `ProjectSettingsModal/BackgroundPane/Gradients/Gradients.module.scss`
  - `ProjectSettingsModal/BackgroundPane/Gradients/Item.module.scss`
  - `ProjectSettingsModal/BackgroundPane/Image.module.scss`
  - `ProjectSettingsModal/BackgroundPane/Images/Images.module.scss`
  - `ProjectSettingsModal/BackgroundPane/Images/Item.module.scss`
  - `ProjectSettingsModal/BaseCustomFieldGroupsPane.module.scss`
  - `ProjectSettingsModal/GeneralPane/EditInformation.module.scss`
  - `ProjectSettingsModal/GeneralPane/GeneralPane.module.scss`
  - `ProjectSettingsModal/ManagersPane.module.scss`
- `client/src/components/users/` (8 files):
  - `EditUserEmailStep/EditUserEmailStep.module.scss`
  - `EditUserInformation/EditUserInformation.module.scss`
  - `EditUserPasswordStep/EditUserPasswordStep.module.scss`
  - `EditUserUsernameStep/EditUserUsernameStep.module.scss`
  - `UserActionsStep/UserActionsStep.module.scss`
  - `UserAvatar/UserAvatar.module.scss`
  - `UserSettingsModal/AccountPane/AccountPane.module.scss`
  - `UserSettingsModal/AccountPane/EditAvatarStep.module.scss`
- `client/src/components/notifications/` (2 files):
  - `NotificationsStep/Item.module.scss`
  - `NotificationsStep/NotificationsStep.module.scss`
- `client/src/components/activities/` (2 files):
  - `BoardActivitiesModal/Item.module.scss`
  - `CardActivities/Item.module.scss`

## Constraints and Edge Cases

- Keep light mode visually identical to before.
- In `ExpandableMarkdown.module.scss`, check any bottom fade gradient (`linear-gradient(transparent, #fff)` or similar) and make sure it fades into the active surface CSS variable (`var(--color-bg-modal)` or `var(--color-bg-surface)`) so there is no harsh white fade bar in dark mode.
- In `UserAvatar.module.scss`, preserve avatar color backgrounds and readable initials text.
- In `Header.module.scss`, preserve the dark header bar and active icon highlight (`#bdff22` / notification badge `#eb5a46`).
- In `Login/Content.module.scss`, tokenize `.wrapper` (`#fff`), `.debugLog`, and `.poweredByText` so the login page switches cleanly to dark mode when enabled.

## Implementation Steps

- [x] Inspect and tokenize all 21 color-containing stylesheets under `client/src/components/common/`.
- [x] Inspect and tokenize all 13 color-containing stylesheets under `client/src/components/projects/`.
- [x] Inspect and tokenize all 8 color-containing stylesheets under `client/src/components/users/`.
- [x] Inspect and tokenize all 4 color-containing stylesheets under `client/src/components/notifications/` and `client/src/components/activities/`.
- [x] Define any additional semantic tokens needed in `client/src/theme.scss` for both light and dark themes.

## Verification

- [x] Audit remaining hardcoded colors across these 5 directories with: `grep -rnE "(#[0-9a-fA-F]{3,8}|rgba?\()" client/src/components/common client/src/components/projects client/src/components/users client/src/components/notifications client/src/components/activities --include="*.scss"` and confirm every remaining literal is intentional (dark-backdrop overlays, avatar palettes, or status badges).
- [x] Verify every `var(--...)` referenced in these directories is defined in `client/src/theme.scss`.
- [x] Run `npm run client:build` and confirm zero Sass or Vite build errors.
- [x] Run `npm run client:test` and confirm tests pass.

## Acceptance Criteria

- All 46 stylesheets across `common/`, `projects/`, `users/`, `notifications/`, and `activities/` use semantic CSS variables for UI surfaces, borders, gradients/fades, and text.
- Light mode appearance is unchanged; dark mode renders Login, Home, Projects, Administration, User Settings, Notifications, and Activities cleanly.
- Production build and tests pass.
