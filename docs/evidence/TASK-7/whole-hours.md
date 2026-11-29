# Evidence — TASK-7 whole-hours

- Revision: `b5bd348d1f28d2d3f9b8a76347b469af33d3cc3a`
- Ran: 2026-11-29 12:34 EET, macOS 27.2.1, Node v24.22.2
- Who ran it: Codex (GPT-6), at @Bondarenko199's request

## `npm test`

```text
> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /Users/h.bondarenko/Projects/2026-spd-ws1-homework-starter


 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  12:34:09
   Duration  291ms (tests 61%, import 22%, transform 12%, worker 5%)
```

Exit code: 0

## `npm run typecheck`

```text

> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit
```

Exit code: 0

## Not verified

- Hosted trace-gate workflow. The local gate uses the HW 1.1 merge commit `f5fee31` as its base
  because the local `origin/main` ref (`9dafe22`) predates that merge.
- Running dev server. The route tests call `POST /api/tasks` directly with an in-memory database.
