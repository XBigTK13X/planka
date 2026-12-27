# Task 07: Tokenize Secondary Feature Component Stylesheets

## Goal

Migrate all hardcoded UI colors across the remaining 11 feature component directories (52 `.module.scss` files total) to the semantic CSS custom properties defined in `client/src/theme.scss`, completing component-level dark mode coverage across the entire client.

## Context

- Tasks 04, 05, and 06 handled global/widget styles, boards/lists/cards, and common/projects/users/notifications/activities.
- This task covers the remaining 52 color-containing `.module.scss` files:
  - `client/src/components/attachments/` (7 files)
  - `client/src/components/base-custom-field-groups/` (7 files)
  - `client/src/components/board-memberships/` (7 files)
  - `client/src/components/comments/` (3 files)
  - `client/src/components/custom-field-groups/` (9 files)
  - `client/src/components/custom-fields/` (2 files)
  - `client/src/components/custom-field-values/` (1 file)
  - `client/src/components/labels/` (5 files)
  - `client/src/components/project-managers/` (4 files)
  - `client/src/components/task-lists/` (5 files)
  - `client/src/components/webhooks/` (2 files)

## Relevant Files

- `client/src/theme.scss` (reference; add any needed tokens with exact light defaults)
- `client/src/components/attachments/` (7 files):
  - `AddAttachmentStep/AddAttachmentStep.module.scss`
  - `Attachments/Attachments.module.scss`
  - `Attachments/ContentViewer.module.scss`
  - `Attachments/CsvViewer.module.scss`
  - `Attachments/EditStep.module.scss`
  - `Attachments/Item.module.scss`
  - `Attachments/ItemContent.module.scss`
- `client/src/components/base-custom-field-groups/` (7 files):
  - `AddBaseCustomFieldGroupStep/AddBaseCustomFieldGroupStep.module.scss`
  - `BaseCustomFieldGroupChip/BaseCustomFieldGroupChip.module.scss`
  - `BaseCustomFieldGroupStep/BaseCustomFieldGroupStep.module.scss`
  - `BaseCustomFieldGroupStep/CustomField.module.scss`
  - `BaseCustomFieldGroupStep/CustomFieldEditStep.module.scss`
  - `BaseCustomFieldGroupStep/CustomFieldEditor.module.scss`
  - `BaseCustomFieldGroupStep/EditStep.module.scss`
- `client/src/components/board-memberships/` (7 files):
  - `BoardMemberships/ActionsStep.module.scss`
  - `BoardMemberships/AddStep/AddStep.module.scss`
  - `BoardMemberships/AddStep/User.module.scss`
  - `BoardMemberships/BoardMemberships.module.scss`
  - `BoardMemberships/Group.module.scss`
  - `PureBoardMembershipsStep/Item.module.scss`
  - `PureBoardMembershipsStep/PureBoardMembershipsStep.module.scss`
- `client/src/components/comments/` (3 files):
  - `Comments/Add.module.scss`
  - `Comments/Edit.module.scss`
  - `Comments/Item.module.scss`
- `client/src/components/custom-field-groups/` (9 files):
  - `AddCustomFieldGroupStep/AddCustomFieldGroupStep.module.scss`
  - `CustomFieldGroupEditor/CustomFieldGroupEditor.module.scss`
  - `CustomFieldGroupStep/CustomField.module.scss`
  - `CustomFieldGroupStep/CustomFieldEditStep.module.scss`
  - `CustomFieldGroupStep/CustomFieldEditor.module.scss`
  - `CustomFieldGroupStep/UnbasedContent.module.scss`
  - `CustomFieldGroupsStep/CustomFieldGroupsStep.module.scss`
  - `CustomFieldGroupsStep/Item.module.scss`
  - `EditCustomFieldGroupStep/EditCustomFieldGroupStep.module.scss`
- `client/src/components/custom-fields/` (2 files) & `custom-field-values/` (1 file):
  - `CustomField/CustomField.module.scss`
  - `CustomField/ValueField.module.scss`
  - `CustomFieldValueChip/CustomFieldValueChip.module.scss`
- `client/src/components/labels/` (5 files):
  - `LabelChip/LabelChip.module.scss`
  - `LabelsStep/EditStep.module.scss`
  - `LabelsStep/Editor.module.scss`
  - `LabelsStep/Item.module.scss`
  - `LabelsStep/LabelsStep.module.scss`
- `client/src/components/project-managers/` (4 files):
  - `ProjectManagers/ActionsStep.module.scss`
  - `ProjectManagers/AddStep/AddStep.module.scss`
  - `ProjectManagers/AddStep/User.module.scss`
  - `ProjectManagers/ProjectManagers.module.scss`
- `client/src/components/task-lists/` (5 files):
  - `TaskList/AddTask.module.scss`
  - `TaskList/Task/EditName.module.scss`
  - `TaskList/Task/Task.module.scss`
  - `TaskList/TaskList.module.scss`
  - `TaskListEditor/TaskListEditor.module.scss`
- `client/src/components/webhooks/` (2 files):
  - `Webhooks/Editor.module.scss`
  - `Webhooks/Item.module.scss`

## Constraints and Edge Cases

- Keep light mode visually identical to before.
- Preserve user-selectable label color swatches in `labels/` (they rely on `.background*` classes and white text on saturated colors). Only tokenize neutral UI chrome (inputs, hover states, buttons, borders, headers, muted text).
- Pay special attention to `Attachments/CsvViewer.module.scss` and `ContentViewer.module.scss` (table borders, alternating rows, background, text) and `Comments/Add.module.scss`, `Comments/Edit.module.scss`, `Comments/Item.module.scss` (mention highlight tint, comment box background, action links).
- Check `TaskList/Task/Task.module.scss` for completed task strikethrough/muted text contrast in dark mode.

## Implementation Steps

- [x] Inspect and tokenize `attachments/` (7 files) and `comments/` (3 files).
- [x] Inspect and tokenize `base-custom-field-groups/` (7 files), `custom-field-groups/` (9 files), `custom-fields/` (2 files), and `custom-field-values/` (1 file).
- [x] Inspect and tokenize `board-memberships/` (7 files) and `project-managers/` (4 files).
- [x] Inspect and tokenize `labels/` (5 files), `task-lists/` (5 files), and `webhooks/` (2 files).
- [x] Add any new semantic tokens used to both light and dark scopes in `client/src/theme.scss`.

## Verification

- [x] Audit remaining hardcoded colors across these 11 directories with `grep -rnE "(#[0-9a-fA-F]{3,8}|rgba?\()" client/src/components/{attachments,base-custom-field-groups,board-memberships,comments,custom-field-groups,custom-fields,custom-field-values,labels,project-managers,task-lists,webhooks} --include="*.scss"` and confirm any remaining literals are intentional (e.g., white text on saturated label chips or dark-backdrop overlays).
- [x] Verify every `var(--...)` referenced in these files is defined in `client/src/theme.scss`.
- [x] Run `npm run client:build` and confirm zero Sass or Vite build errors.
- [x] Run `npm run client:test` and confirm tests pass.

## Acceptance Criteria

- All 52 secondary feature stylesheets use semantic CSS variables for UI surfaces, borders, hover states, and text.
- Light mode appearance is unchanged; dark mode renders attachments, CSV viewer, comments, custom fields, memberships, labels, task lists, managers, and webhooks cleanly.
- Production build and tests pass.
