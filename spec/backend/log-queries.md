# Log queries

- The app query is a loose index scan on `(app, ts, seq)`, because a `DISTINCT` reads each row of the index.
- The event query makes the JSON in PostgreSQL, and the server sends that text without a parse.
- The event query has a count of all the events that agree with the filters, and it reads a page with `OFFSET`. Thus each request reads all the events of the app that agree with the filters.
- A filter keeps an event when the text of the field contains the value, and the letter case must agree. The text of `ts` is `YYYY-MM-DD HH:MM:SS`.
- A filter field is a column, or `context.<key>` or `extra.<key>`, and that key can contain a dot.
- The filter values and the keys are bind params.
- Events with equal sort values are in `seq` sequence.
