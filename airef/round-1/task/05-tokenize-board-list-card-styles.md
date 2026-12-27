# Task 05: Tokenize Board, List, and Card Stylesheets

## Goal

Migrate all hardcoded UI colors across the core Kanban workspace (`boards/`, `lists/`, and `cards/` component stylesheets, 45 files total) to the semantic CSS custom properties defined in `client/src/theme.scss`, keeping light mode visually unchanged while making boards, lists, cards, and card modals cleanly themed in dark mode.

## Context

- `client/src/theme.scss` (Task 01) defines semantic CSS custom properties for light and dark themes.
- The core workspace spans three component directories with 45 `.module.scss` files containing hardcoded colors:
  - `client/src/components/boards/` (14 files)
  - `client/src/components/lists/` (6 files)
  - `client/src/components/cards/` (25 files)
- Some surfaces sit directly over a project background image/gradient or dark `#22252a` canvas (e.g., `BoardActions`, `Boards` tab strip, `AddList` button, `CardModal` prev/next buttons) and intentionally use white text on dark translucent overlays (`rgba(0, 0, 0, 0.24)` / `rgba(255, 255, 255, 0.72)`). Those should remain legible on both themes and should NOT be turned into dark text.
- Opaque light surfaces (`List` container `#dfe3e6`, `Card` surface `#fff`, `CardModal` `#f5f6f7`, `ListView`/`GridView` card segments `rgba(223, 227, 230, 0.8)`, `EditName` inputs, popups, action buttons, chips) MUST be tokenized so they flip to dark surfaces and light text in dark mode.

## Relevant Files

- `client/src/theme.scss` (reference; add any needed workspace tokens if missing, with exact light defaults)
- `client/src/components/boards/` (14 files):
  - `AddBoardStep/AddBoardStep.module.scss`
  - `AddBoardStep/ImportStep.module.scss`
  - `Board/GridView.module.scss`
  - `Board/KanbanContent/AddList.module.scss`
  - `Board/KanbanContent/KanbanContent.module.scss`
  - `Board/ListView.module.scss`
  - `BoardActions/BoardActions.module.scss`
  - `BoardActions/Filters.module.scss`
  - `BoardActions/RightSide/ActionsStep.module.scss`
  - `BoardActions/RightSide/RightSide.module.scss`
  - `BoardSettingsModal/GeneralPane/EditInformation.module.scss`
  - `BoardSettingsModal/GeneralPane/GeneralPane.module.scss`
  - `Boards/Boards.module.scss`
  - `Boards/Item.module.scss`
- `client/src/components/lists/` (6 files):
  - `List/EditColorStep.module.scss`
  - `List/EditName.module.scss`
  - `List/List.module.scss`
  - `List/MoveStep.module.scss`
  - `ListsStep/Item.module.scss`
  - `ListsStep/ListsStep.module.scss`
- `client/src/components/cards/` (25 files):
  - `AddCard/AddCard.module.scss`
  - `Card/Card.module.scss`
  - `Card/EditName.module.scss`
  - `Card/InlineContent.module.scss`
  - `Card/ProjectContent.module.scss`
  - `Card/StoryContent.module.scss`
  - `Card/TaskList/Task.module.scss`
  - `Card/TaskList/TaskList.module.scss`
  - `CardActionsStep/CardActionsStep.module.scss`
  - `CardModal/AddAttachmentZone/AddAttachmentZone.module.scss`
  - `CardModal/CardModal.module.scss`
  - `CardModal/Communication.module.scss`
  - `CardModal/CreationDetailsStep.module.scss`
  - `CardModal/CustomFieldGroups/DraggableItem.module.scss`
  - `CardModal/CustomFieldGroups/Item.module.scss`
  - `CardModal/NameField.module.scss`
  - `CardModal/ProjectContent.module.scss`
  - `CardModal/StoryContent.module.scss`
  - `CardModal/TaskLists/EditStep.module.scss`
  - `CardModal/TaskLists/Item.module.scss`
  - `DueDateChip/DueDateChip.module.scss`
  - `EditDueDateStep/EditDueDateStep.module.scss`
  - `EditStopwatchStep/EditStopwatchStep.module.scss`
  - `MoveCardStep/MoveCardStep.module.scss`
  - `StopwatchChip/StopwatchChip.module.scss`

## Constraints and Edge Cases

- Keep light mode visually identical to before (every variable's light value matches the replaced color).
- Watch out for status chips (`DueDateChip` overdue/soon/completed colors, `StopwatchChip` running state, recent card highlighting in `Card`): preserve semantic status colors (red/yellow/green/blue) with dark-friendly background/text contrast instead of washing them out to neutral grey.
- Watch out for `fill:` properties on inline SVG icons (e.g., `List.module.scss` `.addCardButton`) so SVG fills also switch to CSS custom properties.
- Watch out for Firefox `scrollbar-color` declarations inside `@supports (-moz-appearance: none)` and update them with CSS variables where appropriate.
- Do not change layout, spacing, or selector structure.

## Implementation Steps

- [x] Inspect and tokenize all 14 color-containing stylesheets under `client/src/components/boards/`.
- [x] Inspect and tokenize all 6 color-containing stylesheets under `client/src/components/lists/`.
- [x] Inspect and tokenize `client/src/components/cards/Card/` and `AddCard/`, `CardActionsStep/`, `DueDateChip/`, `EditDueDateStep/`, `EditStopwatchStep/`, `MoveCardStep/`, `StopwatchChip/` stylesheets (15 files).
- [x] Inspect and tokenize all `client/src/components/cards/CardModal/` stylesheets (10 files).
- [x] If any new semantic tokens were needed (for example translucent board segments or overdue/soon/complete chip tokens), define them for both `:root, [data-theme='light']` and `[data-theme='dark']` in `client/src/theme.scss`.

## Verification

- [x] Audit remaining hardcoded colors across `boards/`, `lists/`, and `cards/` with: `grep -rnE "(#[0-9a-fA-F]{3,8}|rgba?\()" client/src/components/boards client/src/components/lists client/src/components/cards --include="*.scss"` and confirm every remaining literal is intentional (e.g., white-on-dark board-backdrop overlays or explicit status accents that remain readable on both themes).
- [x] Verify every `var(--...)` referenced in `boards/`, `lists/`, and `cards/` is defined in `client/src/theme.scss`.
- [x] Run `npm run client:build` and confirm zero Sass or Vite build errors.
- [x] Run `npm run client:test` and confirm tests pass.

## Acceptance Criteria

- All 45 board, list, and card stylesheets use semantic CSS variables for UI surfaces, borders, shadows, and text.
- Light mode appearance is unchanged; dark mode provides high contrast across Kanban, List, Grid views, card surfaces, and card modals.
- Production build and tests pass.
