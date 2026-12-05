# App

The app has the page routes, the nav, and the app name.

- The build writes to `app/backend/frontend/dist`, because the server starts in `app/backend/` and reads `frontend/dist` from its working folder.
- The page does not use Logger.
- The page reloads when `GET /version` returns a different version.
