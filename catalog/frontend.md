# Frontend

- The decision records a behaviour that the code does not show. 
- Update that row in the same change when you make a new decision, the entry moves, or you add or remove a feature. 
- When a code change would change the decision and you did not make that decision, stop and ask. Leave the decision as it is.

| path | description | decision |
| --- | --- | --- |
| `app/frontend/index.html` | App name | |
| `app/frontend/vite.config.ts` | Build and dev server | The build writes to `app/backend/frontend/dist`, because the server starts in `app/backend/` and reads `frontend/dist` from its working folder. |
| `app/frontend/src/index.tsx` | Page routes | The page does not use Logger. |
| `app/frontend/src/context.ts` | Version | The page reloads when `GET /version` returns a different version. |
| `app/frontend/src/component/Shell/` | Nav | |
| `app/frontend/src/style/tokens.css` | Design tokens | The page uses a warm ivory background, a clay accent, and serif headings. |
| `app/frontend/src/style/theme-dark.css` | Dark tokens | |
| `app/frontend/src/page/todo/` | TODO board | Each change replaces all the cards in the DB. |
| `app/frontend/src/util/report.ts` | Report path and report tree | In the tree, a node with a path is a file, and a node with an empty path is a folder. |
| `app/frontend/src/page/report/` | Report page | The page path is `/reports`. Each tab is a repo. A list shows each folder of the open repo with its `.html` files. A folder does not collapse. The page shows a report in an iframe, with its path in `/report-file/<repo>/`. The iframe has `sandbox="allow-same-origin allow-popups"`. It has `allow-same-origin` because the embedded browser blocks an iframe that does not have the origin of the page. It does not have `allow-scripts`, because the lint does not permit the two together. Thus a report does not run a script in the page. Open in a new tab shows the report with its scripts. The page selects the newest report of a repo. A Sync keeps the open repo and the open report when they still exist. The page reads the reports each time the user opens it, and it does not save them. |
| `app/frontend/src/util/log-event.ts` | Log cell text and filter fields | |
| `app/frontend/src/page/log/` | Logs page | The page path is `/logs`. Each tab is a log server. Each subtab is an app of the open log server. The page opens the first log server and its first app. The table shows one page of 100 events, newest first. Each column has a fixed width, and the table always shows the same columns. It does not show `id`. A click on a column name sorts by that column from the smallest value, and the next click reverses the sequence. `context` and `extra` do not sort. A filter on a field replaces the filter on the same field. A new sort, a new filter and a new app open page 1 and keep the sort and the filters. A Sync keeps the open log server, the open app and the open page when they still exist. The page does not keep the sort and the filters after a reload. The page does not save the events. |
