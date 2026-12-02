# Evidence — TASK-7 whole-hours

- Revision: `4bafcbfa8f5b21f895a207818a2eaddf891e9c4f`
- Ran: 2026-11-29 13:13 EET, macOS 27.2.1, Node v24.22.2
- Who ran it: Codex (GPT-6), at @Bondarenko199's request
- Checkout: clean snapshot of the recorded commit using the locally installed dependencies.

## `npm test`

```text

> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /private/var/folders/p0/d3vpy9gd6z180t95yztdv2300000gp/T/task7-verification-u4ofn0ul


 Test Files  1 passed (1)
      Tests  20 passed (20)
   Start at  13:13:28
   Duration  355ms (tests 42%, transform 40%, import 14%, worker 3%)
```

Exit code: 0

## `npm run typecheck`

```text

> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit
```

Exit code: 0

## Not verified

- Hosted trace-gate workflow. CI runs when the PR is opened and updated.
- Running dev server. The route tests call `POST /api/tasks` directly with an in-memory database.
