# PLANKA Agent Reference

Quick map of this repository for coding agents. Read this file first, then open only the topic doc you need.

## Repository Overview

- **Upstream base**: PLANKA v2.1.0 (Node.js >= 20 monorepo with `client/` and `server/`).
- **Fork branch**: `current-beast` (tracks custom UI, PWA, theming, and Docker changes on top of `v2.1.0`).
- **Frontend (`client/`)**: React 18, Vite 7, Redux, Redux-ORM, Redux-Saga, React Router 7, Semantic UI React, Gravity UI Markdown Editor, SCSS Modules, i18next, `sails.io.js` / `socket.io-client`.
- **Backend (`server/`)**: Sails.js 1.5, Waterline ORM + custom `Model.qm.*` query methods, PostgreSQL (`pg` + Knex migrations/seeds), JWT + `httpOnlyToken` cookie auth, API keys, OIDC, S3/local file storage, Python Apprise notifications, Nodemailer SMTP, webhooks.
- **Deployment**: Multi-stage `Dockerfile` (Node 22 + Python venv + Squid outgoing proxy), `docker-build.sh`, `docker-compose.yml`, Helm chart under `charts/planka/`.

## Reference Docs

| File | What It Covers |
| --- | --- |
| [airef/client.md](client.md) | Frontend layout, Redux/ORM/Saga data flow, sockets vs HTTP, components, styling & dark mode tokens, i18n, patches, tests |
| [airef/server.md](server.md) | Backend Sails architecture, auth hook, policies, controllers/helpers, `Model.qm.*`, Knex DB, sockets, file storage, notifications, build |
| [airef/domain-and-api.md](domain-and-api.md) | Entity hierarchy, permissions matrix, full `/api/*` route map, enums, and "files to touch" task recipes |
| [airef/fork-customizations.md](fork-customizations.md) | Intentional fork divergences from upstream v2.1.0 (do not accidentally revert) and current theming/dark-mode state |

## Top-Level Directory Map

```text
.
├── airef/                 # Agent reference docs and task rounds (e.g. round-1/)
├── client/                # Vite + React SPA
│   ├── public/            # Static assets, manifest.json, sw.js (PWA)
│   ├── patches/           # patch-package patches applied on npm install
│   ├── src/               # App source (see airef/client.md)
│   └── tests/acceptance/  # Cucumber + Playwright acceptance tests
├── server/                # Sails.js API + static SPA host
│   ├── api/               # controllers, helpers, hooks, models, policies, responses
│   ├── config/            # routes, policies, custom env config, http, sockets, locales
│   ├── db/                # Knex migrations, seeds, init.js, upgrade.js, create-admin-user.js
│   ├── patches/           # patch-package patches applied on npm install
│   ├── test/              # Mocha + Chai + Supertest tests
│   └── utils/             # Shared server utilities + send_notifications.py (Apprise)
├── charts/planka/         # Helm chart
├── Dockerfile             # 3-stage production build (server, client, final alpine image)
├── docker-build.sh        # Builds and pushes fork image to gitea.9914.us/xbigtk13x/planka
└── package.json           # Root workspace scripts + husky/lint-staged
```

## Common Commands

Run from repository root unless noted:

| Task | Command |
| --- | --- |
| Run dev server + client | `npm start` (server `:1337`, Vite client `:3000` proxying `/api` and `/socket.io`) |
| Build client | `npm run client:build` (outputs `client/dist/`; set `INDEX_FORMAT=ejs` for server EJS template) |
| Build server | `npm run server:build` (copies filtered files to `server/dist/` and generates `swagger.json`) |
| Lint all | `npm run lint` (`client:lint` uses Airbnb + Prettier; `server:lint` uses `airbnb-base` + Prettier with `--max-warnings=0`) |
| Run unit/integration tests | `npm test` (runs `server:test` Mocha and `client:test` Jest) |
| Run client Jest tests only | `npm run client:test` |
| Run server Mocha tests only | `npm run server:test` |
| Run client acceptance tests | `npm run test:acceptance --prefix client` (Cucumber + Playwright) |
| DB migrate & seed | `npm run server:db:init` (or `server:db:migrate` / `server:db:seed` separately) |
| Create admin user | `npm run server:db:create-admin-user` |
| Generate Swagger spec | `npm run server:swagger:generate` |
| Build & push fork Docker image | `./docker-build.sh` |

## Key Conventions & Gotchas

- **Linting**: Both `client` and `server` enforce ESLint + Prettier (`printWidth: 100`, `singleQuote: true`, `trailingComma: "all"`), hooked via `husky` + `lint-staged` on commit. Note that upstream files use semicolons and ESLint checks `client/src/**/*.{js,jsx}` and `server/**/*.js`.
- **Two transports on client**: Most API calls go over Sails WebSocket (`client/src/api/socket.js`) with URL prefix `/api`. File uploads (`FormData`) and auth cookie endpoints use `fetch` (`client/src/api/http.js`).
- **Subpath support**: Production builds with `INDEX_FORMAT=ejs` inject `window.BASE_PATH` into `index.ejs`. Client routes (`client/src/constants/Paths.js`), `sw.js` registration, and API/socket URLs all read `Config.BASE_PATH`.
- **Positioning**: Ordered entities (boards, lists, cards, labels, task lists, tasks, custom field groups/fields) use floating-point `position` spaced by `POSITION_GAP = 65536` (`server/constants.js` and `client/src/constants/Config.js`).
- **Patched dependencies**: Both `client/patches/` and `server/patches/` run `patch-package` in `postinstall`. Be careful when bumping patched libraries (`sails`, `waterline`, `skipper-disk`, `redux-orm`, `semantic-ui-react`, `sails.io.js`, `react-photoswipe-gallery`, `@gravity-ui/markdown-editor`, `@diplodoc/transform`, `react-mentions`).
