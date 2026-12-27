# Fork Customizations (`current-beast`)

This repository is a personal fork of PLANKA `v2.1.0` on branch `current-beast`. Be careful not to overwrite or "restore" these intentional customizations when editing nearby files.

## Committed Fork Changes (`v2.1.0..HEAD`)

1. **Inline Disconnected Indicator & Search Bar Placement (`48d0f3f8`)**
   - `client/src/components/common/Core/Core.jsx`: Removed the large bottom disconnected toast when `isSocketDisconnected` is true (branch intentionally left empty).
   - `client/src/components/boards/BoardActions/BoardActions.jsx`: Renders a compact `DISCONNECTED` indicator in the board actions bar when `isSocketDisconnected` is true, and places `<BoardMemberships />` on the right side after `<RightSide />`.
   - `client/src/components/boards/BoardActions/Filters.jsx`: Moves the card search `<Input />` to the front of the filter bar (before members and labels).

2. **Simplified Card UI (`c9346a71`, `662bc603`)**
   - `client/src/components/cards/CardActionsStep/CardActionsStep.jsx`: Removed unused quick-action menu items (members, due date, stopwatch) from the card actions popup.
   - `client/src/components/cards/CardModal/ProjectContent.jsx` and `StoryContent.jsx`: Removed unused sidebar buttons (members, due date, stopwatch, custom field group creation where removed) and reordered remaining actions (`TaskList`, `Attachment`, `Labels`).
   - `client/src/components/cards/Card/Card.jsx` & `Card.module.scss`: Adjusted card layout/styles from upstream.

3. **List Card Counts & Add-Card Controls (`662bc603`, `34ec5e87`)**
   - `client/src/components/lists/List/List.jsx` and `client/src/locales/en-US/core.js`: Displays card counts on lists and removes duplicate top/bottom add-card buttons when a list has no cards.

4. **Chrome Android PWA Installability (`b784edf6`)**
   - `client/public/manifest.json`, `client/public/logo192.png`, `client/public/sw.js`, `client/index.html`, `client/src/index.js`: Adds a service worker (`sw.js`) registered against `Config.BASE_PATH`, updated icons, and `crossorigin="use-credentials"` on the manifest link.
   - `server/config/http.js`: Serves `/manifest.json` with `Content-Type: application/manifest+json; charset=utf-8` and `Cache-Control: no-cache`, and serves `/sw.js` with `Cache-Control: no-cache`.

5. **Docker Build & Image Registry (`48d0f3f8`, `c9346a71`, `34ec5e87`)**
   - `docker-build.sh`: Builds and pushes the production image to `gitea.9914.us/xbigtk13x/planka`.
   - `Dockerfile`: Adjusted build steps for this fork.

## Active Work: Dark Mode & CSS Tokenization (`airef/round-1/`)

Uncommitted work in the working tree implements full light/dark theming across the client:
- **Foundation**: `client/src/utils/theme.js` (+ `theme.test.js`), `client/src/contexts/ThemeContext.js`, `client/src/hooks/use-theme.js`, pre-paint `<script>` in `client/index.html`.
- **Tokens & Overrides**: `client/src/theme.scss` (`--color-*` variables for light and dark), `client/src/semantic-dark.scss` (Semantic UI dark overrides), `client/src/styles.module.scss` (global/widget theming), `client/src/lib/popup/Popup.module.css`, `client/src/lib/custom-ui/components/Popup/PopupHeader.module.css`.
- **Toggle**: Far-right sun/moon button in `client/src/components/common/Header/Header.jsx` with labels in `client/src/locales/en-US/core.js`.
- **Component SCSS**: All component `*.module.scss` files tokenized to consume `var(--color-*)` tokens.
- **Task breakdown**: See `airef/round-1/prompt.txt`, `airef/round-1/prompt/`, and `airef/round-1/task/`.
