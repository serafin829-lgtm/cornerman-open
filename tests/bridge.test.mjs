import test from "node:test";
import assert from "node:assert/strict";

// In-memory localStorage shared by the "page" and the "bridge" (worst case: same storage partition).
const store = new Map();
globalThis.localStorage = {
  getItem: k => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k),
  clear: () => store.clear()
};

const { CornerManApp } = await import("../app.js");
const { registerActions } = await import("../bridge/bridge-actions.js");
const actions = {};
registerActions({ register: a => { actions[a.name] = a; } });

test("B1. bridge get_studio_state exposes only ok, studio and sessions (no visitor data)", () => {
  const page = new CornerManApp();
  const r = page.reserveSession({ sessionId: "mon-jab-lab", athleteName: "Private Person", experienceLevel: "beginner", scheduleVersion: page.versionGuard.current });
  assert.equal(r.ok, true);
  const state = actions.get_studio_state.execute({});
  assert.deepEqual(Object.keys(state).sort(), ["ok", "sessions", "studio"]);
  const json = JSON.stringify(state);
  assert.ok(!json.includes("Private Person"));
  assert.ok(!json.includes(r.reservationCode));
});

test("B2. bridge actions never read or overwrite the visitor's saved reservations", () => {
  const page = new CornerManApp();
  const before = page.reservations.length;
  const r = page.reserveSession({ sessionId: "tue-footwork-angles", athleteName: "Later Booking", experienceLevel: "intermediate", scheduleVersion: page.versionGuard.current });
  assert.equal(r.ok, true);
  const snapshot = store.get("cornerman_open_state_v2");
  actions.calculate_gear_and_hydration.execute({ bodyWeightKg: 70, trainingType: "bag", sessionMinutes: 60 });
  actions.filter_sessions.execute({ level: "all" });
  actions.get_studio_state.execute({});
  assert.equal(store.get("cornerman_open_state_v2"), snapshot);
  const reloaded = new CornerManApp();
  assert.equal(reloaded.reservations.length, before + 1);
});
