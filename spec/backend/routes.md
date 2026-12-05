# Routes

- `GET /health` returns `{"ok": true}`. `GET /version` returns the process version.
- A body that is not JSON returns 415. A JSON body without a necessary field returns 422.
- The 415 body, the 422 body, and the 400 body of a bad query are plain text from axum. They are not JSON.
- Each other `GET` returns a file from `app/backend/frontend/dist`, or `index.html` when that file is missing. A missing `app/backend/frontend/dist` returns 500.
- A request to `/api` that is not from the same origin returns 403.
