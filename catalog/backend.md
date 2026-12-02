# Backend

- The decision records a behaviour that the code does not show. 
- Update that row in the same change when you make a new decision, the entry moves, or you add or remove a feature. 
- When a code change would change the decision and you did not make that decision, stop and ask. Leave the decision as it is.

| path | description | decision |
| --- | --- | --- |
| `app/backend/src/main.rs` | Local HTTP server | The server does not log. Start the server in `app/backend/`, because the SPA folder `frontend/dist` is a path from the working folder. The frontend build writes that folder to `app/backend/frontend/dist`. |
| `app/backend/src/router.rs` | HTTP routes | `GET /health` returns `{"ok": true}`. `GET /version` returns the process version. A body that is not JSON returns 415. A JSON body without a necessary field returns 422. The 415 body, the 422 body and the 400 body of a bad query are plain text from axum. They are not JSON. Each other `GET` returns a file from `app/backend/frontend/dist`, or `index.html` when that file is missing. A missing `app/backend/frontend/dist` returns 500. |
| `app/backend/src/router/api.rs` | API checks | A request to `/api` that is not from the same origin returns 403. |
| `app/backend/src/router/api/todo/cards/` | TODO cards | The `PUT` replaces all the cards. A field that is not in `Lists` or `Card` is ignored. |
| `app/backend/src/db.rs` | Local DB | The DB is in `app/backend/data/`. |
| `app/backend/src/db/todo.rs` | TODO rows | A card is one row. Its position is its index in its section. The replace sends the lists as one JSON param, and SQLite splits it into the rows. |
| `app/backend/src/env.rs` | Env values and data paths | |
| `app/backend/src/config.rs` | Env reads | |

| `app/backend/src/router/api/report/repos/list.rs` | Report repos | |
| `app/backend/src/report.rs` | Report list | The reports are in `report/` of this repo, with the repo name `ian-toolkit`, and in `report/` of each project in `conf/projects.json`. That file is optional and local. It is a JSON object with one entry for each project: `"<name>": {"path": "~/..."}`. A project name can have a `/`. The toolkit only reads the reports of the projects. A repo with no `report/` folder is not in the list. A report is an `.html` file in a folder that is directly in `report/`, thus `report/*/*.html`. A file directly in `report/` and a file in a deeper folder are not reports. The path of a report is `<folder>/<file>`. The title is from the `<title>` in the first 4096 bytes of the file, or empty when no title is there. The files are in path sequence. The server gives the files in `/report-file/<repo>/`. It reads the paths in `conf/projects.json` for these file routes only when it starts. |
