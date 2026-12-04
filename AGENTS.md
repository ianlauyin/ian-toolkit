# Ian's Agentic Center

Write all text in ASD-STE100 (Simplified Technical English).

## Debugging

When you fix a bug or find the cause of an error, give evidence for each claim.

## Secret

The secrets are in `.env` at the workspace root. The values in a `.env` file are secrets. Do not read the values. You can use the values in a command.

## Report

- Write all reports in HTML.
- Put each report at `report/<topic>/<name>.html`, in this repo or in the repo that the report is about.
- Always write a Code Change Report after a code change.
- Code Change Report include changed scope, for each code changed, give before and after, reason for that code change, and what is the side effect of the code changed.
- for ui changes, include snapshots for comparing
- Debug/Analysis Report include all possible cause, related code, potential fix.

# App

Before you read or change a file in `app/backend/`, read `catalog/backend.md`.
Before you read or change a file in `app/frontend/`, read `catalog/frontend.md`.

## Coding style

- Always value performance/efficiency/simplicity over strict correctness/defensive design, let me know if there is any trade off to make.
- Keep comments minimal and focused on intent or non-obvious behaviour
- Prefer straightforward code over unnecessary encapsulation and abstraction

### frontend

- After a refactor:
  1. cd to `app/frontend/`.
  2. Run `pnpm format --write`.
  3. Run `pnpm check`, fix all the errors that it shows.

### backend

- Use JSON for the request and the response. Use a different format only for a route that needs a body that is not JSON.
- Do not put a secret, a token, a query string or an env value in a log message or an error message.
- After a refactor:
  1. cd to `app/backend/`.
  2. Run `cargo fmt`, `cargo test` and `cargo clippy`, fix all the errors that they show.
  3. Run `ian-lint be ..`, fix all the errors that it shows.
