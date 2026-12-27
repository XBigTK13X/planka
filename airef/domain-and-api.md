# Domain Model, Permissions, & API Reference

## Entity Hierarchy

```text
Config / InternalConfig / Webhook / StorageUsage / UploadedFile
User
 ├── Session, IdentityProviderUser
 ├── Notification, NotificationService (user-level)
 ├── ProjectFavorite
 └── Project (ownerProjectManagerId -> private vs shared)
      ├── ProjectManager (userId)
      ├── BackgroundImage
      ├── BaseCustomFieldGroup -> CustomField
      └── Board (defaultView: kanban|grid|list, defaultCardType: project|story)
           ├── BoardMembership (userId, role: editor|viewer, canComment)
           ├── BoardSubscription, NotificationService (board-level)
           ├── Label
           ├── CustomFieldGroup (board-level) -> CustomField
           └── List (type: active|closed|archive|trash)
                └── Card (type: project|story, boardId denormalized, listId, prevListId)
                     ├── CardMembership (userId), CardLabel (labelId), CardSubscription
                     ├── TaskList -> Task (optional linkedCardId, assigneeUserId)
                     ├── Attachment (type: file|link, coverAttachmentId on Card)
                     ├── CustomFieldGroup (card-level) -> CustomField
                     ├── CustomFieldValue (cardId + customFieldGroupId + customFieldId)
                     ├── Comment
                     └── Action (board & card activity log)
```

All 32 backend models live in `server/api/models/` (with matching `server/api/hooks/query-methods/models/`). The 21 client Redux-ORM models live in `client/src/models/` (registered in `client/src/orm.js`).

## Roles & Permissions

- **Global User Roles (`User.Roles` / `UserRoles`)**:
  - `admin`: Full system access (`config`, `webhooks`, `users`, shared projects without owner).
  - `projectOwner`: Can create projects (`POST /api/projects`).
  - `boardUser`: Can only access projects/boards they are added to.
- **Project Ownership**:
  - Private project: has `ownerProjectManagerId` set.
  - Shared project: `ownerProjectManagerId` is `null`; admins and `ProjectManager` users can manage it.
  - Project managers manage project settings, background images, base custom field groups, boards, and other managers.
- **Board Memberships (`BoardMembership.Roles` / `BoardMembershipRoles`)**:
  - `editor`: Can create/edit/move/delete lists, cards, labels, task lists, tasks, attachments, custom fields, and comments.
  - `viewer`: Read-only on board; can comment only if `canComment === true`.
- **Internal user**: `User.INTERNAL` (via `INTERNAL_ACCESS_TOKEN`) can only call `PATCH /api/_internal/config`.

## Key Enums (`client/src/constants/Enums.js` & Server Models)

- **BoardViews**: `kanban`, `grid`, `list`
- **BoardContexts**: `board`, `archive`, `trash`
- **ListTypes**: `active`, `closed`, `archive`, `trash` (`ListTypeStates`: `opened`, `closed`)
- **CardTypes**: `project`, `story`
- **AttachmentTypes**: `file`, `link`
- **ActivityTypes**: `createCard`, `moveCard`, `addMemberToCard`, `removeMemberFromCard`, `completeTask`, `uncompleteTask`
- **NotificationTypes**: `moveCard`, `commentCard`, `addMemberToCard`, `mentionInComment`
- **NotificationServiceFormats**: `text`, `markdown`, `html`

## API Endpoint Map (`server/config/routes.js`)

All JSON API routes are mounted under `/api` and map to `server/api/controllers/<controller>/<action>.js`.

| Area | Endpoints |
| --- | --- |
| Bootstrap & Terms | `GET /api/bootstrap`, `GET /api/terms`, `GET /swagger.json` |
| Config & Internal | `GET/PATCH /api/config`, `POST /api/config/test-smtp`, `PATCH /api/_internal/config` |
| Auth & Sessions | `POST /api/access-tokens`, `POST /api/access-tokens/exchange-with-oidc`, `POST /api/access-tokens/debug-oidc`, `POST /api/access-tokens/accept-terms`, `POST /api/access-tokens/revoke-pending-token`, `DELETE /api/access-tokens/me` |
| Webhooks | `GET/POST /api/webhooks`, `PATCH/DELETE /api/webhooks/:id` |
| Users | `GET/POST /api/users`, `GET/PATCH/DELETE /api/users/:id` (`me` works for current user), `PATCH /api/users/:id/{email,password,username}`, `POST /api/users/:id/{avatar,api-key}` |
| Projects | `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`, `POST /api/projects/:projectId/project-managers`, `DELETE /api/project-managers/:id` |
| Backgrounds | `POST /api/projects/:projectId/background-images`, `DELETE /api/background-images/:id` |
| Boards & Members | `POST /api/projects/:projectId/boards`, `GET/PATCH/DELETE /api/boards/:id`, `POST /api/boards/:boardId/board-memberships`, `PATCH/DELETE /api/board-memberships/:id` |
| Labels | `POST /api/boards/:boardId/labels`, `PATCH/DELETE /api/labels/:id` |
| Lists | `POST /api/boards/:boardId/lists`, `GET/PATCH/DELETE /api/lists/:id`, `POST /api/lists/:id/{sort,move-cards,clear}` |
| Cards | `GET/POST /api/lists/:listId/cards`, `GET/PATCH/DELETE /api/cards/:id`, `POST /api/cards/:id/{duplicate,read-notifications}` |
| Card Relations | `POST /api/cards/:cardId/card-memberships`, `DELETE /api/cards/:cardId/card-memberships/userId::userId`, `POST /api/cards/:cardId/card-labels`, `DELETE /api/cards/:cardId/card-labels/labelId::labelId` |
| Tasks & Lists | `POST /api/cards/:cardId/task-lists`, `GET/PATCH/DELETE /api/task-lists/:id`, `POST /api/task-lists/:taskListId/tasks`, `PATCH/DELETE /api/tasks/:id` |
| Attachments | `POST /api/cards/:cardId/attachments`, `PATCH/DELETE /api/attachments/:id`, `GET /attachments/:id/download/:filename`, `GET /attachments/:id/download/thumbnails/:fileName.:ext` |
| Custom Fields | `POST /api/projects/:projectId/base-custom-field-groups`, `PATCH/DELETE /api/base-custom-field-groups/:id`, `POST /api/{boards/:boardId,cards/:cardId}/custom-field-groups`, `GET/PATCH/DELETE /api/custom-field-groups/:id`, `POST /api/{base-custom-field-groups/:id,custom-field-groups/:id}/custom-fields`, `PATCH/DELETE /api/custom-fields/:id`, `PATCH/DELETE /api/cards/:cardId/custom-field-values/customFieldGroupId::customFieldGroupId[:]customFieldId::customFieldId` |
| Comments & Activity | `GET/POST /api/cards/:cardId/comments`, `PATCH/DELETE /api/comments/:id`, `GET /api/{boards/:boardId,cards/:cardId}/actions` |
| Notifications | `GET /api/notifications`, `GET/PATCH /api/notifications/:id`, `POST /api/notifications/read-all`, `POST /api/{users/:userId,boards/:boardId}/notification-services`, `PATCH/DELETE /api/notification-services/:id`, `POST /api/notification-services/:id/test` |
| Protected Static | `GET /favicons/*`, `GET /user-avatars/*`, `GET /background-images/*` |

## Common Task Recipes ("Where to Edit")

| Task | Files to Touch |
| --- | --- |
| Add a DB column to an entity (e.g. `Card` or `Board`) | 1. New migration in `server/db/migrations/`<br>2. `server/api/models/<Model>.js` (attribute + Swagger)<br>3. `server/api/controllers/<res>/{create,update}.js` (`inputs` + `_.pick`)<br>4. `server/api/helpers/<res>/{create-one,update-one}.js`<br>5. `client/src/models/<Model>.js` (`static fields` + reducer if needed)<br>6. `client/src/api/<res>.js` (if transforming dates/fields)<br>7. Component + `client/src/locales/en-US/core.js` |
| Add a new API endpoint | 1. `server/config/routes.js`<br>2. `server/config/policies.js` (if non-default policy)<br>3. `server/api/controllers/<res>/<action>.js`<br>4. `server/api/helpers/<res>/*.js`<br>5. Client: `api/`, `constants/{EntryActionTypes,ActionTypes}.js`, `entry-actions/`, `actions/`, `sagas/core/{watchers,services}/`, `models/` |
| Add a new realtime socket event | 1. `sails.sockets.broadcast(...)` in `server/api/helpers/<res>/*.js`<br>2. `client/src/sagas/core/watchers/socket.js`<br>3. `entry-actions/`, `sagas/core/{watchers,services}/`, `actions/`, `models/` |
| Add a global modal | 1. `client/src/constants/ModalTypes.js`<br>2. `client/src/components/.../<NewModal>`<br>3. Switch case in `client/src/components/common/Core/Core.jsx`<br>4. `entry-actions/modals.js`, `sagas/core/{watchers,services}/modals.js`, `actions/modals.js`, `reducers/core.js` |
| Add a popup menu step | 1. Create `<Feature>Step/` using `<Popup.Header>` and `<Popup.Content>` from `client/src/lib/custom-ui`<br>2. Wrap trigger in `usePopup(MyStep)` from `client/src/lib/popup` |
| Style or theme a component | 1. Use `--color-*` variables from `client/src/theme.scss` in `*.module.scss`<br>2. If targeting Semantic UI primitives in dark mode, update `client/src/semantic-dark.scss` |
| Add UI copy | Add keys to `client/src/locales/en-US/core.js` (or `login.js`) |
