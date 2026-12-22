import test from "node:test";
import assert from "node:assert/strict";
import { CornerManApp, escapeHtml } from "../app.js";

test("1. XSS escaping neutralizes HTML/script payloads", () => {
  const payload = '<img src=x onerror="window.__xss=1">';
  const escaped = escapeHtml(payload);
  assert.ok(!escaped.includes("<img"));
  assert.ok(escaped.includes("&lt;img"));
});

test("2. getStudioState & filterSessions work and reject invalid levels", () => {
  const app = new CornerManApp();
  const state = app.getStudioState();
  assert.equal(state.ok, true);
  assert.equal(state.sessions.length, 6);
  const bad = app.filterSessions({ level: "godmode" });
  assert.equal(bad.ok, false);
});

test("3. Competition glove rules (World Boxing amateur & ABC pro) and fluid caps", () => {
  const app = new CornerManApp();
  // World Boxing amateur: <=65 kg -> 10 oz, >65 kg -> 12 oz
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 65, trainingType: "competition_amateur", sessionMinutes: 60 }).gloveOz, 10);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 70, trainingType: "competition_amateur", sessionMinutes: 60 }).gloveOz, 12);
  // ABC pro: <=66.7 kg (147 lb) -> 8 oz, >66.7 kg -> 10 oz
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 66.5, trainingType: "competition_pro", sessionMinutes: 60 }).gloveOz, 8);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 70, trainingType: "competition_pro", sessionMinutes: 60 }).gloveOz, 10);
  // Prudent hydration cap at upper valid bounds (140 kg, 120 min, sparring) <= 3500 mL
  const heavy = app.calculateGearAndHydration({ bodyWeightKg: 140, trainingType: "sparring", sessionMinutes: 120 });
  assert.equal(heavy.ok, true);
  assert.ok(heavy.hydration.totalMl <= 3500);
  assert.ok(heavy.disclaimer.toLowerCase().includes("not medical"));
});

test("4. Strict calculator validation rejects negative loss, text, NaN, and 0 minutes", () => {
  const app = new CornerManApp();
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 78, trainingType: "bag", sessionMinutes: 0 }).ok, false);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 78, trainingType: "bag", sessionMinutes: 60, targetWeeklyLossKg: -5 }).ok, false);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 78, trainingType: "bag", sessionMinutes: 60, targetWeeklyLossKg: "abc" }).ok, false);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 160, trainingType: "sparring", sessionMinutes: 180 }).ok, false);
  const unsafe = app.calculateGearAndHydration({ bodyWeightKg: 78, trainingType: "bag", sessionMinutes: 60, targetWeeklyLossKg: 6 });
  assert.equal(unsafe.ok, false);
  assert.equal(unsafe.safetyRefusal, true);
});

test("5. Primary Focus genuinely changes weekly plan schedule", () => {
  const app = new CornerManApp();
  const fw = app.buildWeeklyPlan({ experienceLevel: "intermediate", daysPerWeek: 4, focus: "footwork" });
  const sp = app.buildWeeklyPlan({ experienceLevel: "intermediate", daysPerWeek: 4, focus: "sparring" });
  assert.equal(fw.ok, true);
  assert.equal(sp.ok, true);
  assert.notEqual(fw.schedule[0].sessionTitle, sp.schedule[0].sessionTitle);
  assert.notEqual(fw.schedule[0].drills, sp.schedule[0].drills);
});

test("6. Reservations block duplicates, reject invalid API level, enforce sparring safety & version lock", () => {
  const app = new CornerManApp();
  // Invalid level via API
  assert.equal(app.reserveSession({ sessionId: "mon-jab-lab", athleteName: "Alex", experienceLevel: "godmode", scheduleVersion: 1 }).ok, false);
  // Beginner blocked from sparring
  assert.equal(app.reserveSession({ sessionId: "thu-controlled-sparring", athleteName: "Alex", experienceLevel: "beginner", scheduleVersion: 1 }).ok, false);
  // Valid booking
  const b1 = app.reserveSession({ sessionId: "mon-jab-lab", athleteName: "Alex Rivera", experienceLevel: "beginner", scheduleVersion: 1 });
  assert.equal(b1.ok, true);
  assert.equal(b1.scheduleVersion, 2);
  // Duplicate booking blocked (case-insensitive)
  const dup = app.reserveSession({ sessionId: "mon-jab-lab", athleteName: "alex rivera", experienceLevel: "beginner", scheduleVersion: 2 });
  assert.equal(dup.ok, false);
  assert.match(dup.reason, /already has an active/i);
  // Stale version blocked
  const stale = app.reserveSession({ sessionId: "tue-footwork-angles", athleteName: "Sam", experienceLevel: "intermediate", scheduleVersion: 1 });
  assert.equal(stale.ok, false);
  // Cancel works
  const c1 = app.cancelReservation({ reservationCode: b1.reservationCode, scheduleVersion: 2 });
  assert.equal(c1.ok, true);
  assert.equal(c1.scheduleVersion, 3);
});

test("7. Amateur glove category: women/U17 always 10 oz; missing category labelled Elite/U19 men", () => {
  const app = new CornerManApp();
  const w = app.calculateGearAndHydration({ bodyWeightKg: 75, trainingType: "competition_amateur", sessionMinutes: 60, gloveCategory: "women_or_u17" });
  assert.equal(w.gloveOz, 10);
  assert.equal(w.gloveCategory, "Women / U17");
  const m = app.calculateGearAndHydration({ bodyWeightKg: 75, trainingType: "competition_amateur", sessionMinutes: 60, gloveCategory: "elite_u19_men" });
  assert.equal(m.gloveOz, 12);
  const none = app.calculateGearAndHydration({ bodyWeightKg: 75, trainingType: "competition_amateur", sessionMinutes: 60 });
  assert.equal(none.gloveOz, 12);
  assert.match(none.gloveCategory, /^Elite\/U19 men/);
  assert.match(none.summary, /Elite\/U19 men/);
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 75, trainingType: "competition_amateur", sessionMinutes: 60, gloveCategory: "kids" }).ok, false);
});

test("8. ABC pro cut-off is 147 lb = 66.678 kg (66.7 kg -> 10 oz) and cites §5.0", () => {
  const app = new CornerManApp();
  assert.equal(app.calculateGearAndHydration({ bodyWeightKg: 66.6, trainingType: "competition_pro", sessionMinutes: 60 }).gloveOz, 8);
  const r = app.calculateGearAndHydration({ bodyWeightKg: 66.7, trainingType: "competition_pro", sessionMinutes: 60 });
  assert.equal(r.gloveOz, 10);
  assert.match(r.ruleSource, /5\.0/);
});

test("9. Duplicate check normalises internal whitespace in athlete names", () => {
  const app = new CornerManApp();
  const v = app.versionGuard.current;
  assert.equal(app.reserveSession({ sessionId: "mon-jab-lab", athleteName: "Maria Lopez", experienceLevel: "beginner", scheduleVersion: v }).ok, true);
  const dup = app.reserveSession({ sessionId: "mon-jab-lab", athleteName: "MARIA   LOPEZ", experienceLevel: "beginner", scheduleVersion: v + 1 });
  assert.equal(dup.ok, false);
  assert.match(dup.reason, /already has an active/i);
});

