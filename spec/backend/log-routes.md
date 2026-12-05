# Log routes

- `GET /log/servers` returns the names in the sequence of the file.
- `GET /log/apps` returns each app that has an event.
- `GET /log/events` returns `total` and one page of a maximum of 100 `events` of one app.
- The query of `GET /log/events` has `page` from 1, `sort`, `desc`, and `filters` as the JSON text of a list of `{field, value}`. `sort` is `ts`, `action`, `latency_ms`, `level`, or `error_message`.
- A server name that is not in the file, a bad page, a bad sort, and a bad filter return 400. A DB error returns 502.
