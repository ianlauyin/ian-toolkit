# Backend

- The decision records a behaviour that the code does not show. 
- Update that row in the same change when you make a new decision, the entry moves, or you add or remove a feature. 
- When a code change would change the decision and you did not make that decision, stop and ask. Leave the decision as it is.

| path | description | decision |
| --- | --- | --- |
| `app/backend/src/main.rs` | Local HTTP server | The server does not log. Start the server in `app/backend/`, because the SPA folder `frontend/dist` is a path from the working folder. The frontend build writes that folder to `app/backend/frontend/dist`. |
| `app/backend/src/router.rs` | HTTP routes | `GET /health` returns `{"ok": true}`. `GET /version` returns the process version. A body that is not JSON returns 415. A JSON body without a necessary field returns 422. The 415 body, the 422 body and the 400 body of a bad query are plain text from axum. They are not JSON. Each other `GET` returns a file from `app/backend/frontend/dist`, or `index.html` when that file is missing. A missing `app/backend/frontend/dist` returns 500. |
| `app/backend/src/router/api.rs` | API checks | A request to `/api` that is not from the same origin returns 403. |
| `app/backend/src/router/api/page/` | Saved page data | Each variant of `SaveRequest` is one page, and its name is the page name. A save accepts only a page name that has a model. A different name returns 422. A save drops each field that is not in the model. A load returns the stored JSON and does not check it against the model, because an old save can have a different shape and the frontend converts it. |
| `app/backend/src/model/` | One model for the data of each page | |
| `app/backend/src/env.rs` | Env values and data paths | |

