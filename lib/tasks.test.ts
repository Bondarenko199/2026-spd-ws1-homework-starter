import { beforeEach, describe, expect, it, vi } from "vitest";
import { openDb } from "./db";
import { createTask, listTasks, moveTask, RuleViolation } from "./tasks";
import { POST } from "../app/api/tasks/route";
import type { DatabaseSync } from "node:sqlite";

// TASK-7 route-level: partial mock of @/lib/db preserving openDb, overriding the
// named `db` export so POST /api/tasks writes to the in-memory test DB.
// vi.mock is hoisted to the top level; testDb is assigned in the route describe's beforeEach.
let testDb: DatabaseSync;

vi.mock("@/lib/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db")>();
  return { ...actual, db: () => testDb };
});

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

describe("tasks", () => {
  it("creates a task in todo", () => {
    const t = createTask(db, { title: "Write the team agreement", estimateHours: 2 });
    expect(t.status).toBe("todo");
    expect(listTasks(db)).toHaveLength(1);
  });

  it("rejects an empty title", () => {
    expect(() => createTask(db, { title: "  " })).toThrow(RuleViolation);
  });

  it("follows todo → doing → done and keeps done final", () => {
    const t = createTask(db, { title: "Add a hook" });
    moveTask(db, t.id, "doing");
    moveTask(db, t.id, "done");
    expect(() => moveTask(db, t.id, "todo")).toThrow(RuleViolation);
  });

  it("does not skip doing", () => {
    const t = createTask(db, { title: "Path rule" });
    expect(() => moveTask(db, t.id, "done")).toThrow(RuleViolation);
  });

  it("rejects a fractional estimateHours (1.5)", () => {
    expect(() => createTask(db, { title: "Fractional", estimateHours: 1.5 })).toThrow(
      "estimateHours must be a whole number 1..40",
    );
    expect(listTasks(db)).toHaveLength(0);
  });

  // TASK-7 whole-hour estimate matrix (spec/docs/specs/TASK-7.md decision table).
  // Message equality is asserted (toThrow with the exact message), not just the
  // error class, and "nothing stored" is checked via listTasks on every rejection.
  const MESSAGE = "estimateHours must be a whole number 1..40";

  it.each([1, 40])("accepts estimateHours: %s (whole-hour boundary)", (h) => {
    const t = createTask(db, { title: "Boundary", estimateHours: h as number });
    expect(t.estimateHours).toBe(h);
    expect(listTasks(db)).toHaveLength(1);
  });

  it.each([0, 41, 1.5, "3", "abc", true, NaN, Infinity, null])(
    "rejects estimateHours: %s with the exact message; nothing stored",
    (h) => {
      expect(() =>
        createTask(db, { title: "Rejected", estimateHours: h as unknown as number }),
      ).toThrow(MESSAGE);
      expect(listTasks(db)).toHaveLength(0);
    },
  );

  it("accepts an omitted estimateHours and stores null", () => {
    const t = createTask(db, { title: "No estimate" });
    expect(t.estimateHours).toBeNull();
    expect(listTasks(db)).toHaveLength(1);
  });
});

// TASK-7 route-level: POST /api/tasks maps RuleViolation to 422 and success to 201.
describe("POST /api/tasks estimateHours", () => {
  beforeEach(() => {
    testDb = openDb(":memory:");
  });

  const post = (body: unknown) =>
    POST(new Request("http://localhost/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }));

  it("returns 201 for a valid whole estimate", async () => {
    const res = await post({ title: "Route ok", estimateHours: 3 });
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ title: "Route ok", estimateHours: 3 });
  });

  it("returns 422 with the exact error for estimateHours: 1.5", async () => {
    const res = await post({ title: "Route fractional", estimateHours: 1.5 });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "estimateHours must be a whole number 1..40" });
  });

  it("returns 422 with the exact error for JSON null", async () => {
    const res = await post({ title: "Route null", estimateHours: null });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "estimateHours must be a whole number 1..40" });
  });

  it("returns 201 and stores null when estimateHours is omitted", async () => {
    const res = await post({ title: "Route omitted" });
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ title: "Route omitted", estimateHours: null });
  });
});
