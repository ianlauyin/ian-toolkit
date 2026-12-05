# Log server DBs

- A log server is one entry in `conf/log-servers.json`: `"<name>": "env:<NAME>"`. That file is optional and local.
- `<NAME>` is a key in `.env` at the workspace root, and its value is the PostgreSQL URL of the DB of that log server. The server reads the value from the `.env` file, not from the process env.
- The server reads the two files only when it starts. A bad entry stays in the list, and a request for it returns 502 with the cause.
- The server connects to a DB at the first request for it, and keeps a maximum of 2 connections for each DB.
- The server only reads the table `logs`.
- An error message of the DB can show the DB user name. It does not show the URL.
