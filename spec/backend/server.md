# Server

The backend is a local HTTP server. It reads the env values and has the data paths.

- The server does not log.
- Start the server in `app/backend/`, because the SPA folder `frontend/dist` is a path from the working folder. The frontend build writes that folder to `app/backend/frontend/dist`.
- The DB is in `app/backend/data/`.
