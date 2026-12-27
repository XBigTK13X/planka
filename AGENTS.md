# Agent Guide

Before scanning or grepping the codebase, read the architecture and repo reference docs under `airef/`.

## Start Here

- **[airef/README.md](airef/README.md)**: Repo overview, directory map, dev/build/lint/test/DB commands, and core conventions.
- **[airef/client.md](airef/client.md)**: Frontend architecture (`client/`), Redux/Redux-ORM/Redux-Saga pipeline, socket vs HTTP API, UI/popup patterns, dark mode CSS tokens, i18n, and tests.
- **[airef/server.md](airef/server.md)**: Backend architecture (`server/`), Sails.js request/auth lifecycle, policies, controllers/helpers, `Model.qm.*` query methods, Knex migrations, custom hooks, WebSocket rooms, and integrations.
- **[airef/domain-and-api.md](airef/domain-and-api.md)**: Data model hierarchy, roles and permissions, full `/api/*` route map, enums, and "files to touch" recipes for common changes.
- **[airef/fork-customizations.md](airef/fork-customizations.md)**: Intentional `current-beast` fork changes over upstream PLANKA v2.1.0 and current theming work. Read before modifying UI, PWA, or Docker files so fork behavior is not accidentally reverted.

## Working Rules

- Consult the relevant `airef/*.md` file first, then open only the specific source files needed for your task.
- Use CSS custom properties from `client/src/theme.scss` (`--color-*`) instead of hardcoded light/dark hex colors in component styles.
- Validate changes with `npm run client:lint`, `npm run server:lint`, `npm test`, and `npm run client:build` as applicable.
- Keep `airef/` docs up to date when introducing architectural changes, new routes, models, or fork customizations.
