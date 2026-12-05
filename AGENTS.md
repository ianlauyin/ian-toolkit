# Ian's Work Center

Write all text in ASD-STE100 (Simplified Technical English).

## Debugging

When you fix a bug or find the cause of an error, give evidence for each claim.

## Secret

The secrets are in `.env` at the workspace root. The values in a `.env` file are secrets. Do not read the values. You can use the values in a command.

## Report

- Before you write a report, read `skills/report-style/skill.md` and use its templates.

# App

## Spec

- When you change the code or the design, update `spec/` in the same change.
- A spec file holds only the key design decisions, the behaviour, and the requirements. Read the code for the implementation details.

## Coding style

- Performance, efficiency, and simplicity are more important than strict correctness and defensive design. Tell me when there is a trade-off.
- Write only the comments that are necessary. A comment gives the intent or a behaviour that is not obvious.
- Write simple code. Do not add encapsulation or abstraction that is not necessary.

### frontend

- After a refactor:
  1. Go to `app/frontend/`.
  2. Run `pnpm format --write`.
  3. Run `pnpm check`. Correct all the errors that it shows.

### backend

- Use JSON for the request and the response. Use a different format only for a route that needs a body that is not JSON.
- Do not put a secret, a token, a query string, or an env value in a log message or an error message.
- After a refactor:
  1. Go to `app/backend/`.
  2. Run `cargo fmt`, `cargo test`, and `cargo clippy`. Correct all the errors that they show.
  3. Run `ian-lint be ..`. Correct all the errors that it shows.
