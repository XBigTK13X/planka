# Client Architecture (`client/`)

## Stack & Entry Points

- **Bundler**: Vite (`client/vite.config.js`), dev port `3000`, proxies `/api` and `/socket.io` (WS) to `http://localhost:1337`.
- **HTML shell**: `client/index.html` runs a synchronous pre-paint script to set `document.documentElement.dataset.theme` from `localStorage['planka-theme']`, then loads `/src/index.js`.
- **Bootstrap**: `client/src/index.js` initializes i18n (`./i18n`), mounts `<Root store={store} history={history} />`, and registers `${Config.BASE_PATH}/sw.js` for PWA support.
- **Root & Routes**: `client/src/components/common/Root.jsx` wraps the app in Redux `<Provider>`, `<ReduxRouter>`, `<AppThemeProvider>`, Gravity UI `<ThemeProvider theme={theme}>`, and `<ToasterProvider>`.
  - Routes (`client/src/constants/Paths.js`): `/login`, `/oidc-callback` -> `<Login />`; `/`, `/projects/:id`, `/boards/:id`, `/cards/:id` -> `<Core />`; `*` -> `<GhostError />`.
- **Main layout**: `client/src/components/common/Core/Core.jsx` renders:
  - `<Toaster />`, `<ProjectBackground />` (when project has a background)
  - `<Fixed />` (`Header`, `Favorites`, `HomeActions` or `Project` + `BoardActions`)
  - `<Static />` (`Home`, `Board`, `GhostError`, or empty-board prompt)
  - Active global modal via `ModalTypes` (`AdministrationModal`, `AboutModal`, `UserSettingsModal`, `AddProjectModal`).

## Source Directory Map (`client/src/`)

| Directory | Purpose |
| --- | --- |
| `actions/` | Plain Redux action creators dispatched by sagas (optimistic, `__SUCCESS`, `__FAILURE`, `_HANDLE`) |
| `api/` | Transport layer: `socket.js` (Sails WS), `http.js` (FormData fetch), plus one module per resource |
| `components/` | Feature-grouped React components (22 domain folders) |
| `configs/` | Markdown editor plugins (`markdown-plugins/link.js`, `mention.js`) |
| `constants/` | `ActionTypes.js`, `EntryActionTypes.js`, `Enums.js`, `Paths.js`, `Config.js`, `ModalTypes.js`, `ErrorCodes.js`, colors/icons/webhooks |
| `contexts/` | `BoardShortcutsContext`, `ClosableContext`, `ThemeContext` (`AppThemeProvider`) |
| `entry-actions/` | Action creators dispatched by React components to trigger sagas |
| `hooks/` | Custom app hooks (`useTheme`, `useSteps`, `useForm`, `useField`, `useModal`, `useClosable`, `useClosableModal`, `usePopupInClosableContext`, `useEscapeInterceptor`, `useNestedRef`) |
| `lib/` | Internal reusable UI/infra: `custom-ui` (`Input`, `Popup`, `Masonry`, `FilePicker`), `popup` (`usePopup`, `closePopup`), `hooks` (`useClickAwayListener`, `useToggle`, `useTransitioning`, etc.), `redux-router`, `syntax-highlighter` |
| `locales/` | 37 locales; `en-US` is embedded fallback, others lazy-loaded by `i18n.loadCoreLocale()` |
| `models/` | 21 Redux-ORM model classes extending `BaseModel` (registered in `orm.js`) |
| `reducers/` | Root reducer combining `router`, `socket`, `orm`, `common`, `auth`, `core`, `ui/*` |
| `sagas/` | `login/` saga (unauthenticated) and `core/` saga (authenticated: `watchers/`, `services/`, `requests/`, `request.js`) |
| `selectors/` | Memoized `reselect` + `redux-orm` selectors (one file per domain, re-exported in `selectors/index.js`) |
| `utils/` | Pure helpers (`theme.js`, `local-id.js`, `record-helpers.js`, `mentions.js`, `stopwatch.js`, `parse-dnd-id.js`, `access-token-storage.js`, etc.) |

## State & Data Flow Pattern

Every mutation follows a strict unidirectional pipeline:

1. **Component** dispatches an entry action from `client/src/entry-actions/<domain>.js` (`EntryActionTypes.*`).
2. **Watcher** in `client/src/sagas/core/watchers/<domain>.js` listens for `EntryActionTypes.*` and invokes a service generator.
3. **Service** in `client/src/sagas/core/services/<domain>.js`:
   - Optionally creates a temporary ID with `createLocalId()` (`client/src/utils/local-id.js`) and dispatches an optimistic action (`actions.createX(...)`).
   - Calls the backend through `yield call(request, api.<fn>, ...)` (`client/src/sagas/core/request.js`), which serializes requests via `lastRequestTask`, attaches `Authorization: Bearer <accessToken>`, and triggers `entryActions.logout(false)` on `ErrorCodes.UNAUTHORIZED`.
   - Dispatches `actions.<op>.success(...)` or `actions.<op>.failure(...)`.
4. **ORM Model / Reducers** handle `ActionTypes.*`:
   - Normalized entities live in `state.orm` via `redux-orm` (`client/src/orm.js`). Each model in `client/src/models/<Model>.js` implements `static reducer({ type, payload }, Model)` to upsert/update/delete records and manage many-to-many relations.
   - Non-ORM state lives in `reducers/auth.js`, `reducers/common.js`, `reducers/core.js`, `reducers/socket.js`, `reducers/router.js`, and `reducers/ui/` (`authenticate-form`, `project-create-form`, `smtp-test-state`, `user-create-form`).
5. **Selectors** in `client/src/selectors/<domain>.js` read from `state.orm` / UI slices via `createSelector` and `orm.createSelector`.

### Realtime Socket Updates

- `client/src/sagas/core/index.js` runs all watchers, calls `socket.connect()`, and forks `services.initializeCore`.
- `client/src/sagas/core/watchers/socket.js` wraps every Sails socket event (`cardCreate`, `cardUpdate`, `listUpdate`, `boardUpdate`, `commentCreate`, `actionCreate`, `notificationCreate`, `logout`, `disconnect`, `reconnect`, etc.) in a `redux-saga` `eventChannel`.
- Incoming socket events dispatch `entryActions.handle*` -> services -> `ActionTypes.*_HANDLE` -> ORM model reducers.
- Some socket payloads pass through transformers in `client/src/api/` (e.g., `api.makeHandleCardUpdate`) to convert ISO date strings into `Date` objects.

### Transports (`api/socket.js` vs `api/http.js`)

- `socket.get/post/put/patch/delete` sends virtual requests to `/api<url>` over Socket.IO. Used by almost all CRUD endpoints so Sails automatically knows `this.req` (socket room joins on `GET /api/boards/:id` and `GET /api/users/me`, and excluding sender on `sails.sockets.broadcast(..., inputs.request)`).
- `http.get/post/delete` uses `fetch` with `FormData` and `credentials: 'include'`. Used for file uploads (attachments, avatars, background images, Trello imports) and login/cookie flows.

## UI Components & Patterns

- **Component folders (`client/src/components/`)**:
  `activities`, `attachments`, `base-custom-field-groups`, `board-memberships`, `boards`, `cards`, `comments`, `common`, `custom-field-groups`, `custom-fields`, `custom-field-values`, `labels`, `lists`, `notification-services`, `notifications`, `project-managers`, `projects`, `task-lists`, `tasks` (inside `task-lists`), `users`, `webhooks`.
- **Popups & multi-step menus**: Components named `*Step` are meant to render inside `usePopup(SomeStep, options)` (`client/src/lib/popup/use-popup.jsx`, built on Semantic UI `Popup` + `ResizeObserver`). Multi-step popups use `useSteps` (`client/src/hooks/use-steps.js`) and `<Popup.Header onBack={...}>` / `<Popup.Content>` from `client/src/lib/custom-ui`.
- **Closable / Escape coordination**: Modals and nested popups coordinate outside-click and Escape handling via `ClosableContext`, `useClosable`, `useClosableModal`, `usePopupInClosableContext`, and `useEscapeInterceptor`.
- **Drag and drop**: `react-beautiful-dnd` with `DroppableTypes` (`client/src/constants/DroppableTypes.js`) and `parse-dnd-id.js`.
- **Markdown**: `@gravity-ui/markdown-editor` wrapped in `components/common/MarkdownEditor`, `EditMarkdown`, `ExpandableMarkdown`, with custom link/mention plugins in `client/src/configs/markdown-plugins/`.
- **Image gallery / CSV / Code**: PhotoSwipe (`react-photoswipe-gallery`), PapaParse (`CsvViewer`), `highlight.js` + custom languages in `client/src/lib/syntax-highlighter/`.

## Styling & Theme System

Styles are loaded in `client/src/components/common/Root.jsx` in this order:
1. Third-party CSS (`react-datepicker`, `photoswipe`, `@gravity-ui/uikit`)
2. `client/src/lib/custom-ui/styles.css` (Semantic UI base + custom UI styles)
3. `client/src/semantic-dark.scss` (dark mode overrides for Semantic UI components under `[data-theme='dark']`)
4. `client/src/theme.scss` (all CSS custom properties for `:root, [data-theme='light']` and `[data-theme='dark']`)
5. `client/src/styles.module.scss` (global styles & third-party widget overrides)
6. Per-component `*.module.scss` / `*.module.css` files.

### Theme Architecture
- **Tokens**: Defined in `client/src/theme.scss` using `--color-*` variables (`--color-bg-*`, `--color-text-*`, `--color-border*`, `--color-shadow-*`, `--color-accent*`, `--color-danger*`, `--color-status-*`, `--color-scrollbar-*`). Always use these tokens in component stylesheets instead of hardcoding light/dark hex colors.
- **State & persistence**: `client/src/utils/theme.js` (`THEME_STORAGE_KEY = 'planka-theme'`, `Themes = { LIGHT, DARK }`), `client/src/contexts/ThemeContext.js` (`AppThemeProvider`), and `client/src/hooks/use-theme.js` (`useTheme()`).
- **Toggle**: Located at the far right of `client/src/components/common/Header/Header.jsx`.
- **Gravity UI sync**: `Root.jsx` passes `theme` from `useTheme()` directly into Gravity UI's `<ThemeProvider theme={theme}>`.

## Internationalization (i18n)

- Configured in `client/src/i18n.js` (`FALLBACK_LANGUAGE = 'en-US'`).
- Add new UI strings to `client/src/locales/en-US/core.js` (and `login.js` if on login screen). Other locales in `client/src/locales/<lang>/` are loaded dynamically via `i18n.loadCoreLocale()`.
- `i18n.js` also synchronizes `date-fns` / `react-datepicker`, `javascript-time-ago`, and `@gravity-ui/markdown-editor` locales on `languageChanged`.

## Testing & Patches

- **Unit tests**: Jest (`babel-jest`), co-located `*.test.js` files (e.g. `client/src/utils/local-id.test.js`, `client/src/utils/theme.test.js`). Run with `npm run client:test`.
- **Acceptance tests**: `client/tests/acceptance/` (Cucumber + Playwright).
- **Patches**: `client/patches/` contains `patch-package` diffs for `@diplodoc/transform`, `@gravity-ui/markdown-editor`, `react-mentions`, `react-photoswipe-gallery`, `redux-orm`, `sails.io.js`, and `semantic-ui-react`.
