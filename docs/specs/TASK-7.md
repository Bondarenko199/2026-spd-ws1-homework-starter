# Spec — TASK-7: whole-hour estimates

Approved by: @Bondarenko199, 2026-11-29

Ticket: `docs/tickets/TASK-7.md` (`lib/tasks.ts`, `POST /api/tasks`).

## Problem

`estimateHours` is validated only by range (`< 1 || > 40`), so non-numeric and non-whole values
slip through: SQLite stores fractional values like `1.5` as-is and coerces wrong-typed values
(`"3"`, `"abc"`, `true`, `NaN`) into arbitrary numbers — `"abc"` and `NaN` land as `NULL`,
`"3"` as `3`. The API answers 201 with silently wrong data instead of a 422, so the client
cannot tell the write failed. Accepts only whole numbers 1..40, explicitly typed, with a
single 422 message.

## Acceptance criteria (from the ticket)

1. `estimateHours: 1` and `40` are accepted; `0`, `41`, `1.5`, `"3"`, `"abc"` are rejected.
2. `POST /api/tasks` returns 422 for rejected values and 201 for accepted ones.
3. A POST without `estimateHours` still works and stores `estimateHours: null`.
4. Every rejection case in (1) is covered in `lib/tasks.test.ts`.

## Decision table

| Input | Behavior | Rationale |
|---|---|---|
| `1`, `40` | accepted | boundary is inclusive |
| `0`, `41`, `1.5` | 422 | outside range / not whole |
| `"3"`, `"abc"`, `true` | 422 | not a number — no coercion (fixes the bug class) |
| `NaN`, `Infinity` | 422 | not whole numbers |
| field omitted | accepted, `estimateHours: null` | unchanged current behavior |
| JSON `null` | **422** | user decision #2 (revised 2026-11-29): full literal compliance with ticket AC1 — the field is *present* and not a whole number 1..40, so "anything else is a validation error" applies. Matches current behavior; no contract change. |

Exact rejection message (single source of truth, asserted in tests):
`estimateHours must be a whole number 1..40`.

## Non-goals

- No DB migration.
- No UI change.
- No change to title rules or status transitions.
- No change to the route's 422 mapping (`app/api/tasks/route.ts` stays untouched).

## Test list (criterion → test, all in `lib/tasks.test.ts` unless noted)

| Test | Criterion |
|---|---|
| accepts `estimateHours: 1` (whole-hour boundary low) | AC1, AC2 |
| accepts `estimateHours: 40` (whole-hour boundary high) | AC1, AC2 |
| rejects `estimateHours: 0` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: 41` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: 1.5` with the exact message; nothing stored (regression test) | AC1, AC2, AC4 |
| rejects `estimateHours: "3"` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: "abc"` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: true` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: NaN` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects `estimateHours: Infinity` with the exact message; nothing stored | AC1, AC2, AC4 |
| rejects JSON `null` with the exact message; nothing stored (decision #2) | AC1, AC2, AC4 |
| omits `estimateHours` → accepted, stored `null` | AC3 |
| route-level: `POST /api/tasks` 201 on accepted value, 422 + exact error on `1.5` and `null` | AC2 |

Rejected cases assert message equality (`toThrow("estimateHours must be a whole number 1..40")`)
plus a `listTasks` "nothing stored" check.
