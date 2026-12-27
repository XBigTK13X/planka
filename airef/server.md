# Server Architecture (`server/`)

## Stack & Entry Points

- **Framework**: Sails.js 1.5 (`server/app.js`, port `1337` by default), using standalone actions2 controllers (`inputs`, `exits`, `async fn`) and helpers.
- **Database**: PostgreSQL via `sails-postgresql` (Waterline ORM) for model definitions and `knex` (`server/db/knexfile.js`) for schema migrations and seeds.
- **Build & Startup**:
  - `server/build.js` copies production files (filtered by `.buildignore`) into `server/dist/` and generates `server/dist/swagger.json` from JSDoc `@swagger` comments.
  - `server/start.sh` (production container entrypoint) loads `*__FILE` secrets, optionally starts an internal Squid proxy (`127.0.0.1:3128`) for outgoing SSRF protection, runs `node db/init.js` (migrations + seeds), and starts `node app.js --prod`.

## Directory Map (`server/`)

| Path | Purpose |
| --- | --- |
| `api/controllers/` | Route handlers grouped by resource (actions2 format + `@swagger` JSDoc) |
| `api/helpers/` | Domain logic, authorization path lookups (`get-path-to-project-by-id`), presenters, socket broadcasts, webhooks, utilities |
| `api/hooks/` | 7 custom Sails hooks (`current-user`, `query-methods`, `file-manager`, `s3`, `oidc`, `terms`, `watcher`) |
| `api/models/` | 32 Waterline model definitions (attributes, associations, enums/constants) |
| `api/policies/` | Request guards mapped in `config/policies.js` |
| `api/responses/` | Custom HTTP response helpers (`conflict`, `forbidden`, `notFound`, `unauthorized`, `unprocessableEntity`, `validationError`) |
| `config/` | Sails config (`routes.js`, `policies.js`, `custom.js`, `http.js`, `sockets.js`, `datastores.js`, `security.js`, `swagger.js`, `env/`, `locales/`) |
| `db/` | `knexfile.js`, `migrations/`, `seeds/default.js`, `init.js`, `upgrade.js`, `create-admin-user.js` |
| `utils/` | Pure helpers (`validators.js`, `inputs.js`, `build-query-parts.js`, `mentions.js`, `normalize-values.js`, `filenamify.js`, `logger.js`, `remote-address.js`, `send_notifications.py`) |
| `test/` | Mocha + Chai + Supertest suite (`lifecycle.test.js` lifts/lowers Sails) |
| `patches/` | `patch-package` diffs for `sails`, `waterline`, `skipper-disk` |

## Request & Auth Lifecycle

1. **HTTP Middleware (`config/http.js`)**: Serves built SPA assets from `public/` (`serve-static`), with `Cache-Control: no-cache` for `/manifest.json` and `/sw.js` and `immutable` caching for `/assets/*`.
2. **`current-user` Hook (`api/hooks/current-user/index.js`)**: Runs before `/api/*` and `/attachments/*`:
   - `Authorization: Bearer <token>`:
     - Matches `INTERNAL_ACCESS_TOKEN` -> sets `req.currentUser = User.INTERNAL`.
     - Otherwise verifies JWT, checks undeleted `Session`, validates `httpOnlyToken` cookie if set on session, loads active `User`, checks `user.passwordChangedAt <= payload.issuedAt`, sets `req.currentSession` and `req.currentUser`, sets locale.
     - If `req.isSocket`, joins socket to `@accessToken:<token>` and `@user:<userId>`.
   - `x-api-key` header: hashes key (`helpers.utils.hash`), loads active `User` by hash, sets `req.currentUser` (no `currentSession`). If socket, joins `@user:<userId>`.
   - `/attachments/*`: reads `accessToken` and `httpOnlyToken` cookies (or `x-api-key`).
3. **Policies (`config/policies.js` & `api/policies/`)**:
   - Default (`'*'`): `['is-authenticated', 'is-external']`.
   - `is-authenticated`: requires `req.currentUser` (else `401`).
   - `is-admin`: requires `currentUser.role === 'admin'` (else `404` to hide resource existence).
   - `is-admin-or-project-owner`: requires `admin` or `projectOwner` (else `404`).
   - `is-external` / `is-internal`: separates normal users from `User.INTERNAL` (`PATCH /api/_internal/config`).
   - `is-session`: requires `req.currentSession` (used by `DELETE /api/access-tokens/me`, excluding API key auth).
   - Public routes (`true`): `index`, `swagger/show`, `bootstrap/show`, `terms/show`, and `access-tokens/*` login/OIDC/terms endpoints.
4. **Controller (`api/controllers/<resource>/<action>.js`)**:
   - Validates `inputs` (uses `utils/inputs.js` like `idInput` and `utils/validators.js`).
   - Resolves parent hierarchy using `sails.helpers.<resource>.getPathToProjectById(id)` (throws `pathNotFound` -> mapped to `404`).
   - Checks resource-level permissions (e.g. `BoardMembership.qm.getOneByBoardIdAndUserId`, `ProjectManager.qm.*`). Note: unauthorized access to hidden resources intentionally returns `notFound` (404), while insufficient role on a visible board returns `forbidden` (403, `notEnoughRights`).
   - Delegates mutation to `sails.helpers.<resource>.*` and returns `{ item, included? }` (or `{ items, included? }`).
5. **Helper (`api/helpers/<resource>/*.js`)**:
   - Performs DB writes via `Model.qm.*`, recalculates positions (`helpers.utils.insertToPositionables`), broadcasts WebSocket events, triggers `helpers.utils.sendWebhooks`, logs `helpers.actions.createOne`, and dispatches notifications.

## Data Layer (`Model.qm.*` & Knex)

- **Query Methods (`api/hooks/query-methods/`)**: After ORM loads, every model in `api/models/` gets a `.qm` object attached from `api/hooks/query-methods/models/<Model>.js`. Always use `Model.qm.*` instead of raw Waterline queries when existing methods exist (they handle column snake_case transforms, ordering, soft-delete/deactivated filters, and raw SQL optimization).
- **Timestamps**: `config/datastores.js` configures `pg.types` to parse PostgreSQL `TIMESTAMP` columns as UTC `Date` objects.
- **Snake_case convention**: Knex (`db/knexfile.js`) automatically wraps identifiers to `snake_case`, and Waterline models map camelCase attributes via `columnName`.
- **Migrations**: Located in `server/db/migrations/` (17 migrations starting from `20250228000022_version_2.js`). Run with `npm run server:db:migrate`.
- **Seeds**: `server/db/seeds/default.js` creates default config and optional `DEFAULT_ADMIN_*` user.

## Custom Sails Hooks (`server/api/hooks/`)

| Hook | Role |
| --- | --- |
| `current-user` | Authenticates Bearer JWT / API keys / internal token, sets `req.currentUser`, joins `@user:` and `@accessToken:` rooms |
| `query-methods` | Attaches `Model.qm` query modules from `api/hooks/query-methods/models/` to every Sails model |
| `s3` | Initializes AWS S3 client when `S3_*` env vars are configured |
| `file-manager` | Provides `LocalFileManager` (under `server/data/`) or `S3FileManager` via `sails.hooks['file-manager'].getInstance()` |
| `oidc` | Configures `openid-client` issuer/client when `OIDC_*` env vars are set |
| `terms` | Loads legal terms documents from `server/terms/` |
| `watcher` | Runs every 60s to scan `@accessToken:*` socket rooms, emitting `logout` and kicking sockets whose JWT expired |

## Realtime WebSocket Rooms

- `@accessToken:<token>`: Joined in `current-user` hook for JWT sockets; used for forced logout on expiry or token revocation (`DELETE /api/access-tokens/me`).
- `@user:<userId>`: Joined in `current-user` hook on socket auth.
- `user:<userId>`: Joined in `GET /api/users/me` (`controllers/users/show.js`); receives user-scoped updates (`boardCreate`, `projectCreate`, `notificationCreate`, `cardUpdate` subscription flags, `bootstrapUpdate`, `logout`, `usersReset`).
- `board:<boardId>`: Joined in `GET /api/boards/:id` (`controllers/boards/show.js`); receives all board-level mutations (`list*`, `card*`, `label*`, `taskList*`, `task*`, `attachment*`, `comment*`, `customField*`, `actionCreate`).
- Helpers pass `inputs.request` as the 4th argument to `sails.sockets.broadcast(room, event, data, inputs.request)` to avoid echoing an event back to the originating client when that client already applies the response.

## File Storage & Static Routes

- Base local path: `server/data/` (`sails.config.custom.uploadsBasePath`).
- Segments in `config/custom.js`:
  - `protected/favicons` -> `GET /favicons/*` (JWT cookie required)
  - `protected/user-avatars` -> `GET /user-avatars/*` (JWT cookie required)
  - `protected/background-images` -> `GET /background-images/*` (JWT cookie required)
  - `private/attachments` -> `GET /attachments/:id/download/:filename` and thumbnail route (checked against board/card permissions via `controllers/file-attachments/`).
- Storage quota tracked in `StorageUsage` and `UploadedFile` models (`STORAGE_LIMIT`).

## Notifications, Webhooks, & External Requests

- **Apprise notifications**: `api/helpers/utils/send-notifications.js` spawns Python `.venv` running `server/utils/send_notifications.py` with `apprise==1.9.7` (blocks local desktop schemas like `syslog`, `dbus`, `windows`).
- **Email (SMTP)**: `api/helpers/utils/make-smtp-transporter.js` and `send-email.js` via `nodemailer`. Configured via env vars (`SMTP_*`, which lock UI config) or DB `Config` table (editable by admins in UI).
- **Webhooks**: `api/helpers/utils/send-webhooks.js` sends HTTP POSTs for configured `Webhook` records using `undici` (respecting `OUTGOING_PROXY`).
- **Environment config**: See `server/.env.sample` and `server/config/custom.js`. Required vars: `BASE_URL`, `DATABASE_URL`, `SECRET_KEY`.
