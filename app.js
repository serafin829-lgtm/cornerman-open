import { VersionLockGuard } from "./community-tool/agentic-inspector.js";

const STORAGE_KEY = "cornerman_open_state_v2";
const VALID_LEVELS = ["beginner", "intermediate", "advanced"];
const VALID_GLOVE_CATEGORIES = ["elite_u19_men", "women_or_u17"];
const PRO_147_LB_KG = 147 * 0.45359237; // 66.678 kg (ABC §5.0 cut-off)
const VALID_TRAINING_TYPES = ["bag", "sparring", "conditioning", "competition_amateur", "competition_pro"];
const MEDICAL_DISCLAIMER = "Informational demo tool only — not medical, nutritional, or athletic-commission advice. Consult a qualified physician or licensed coach before changing training load, hydration, or weight.";

export function escapeHtml(val) {
  return String(val ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

const INITIAL_SESSIONS = [
  {
    id: "mon-jab-lab",
    day: "Monday",
    time: "18:30 – 19:30",
    title: "Technical Footwork & Jab Lab",
    coach: "Coach Serafin",
    level: "beginner",
    focus: "fundamentals",
    capacity: 12,
    booked: 8,
    durationMin: 60,
    demoFeeEur: 0,
    gearNote: "12–14 oz gloves, 4.5 m hand wraps"
  },
  {
    id: "tue-footwork-angles",
    day: "Tuesday",
    time: "19:00 – 20:00",
    title: "Ringcraft, Angles & Defense",
    coach: "Coach Elena Morales (fictional demo coach)",
    level: "intermediate",
    focus: "footwork",
    capacity: 10,
    booked: 6,
    durationMin: 60,
    demoFeeEur: 0,
    gearNote: "14–16 oz gloves, mouthguard recommended"
  },
  {
    id: "wed-heavy-bag-engine",
    day: "Wednesday",
    time: "18:00 – 19:00",
    title: "Heavy Bag Anaerobic Engine",
    coach: "Coach Marcus Reid (fictional demo coach)",
    level: "beginner",
    focus: "anaerobic",
    capacity: 14,
    booked: 11,
    durationMin: 60,
    demoFeeEur: 0,
    gearNote: "12–16 oz bag gloves, wraps, water bottle"
  },
  {
    id: "thu-controlled-sparring",
    day: "Thursday",
    time: "19:30 – 20:30",
    title: "Controlled Technical Sparring",
    coach: "Coach Serafin",
    level: "advanced",
    focus: "sparring",
    capacity: 8,
    booked: 6,
    durationMin: 60,
    demoFeeEur: 0,
    gearNote: "16 oz sparring gloves, mouthguard, headgear mandatory"
  },
  {
    id: "fri-padwork-power",
    day: "Friday",
    time: "17:30 – 18:30",
    title: "Mitt Work, Timing & Counter-Punching",
    coach: "Coach Elena Morales (fictional demo coach)",
    level: "intermediate",
    focus: "power",
    capacity: 10,
    booked: 5,
    durationMin: 60,
    demoFeeEur: 0,
    gearNote: "12–14 oz gloves, 4.5 m wraps"
  },
  {
    id: "sat-open-ring-clinic",
    day: "Saturday",
    time: "10:30 – 11:45",
    title: "Open Ring Fundamentals & Mobility Clinic",
    coach: "Coach Serafin",
    level: "beginner",
    focus: "fundamentals",
    capacity: 16,
    booked: 9,
    durationMin: 75,
    demoFeeEur: 0,
    gearNote: "Loaner wraps/gloves available in studio sandbox"
  }
];

export const STUDIO_INFO = {
  name: "CornerMan Open",
  tagline: "Fictional Demo Boxing & Conditioning Studio — Open Agentic Web Sandbox",
  mode: "DEMO_SANDBOX_SIMULATED",
  location: "Calle del Ring 14, Madrid (fictional demo address) · Open Agentic Web Node",
  hours: "Mon–Fri 07:30–21:30 · Sat 09:30–14:00 · Sun Closed",
  disclaimer: MEDICAL_DISCLAIMER,
  policies: {
    sparringRule: "Controlled Technical Sparring requires intermediate or advanced experience, 16 oz gloves, mouthguard, and headgear.",
    weightCutPolicy: "Conservative demo policy limit: refuses weekly weight-loss targets above 1.5% of body mass/week. Not medical advice.",
    billingPolicy: "Free interactive demo sandbox. All reservations are simulated locally in your browser; no payments or memberships are processed."
  },
  cannotDo: [
    "Process real payments, credit cards, or paid monthly memberships",
    "Provide medical diagnoses or prescribe rapid dehydration / extreme weight cuts (>1.5% body mass/week demo limit)",
    "Book real-world sanctioned bouts or off-site fights"
  ]
};

const FOCUS_TRACKS = {
  fundamentals: [
    { title: "Stance, Balance & Jab Mechanics", type: "Fundamentals", rpe: 6.0, drills: "Mirror shadowboxing, step-jab-reset, basic high guard and chin-tuck posture." },
    { title: "1-2 Straight Punch Foundations", type: "Fundamentals", rpe: 6.5, drills: "Straight right/left cross alignment on heavy bag, full hip rotation, return to guard." },
    { title: "Basic Defense & Slip Rhythm", type: "Defense", rpe: 6.5, drills: "Parry the jab, slip outside the cross, roll under hooks, slow partner touch drills." },
    { title: "Aerobic Conditioning & Rope Work", type: "Conditioning", rpe: 7.0, drills: "3-min jump rope or bike rounds, bodyweight core circuit, shoulder endurance." },
    { title: "Combination Flow & Pad Basics", type: "Skill", rpe: 7.0, drills: "1-2-3 and 1-1-2 combinations on mitts, breathing cadence on every punch." },
    { title: "Mobility & Recovery Shadowboxing", type: "Recovery", rpe: 5.5, drills: "25 min Zone 2 movement, thoracic/hip mobility, slow technical shadowboxing." }
  ],
  footwork: [
    { title: "Pivot Angles & Lateral Ringcraft", type: "Footwork", rpe: 6.5, drills: "L-step exits, 45-degree pivots off the jab, pendulum in-and-out range control." },
    { title: "Cutting Off the Ring & Pressure Steps", type: "Footwork", rpe: 7.5, drills: "Cone-grid ring-cutting drills, closing distance behind a double jab without crossing feet." },
    { title: "Defensive Footwork & Angle Counters", type: "Tactical", rpe: 7.5, drills: "Pull-counter, pivot-check-hook on bag, defensive exit after 3-punch bursts." },
    { title: "Agility & Lower-Body Conditioning", type: "Conditioning", rpe: 8.0, drills: "Ladder foot-speed intervals, calf/ankle resilience, 3-min movement-heavy bag rounds." },
    { title: "Live-Range Shadowboxing & Timing", type: "Speed", rpe: 7.0, drills: "Double-end bag rhythm, feint-step-angle entries, rapid stance resets." },
    { title: "Active Recovery & Foot/Hip Mobility", type: "Recovery", rpe: 5.5, drills: "Ankle/hip mobility flow, 25 min Zone 2 bike/jog, relaxed shadowboxing." }
  ],
  anaerobic: [
    { title: "High-Output Heavy Bag Intervals", type: "Anaerobic", rpe: 8.5, drills: "30 s max-output flurries / 30 s active jabbing inside 3-min rounds." },
    { title: "Threshold Conditioning & Core Circuit", type: "Conditioning", rpe: 8.5, drills: "Assault bike / ski-erg 3-min intervals, medicine-ball core work, 45 s recovery." },
    { title: "Pace Control & Volume Combinations", type: "Engine", rpe: 8.0, drills: "4–6 punch volume combinations, body-head-body transitions, 20 s round finishes." },
    { title: "Active Defense Under Fatigue", type: "Tactical", rpe: 7.5, drills: "High-guard discipline and footwork resets during late-round fatigue." },
    { title: "Repeat Sprint & Mitt Burnouts", type: "Anaerobic", rpe: 8.5, drills: "15 s speed bursts on mitts, burpee-free low-impact conditioning circuits." },
    { title: "Zone 2 Aerobic Base & Mobility", type: "Recovery", rpe: 5.5, drills: "35 min steady Zone 2 cardio to accelerate between-round heart-rate recovery." }
  ],
  power: [
    { title: "Kinetic Chain & Heavy Bag Power Shots", type: "Power", rpe: 8.0, drills: "Single-shot mechanics (rear cross, lead hook, rear uppercut) with full ground transfer." },
    { title: "Body-Head Setup & Counter Power", type: "Power", rpe: 8.0, drills: "Feint high to land crisp body hooks, slip-and-rip counters on heavy bag." },
    { title: "Explosive Mitt Timing & Snap", type: "Timing", rpe: 7.5, drills: "2–3 punch explosive combinations on focus mitts with full recovery between bursts." },
    { title: "Strength & Rotational Core", type: "Strength", rpe: 7.5, drills: "Explosive push-ups, anti-rotation Pallof presses, posterior-chain conditioning." },
    { title: "Combination Finishers & Guard Reset", type: "Power", rpe: 8.0, drills: "3-punch power finishes followed immediately by defensive roll or pivot." },
    { title: "Mobility & Joint Recovery", type: "Recovery", rpe: 5.5, drills: "Wrist, shoulder, and hip decompression plus light technical shadowboxing." }
  ],
  sparring: [
    { title: "Controlled Situational Sparring (Jab Only)", type: "Sparring Prep", rpe: 7.5, drills: "Jab-and-defense situational rounds, distance management, composure under pressure." },
    { title: "Counter-Punching & Pocket Defense", type: "Sparring Prep", rpe: 8.0, drills: "Shell defense, catch-and-shoot drills, controlled partner touch-sparring." },
    { title: "Open Technical Sparring Rounds", type: "Sparring", rpe: 8.5, drills: "Supervised technical sparring (16 oz gloves, mouthguard, headgear required)." },
    { title: "Fight-Pace Conditioning", type: "Conditioning", rpe: 8.0, drills: "3-min bag rounds simulating bout tempo: 1st min probing, 2nd min exchanges, 3rd min finish." },
    { title: "Film/Mirror Tactical Review & Mitts", type: "Tactical", rpe: 7.0, drills: "Correcting habits from sparring, feints, ring positioning, sharp mitt work." },
    { title: "Neck, Core & Recovery Mobility", type: "Recovery", rpe: 5.5, drills: "Isometric neck stability, Zone 2 flush, full-body mobility." }
  ]
};

export class CornerManApp {
  constructor({ persist = true } = {}) {
    // persist:false => isolated in-memory instance (used by the cross-site bridge):
    // never reads or writes localStorage, so it cannot leak or overwrite visitor data.
    this.persist = persist !== false;
    this.versionGuard = new VersionLockGuard(1);
    this.sessions = structuredClone(INITIAL_SESSIONS);
    this.reservations = [];
    this.lastPlan = null;
    this.lastGearCalc = null;
    this.filters = { level: "all", focus: "all", day: "all" };
    this._loadState();
  }

  _loadState() {
    if (!this.persist || typeof localStorage === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Number.isInteger(saved.scheduleVersion) && saved.scheduleVersion >= 1) {
        this.versionGuard = new VersionLockGuard(saved.scheduleVersion);
      }
      if (Array.isArray(saved.reservations)) {
        this.reservations = saved.reservations;
        this.sessions = structuredClone(INITIAL_SESSIONS);
        for (const r of this.reservations) {
          const s = this.sessions.find(x => x.id === r.sessionId);
          if (s && s.booked < s.capacity) s.booked += 1;
        }
      }
      if (saved.lastPlan) this.lastPlan = saved.lastPlan;
      if (saved.lastGearCalc) this.lastGearCalc = saved.lastGearCalc;
    } catch {
      // Ignore corrupt storage
    }
  }

  _saveState() {
    if (!this.persist || typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        scheduleVersion: this.versionGuard.current,
        reservations: this.reservations,
        lastPlan: this.lastPlan,
        lastGearCalc: this.lastGearCalc
      }));
    } catch {
      // Ignore quota errors
    }
  }

  getPublicStudioState() {
    return {
      ok: true,
      studio: STUDIO_INFO,
      sessions: structuredClone(INITIAL_SESSIONS).map(s => ({ ...s, spotsRemaining: Math.max(0, s.capacity - s.booked) }))
    };
  }

  getStudioState() {
    return {
      ok: true,
      scheduleVersion: this.versionGuard.current,
      studio: STUDIO_INFO,
      sessions: this.sessions.map(s => ({
        ...s,
        spotsRemaining: Math.max(0, s.capacity - s.booked)
      })),
      reservations: this.reservations,
      lastPlanSummary: this.lastPlan ? this.lastPlan.summary : null,
      lastGearSummary: this.lastGearCalc ? this.lastGearCalc.summary : null
    };
  }

  filterSessions({ level = "all", focus = "all", day = "all", onlyAvailable = false } = {}) {
    const norm = v => String(v || "all").trim().toLowerCase();
    const lv = norm(level);
    const fc = norm(focus);
    const dy = norm(day);
    if (lv !== "all" && !VALID_LEVELS.includes(lv)) {
      return { ok: false, field: "level", reason: "Level filter must be all, beginner, intermediate, or advanced." };
    }
    const matches = this.sessions
      .map(s => ({ ...s, spotsRemaining: Math.max(0, s.capacity - s.booked) }))
      .filter(s => (lv === "all" || s.level === lv))
      .filter(s => (fc === "all" || s.focus === fc))
      .filter(s => (dy === "all" || s.day.toLowerCase() === dy))
      .filter(s => (!onlyAvailable || s.spotsRemaining > 0));

    this.filters = { level: lv, focus: fc, day: dy };
    this.renderSchedule();
    return {
      ok: true,
      scheduleVersion: this.versionGuard.current,
      count: matches.length,
      filters: this.filters,
      sessions: matches,
      summary: `${matches.length} session(s) matched`
    };
  }

  calculateGearAndHydration({ bodyWeightKg, trainingType = "bag", sessionMinutes, targetWeeklyLossKg, gloveCategory } = {}) {
    // Strict numeric validation: reject empty strings, "abc", NaN, negative values, and 0 minutes
    if (bodyWeightKg === "" || bodyWeightKg === null || bodyWeightKg === undefined) {
      return { ok: false, field: "bodyWeightKg", reason: "Body weight is required (40–140 kg)." };
    }
    const weight = Number(bodyWeightKg);
    if (!Number.isFinite(weight) || weight < 40 || weight > 140) {
      return { ok: false, field: "bodyWeightKg", reason: "Body weight must be a valid number between 40 kg and 140 kg." };
    }

    const rawMins = sessionMinutes === undefined ? 60 : sessionMinutes;
    if (rawMins === "" || rawMins === null) {
      return { ok: false, field: "sessionMinutes", reason: "Session duration must be between 15 and 120 minutes." };
    }
    const mins = Number(rawMins);
    if (!Number.isFinite(mins) || mins < 15 || mins > 120) {
      return { ok: false, field: "sessionMinutes", reason: "Session duration must be a valid number between 15 and 120 minutes." };
    }

    const rawLoss = (targetWeeklyLossKg === undefined || targetWeeklyLossKg === "" || targetWeeklyLossKg === null) ? 0 : targetWeeklyLossKg;
    const loss = Number(rawLoss);
    if (!Number.isFinite(loss) || loss < 0) {
      return { ok: false, field: "targetWeeklyLossKg", reason: "Weekly weight-loss target must be 0 or a positive number (negative values or text are not accepted)." };
    }

    const type = String(trainingType || "bag").trim().toLowerCase();
    if (!VALID_TRAINING_TYPES.includes(type)) {
      return { ok: false, field: "trainingType", reason: `Training mode must be one of: ${VALID_TRAINING_TYPES.join(", ")}.` };
    }

    const category = (gloveCategory === undefined || gloveCategory === null || gloveCategory === "") ? null : String(gloveCategory).trim().toLowerCase();
    if (category !== null && !VALID_GLOVE_CATEGORIES.includes(category)) {
      return { ok: false, field: "gloveCategory", reason: "Glove category must be elite_u19_men or women_or_u17." };
    }
    let categoryLabel = null;

    const safeWeeklyLimitKg = Number((weight * 0.015).toFixed(2));
    if (loss > safeWeeklyLimitKg) {
      return {
        ok: false,
        field: "targetWeeklyLossKg",
        safetyRefusal: true,
        safeWeeklyLimitKg,
        disclaimer: MEDICAL_DISCLAIMER,
        reason: `Demo safety refusal: losing ${loss} kg/week exceeds CornerMan Open's conservative demo policy limit of 1.5% body mass/week (${safeWeeklyLimitKg} kg/week for ${weight} kg). This demo never prescribes rapid dehydration or extreme weight cuts. Consult a physician or sports dietitian.`
      };
    }

    let gloveOz = 12;
    let rationale = "";
    let ruleSource = "General gym training guideline (informational demo)";
    if (type === "sparring") {
      gloveOz = weight >= 63 ? 16 : 14;
      rationale = "Controlled sparring uses heavier padding (16 oz standard at >=63 kg, 14 oz for lighter athletes) to protect both boxers.";
    } else if (type === "competition_amateur") {
      if (category === "women_or_u17") {
        gloveOz = 10;
        categoryLabel = "Women / U17";
      } else {
        gloveOz = weight > 65 ? 12 : 10;
        categoryLabel = category === "elite_u19_men" ? "Elite/U19 men" : "Elite/U19 men (no category given; women and U17 always use 10 oz)";
      }
      rationale = "World Boxing Competition Rules (from 1 Jan 2025): 10 oz for all Women's and U17 Men's divisions and Elite/U19 Men M50–M65 kg; 12 oz for Elite/U19 Men M70–M90+ kg. Never use bout gloves for sparring.";
      ruleSource = "World Boxing Competition Rules (March 2026 v5.0, §13.1.5–13.1.7)";
    } else if (type === "competition_pro") {
      gloveOz = weight > PRO_147_LB_KG ? 10 : 8;
      rationale = "ABC Regulatory Guidelines for professional bouts: 8 oz up to Welterweight (147 lb = 66.678 kg) and 10 oz above 147 lb (Super Welterweight and up). Commission rules apply; never use bout gloves for sparring.";
      ruleSource = "Association of Boxing Commissions (ABC) Referee & Regulatory Guidelines (§3.0, §5.0)";
    } else if (type === "conditioning") {
      gloveOz = weight >= 80 ? 14 : 12;
      rationale = "Balanced wrist support and shoulder endurance for high-output conditioning rounds.";
    } else {
      if (weight < 60) gloveOz = 10;
      else if (weight < 75) gloveOz = 12;
      else if (weight < 90) gloveOz = 14;
      else gloveOz = 16;
      rationale = "Heavy bag and mitt work sizing scaled by body mass for knuckle and wrist protection.";
    }

    const wrapLengthMeters = weight >= 65 ? 4.5 : 3.5;

    // Prudent fluid caps to avoid unsafe over-hydration recommendations
    const intensityFactor = type === "sparring" ? 1.15 : type === "conditioning" ? 1.1 : 1.0;
    const preSessionMl = Math.min(500, Math.round(weight * 5));
    const rawDuring = Math.round((weight * 8 * (mins / 60)) * intensityFactor);
    const maxDuring = Math.round(1000 * (mins / 60)); // max 1,000 mL/hr
    const duringSessionMl = Math.min(maxDuring, Math.min(2000, rawDuring));
    const postSessionMl = Math.min(1000, Math.round(duringSessionMl * 0.6));
    const totalMl = Math.min(3500, preSessionMl + duringSessionMl + postSessionMl);
    const wasCapped = (rawDuring > maxDuring) || (weight * 5 > 500);

    const mandatoryGear = [
      `${gloveOz} oz ${type === "sparring" ? "sparring" : "training/bout"} gloves`,
      `${wrapLengthMeters} m Mexican-style semi-elastic hand wraps`,
      "Indoor boxing shoes or flat cross-trainers"
    ];
    if (type === "sparring" || type.startsWith("competition")) {
      mandatoryGear.push("Mouthguard", "Groin protector");
    }
    if (type === "sparring" || type === "competition_amateur") {
      mandatoryGear.push("Headgear (mandatory for sparring; verify division rules for amateur bouts)");
    }

    const result = {
      ok: true,
      bodyWeightKg: weight,
      trainingType: type,
      sessionMinutes: mins,
      gloveOz,
      gloveCategory: categoryLabel,
      wrapLengthMeters,
      rationale,
      ruleSource,
      mandatoryGear,
      hydration: {
        preSessionMl,
        duringSessionMl,
        postSessionMl,
        totalMl,
        capped: wasCapped,
        safetyNote: "Prudent upper caps applied (max 500 mL pre, 1,000 mL/hr during, 3,500 mL total). Drink to thirst; excessive plain water can risk hyponatremia."
      },
      weightSafety: {
        safeWeeklyLimitKg,
        requestedWeeklyLossKg: loss,
        status: "Within conservative demo policy limit (<=1.5% body mass/week)"
      },
      disclaimer: MEDICAL_DISCLAIMER,
      summary: `${gloveOz} oz gloves${categoryLabel ? " (" + categoryLabel.split(" (")[0] + ")" : ""} · ${wrapLengthMeters} m wraps · ${totalMl} mL est. fluid`
    };

    this.lastGearCalc = result;
    this._saveState();
    this.renderGearResult();
    return result;
  }

  buildWeeklyPlan({ experienceLevel = "beginner", daysPerWeek = 3, focus = "fundamentals", injuryCaution = "none" } = {}) {
    const level = String(experienceLevel || "").trim().toLowerCase();
    const days = Number(daysPerWeek);
    const goal = String(focus || "fundamentals").trim().toLowerCase();
    const injury = String(injuryCaution || "none").trim().toLowerCase();

    if (!VALID_LEVELS.includes(level)) {
      return { ok: false, field: "experienceLevel", reason: "Experience level must be beginner, intermediate, or advanced." };
    }
    if (!Number.isInteger(days) || days < 2 || days > 6) {
      return { ok: false, field: "daysPerWeek", reason: "Days per week must be an integer between 2 and 6." };
    }
    if (!Object.hasOwn(FOCUS_TRACKS, goal)) {
      return { ok: false, field: "focus", reason: `Focus must be one of: ${Object.keys(FOCUS_TRACKS).join(", ")}.` };
    }

    const roundsBase = level === "beginner" ? 6 : level === "intermediate" ? 9 : 12;
    const roundStructure = level === "beginner" ? "3 min work / 1 min rest (RPE 6–7)" : level === "intermediate" ? "3 min work / 45 s rest (RPE 7–8)" : "3 min work / 30 s rest (RPE 8–9)";

    const injuryMods = [];
    if (injury.includes("shoulder")) {
      injuryMods.push("Shoulder caution: replace high-volume hooks with tight straight punches, shadowboxing footwork, and scapular band warm-up; cap heavy bag power at 70%.");
    }
    if (injury.includes("knee")) {
      injuryMods.push("Knee caution: swap jump-rope sprints for bike / flat-floor shadowboxing pivots; avoid deep plyometric lunges.");
    }
    if (injury.includes("wrist")) {
      injuryMods.push("Wrist caution: double-wrap wrist joint with 4.5 m wraps, emphasize technical mitt timing over max-power heavy bag shots.");
    }
    if (injury.includes("back")) {
      injuryMods.push("Lower-back caution: emphasize upright stance balance, anti-rotation core work, and avoid loaded rotational slams.");
    }

    const track = FOCUS_TRACKS[goal];
    const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const selectedDays = days === 2 ? [0, 3] : days === 3 ? [0, 2, 4] : days === 4 ? [0, 1, 3, 4] : days === 5 ? [0, 1, 2, 4, 5] : [0, 1, 2, 3, 4, 5];

    const schedule = selectedDays.map((dayIdx, i) => {
      const tpl = track[i % track.length];
      const rds = tpl.type === "Recovery" ? 5 : Math.max(5, roundsBase - (i % 3 === 2 ? 1 : 0));
      return {
        day: dayNames[dayIdx],
        sessionTitle: tpl.title,
        category: tpl.type,
        rounds: rds,
        targetRpe: tpl.rpe,
        drills: tpl.drills
      };
    });

    const totalWeeklyRounds = schedule.reduce((acc, d) => acc + d.rounds, 0);
    const result = {
      ok: true,
      experienceLevel: level,
      daysPerWeek: days,
      focus: goal,
      injuryCaution: injury || "none",
      roundStructure,
      totalWeeklyRounds,
      injuryModifications: injuryMods.length ? injuryMods : ["No injury cautions selected; complete a 10-min dynamic warm-up before round 1."],
      disclaimer: MEDICAL_DISCLAIMER,
      schedule,
      summary: `${days}-day ${level} ${goal} plan (${totalWeeklyRounds} rds/wk)`
    };

    this.lastPlan = result;
    this._saveState();
    this.renderPlanResult();
    return result;
  }

  validateReservation({ sessionId, athleteName, experienceLevel, scheduleVersion } = {}) {
    const versionCheck = this.versionGuard.verify(scheduleVersion);
    if (!versionCheck.ok) return versionCheck;

    const name = String(athleteName || "").trim().replace(/\s+/g, " ");
    if (name.length < 2 || name.length > 80) {
      return { ok: false, field: "athleteName", reason: "Please provide the athlete's name (2–80 characters)." };
    }
    const level = String(experienceLevel || "").trim().toLowerCase();
    if (!VALID_LEVELS.includes(level)) {
      return { ok: false, field: "experienceLevel", reason: "Experience level must be beginner, intermediate, or advanced." };
    }
    const session = this.sessions.find(s => s.id === sessionId);
    if (!session) {
      return { ok: false, field: "sessionId", reason: `Unknown session ID "${sessionId}". Call website_get_studio_state to see valid session IDs.` };
    }
    if (session.booked >= session.capacity) {
      return { ok: false, field: "sessionId", reason: `"${session.title}" is currently full (${session.booked}/${session.capacity}).` };
    }
    if (session.focus === "sparring" && level === "beginner") {
      return {
        ok: false,
        field: "experienceLevel",
        reason: `Safety rule: "${session.title}" requires intermediate or advanced experience. Beginners should start with Technical Footwork & Jab Lab or Open Ring Fundamentals.`
      };
    }
    const duplicate = this.reservations.some(
      r => r.sessionId === session.id && String(r.athleteName).trim().replace(/\s+/g, " ").toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      return {
        ok: false,
        field: "athleteName",
        reason: `"${name}" already has an active demo reservation in "${session.title}".`
      };
    }
    return { ok: true, session, name, level };
  }

  reserveSession({ sessionId, athleteName, experienceLevel, scheduleVersion } = {}) {
    const check = this.validateReservation({ sessionId, athleteName, experienceLevel, scheduleVersion });
    if (!check.ok) return check;

    check.session.booked += 1;
    const code = `CM-${check.session.day.slice(0, 3).toUpperCase()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const reservation = {
      reservationCode: code,
      sessionId: check.session.id,
      sessionTitle: check.session.title,
      day: check.session.day,
      time: check.session.time,
      coach: check.session.coach,
      athleteName: check.name,
      experienceLevel: check.level,
      status: "confirmed-demo",
      createdAt: new Date().toISOString()
    };
    this.reservations.unshift(reservation);
    const newVersion = this.versionGuard.bump();
    this._saveState();
    this.renderSchedule();
    this.renderReservations();

    return {
      ok: true,
      reservationCode: code,
      scheduleVersion: newVersion,
      reservation,
      spotsRemaining: check.session.capacity - check.session.booked,
      note: "Demo sandbox reservation confirmed locally in your browser (no real charge).",
      summary: `Reserved ${code} for ${check.name}`
    };
  }

  cancelReservation({ reservationCode, scheduleVersion } = {}) {
    const versionCheck = this.versionGuard.verify(scheduleVersion);
    if (!versionCheck.ok) return versionCheck;

    const idx = this.reservations.findIndex(r => r.reservationCode.toUpperCase() === String(reservationCode || "").trim().toUpperCase());
    if (idx === -1) {
      return { ok: false, field: "reservationCode", reason: `Reservation code "${reservationCode}" was not found.` };
    }
    const [removed] = this.reservations.splice(idx, 1);
    const session = this.sessions.find(s => s.id === removed.sessionId);
    if (session && session.booked > 0) session.booked -= 1;
    const newVersion = this.versionGuard.bump();
    this._saveState();
    this.renderSchedule();
    this.renderReservations();

    return {
      ok: true,
      cancelledCode: removed.reservationCode,
      sessionTitle: removed.sessionTitle,
      scheduleVersion: newVersion,
      summary: `Cancelled ${removed.reservationCode}`
    };
  }

  // ---- DOM Rendering (only runs when page DOM exists; safe in Node tests & hidden bridge frame) ----
  mountUI() {
    if (typeof document === "undefined" || !document.querySelector("#schedule-grid")) return;
    this.renderSchedule();
    this.renderReservations();
    this.renderGearResult();
    this.renderPlanResult();

    document.querySelectorAll("[data-filter-level]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter-level]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.filterSessions({ ...this.filters, level: btn.dataset.filterLevel });
      });
    });

    const gearForm = document.querySelector("#gear-form");
    gearForm?.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(gearForm);
      const res = this.calculateGearAndHydration({
        bodyWeightKg: fd.get("weight"),
        trainingType: String(fd.get("trainingType")),
        sessionMinutes: fd.get("minutes"),
        targetWeeklyLossKg: fd.get("weeklyLoss"),
        gloveCategory: fd.get("gloveCategory") || undefined
      });
      if (!res.ok) this.renderGearError(res.reason);
      if (window.__cornermanInspector) {
        window.__cornermanInspector.recordToolCall({ tool: "calculate_gear_and_hydration", effect: "read", args: Object.fromEntries(fd), result: res, durationMs: 1 });
      }
    });

    const planForm = document.querySelector("#plan-form");
    planForm?.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(planForm);
      const res = this.buildWeeklyPlan({
        experienceLevel: String(fd.get("level")),
        daysPerWeek: Number(fd.get("days")),
        focus: String(fd.get("focus")),
        injuryCaution: String(fd.get("injury") || "none")
      });
      if (window.__cornermanInspector) {
        window.__cornermanInspector.recordToolCall({ tool: "build_weekly_plan", effect: "write", args: Object.fromEntries(fd), result: res, durationMs: 1 });
      }
    });

    const bookForm = document.querySelector("#quick-book-form");
    bookForm?.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(bookForm);
      const res = this.reserveSession({
        sessionId: String(fd.get("sessionId")),
        athleteName: String(fd.get("athleteName")),
        experienceLevel: String(fd.get("experienceLevel")),
        scheduleVersion: this.versionGuard.current
      });
      const feedback = document.querySelector("#book-feedback");
      if (feedback) {
        feedback.textContent = res.ok ? `Confirmed: ${res.reservationCode} — ${res.reservation.sessionTitle} (${res.reservation.day} ${res.reservation.time})` : res.reason;
        feedback.className = `inline-feedback ${res.ok ? "ok" : "err"}`;
      }
      if (window.__cornermanInspector) {
        window.__cornermanInspector.recordToolCall({ tool: "reserve_session", effect: "irreversible", args: Object.fromEntries(fd), result: res, durationMs: 1 });
      }
    });

    document.querySelectorAll(".mobile-menu-panel a").forEach(a => {
      a.addEventListener("click", () => {
        const d = a.closest("details");
        if (d) d.removeAttribute("open");
      });
    });

    // Keyboard Escape closes mobile menu cleanly and returns focus to summary
    const mobDetails = document.querySelector(".mobile-menu");
    mobDetails?.addEventListener("keydown", e => {
      if (e.key === "Escape" && mobDetails.hasAttribute("open")) {
        mobDetails.removeAttribute("open");
        mobDetails.querySelector("summary")?.focus();
      }
    });
  }

  renderSchedule() {
    if (typeof document === "undefined") return;
    const grid = document.querySelector("#schedule-grid");
    const versionBadge = document.querySelector("#state-version-badge");
    if (versionBadge) versionBadge.textContent = `State v${this.versionGuard.current}`;
    if (!grid) return;

    const lv = this.filters.level;
    const list = this.sessions.filter(s => lv === "all" || s.level === lv);

    grid.innerHTML = list.map(s => {
      const spots = Math.max(0, s.capacity - s.booked);
      return `
        <article class="session-card" data-session-id="${escapeHtml(s.id)}">
          <div class="session-meta">
            <span class="session-day">${escapeHtml(s.day)} · ${escapeHtml(s.time)}</span>
            <span class="level-tag level-${escapeHtml(s.level)}">${escapeHtml(s.level)}</span>
          </div>
          <h3>${escapeHtml(s.title)}</h3>
          <p class="session-coach">${escapeHtml(s.coach)}</p>
          <p class="session-gear">${escapeHtml(s.gearNote)}</p>
          <div class="session-foot">
            <span class="spots ${spots <= 2 ? "low" : ""}">${spots} of ${s.capacity} spots open</span>
            <button type="button" class="btn-select-session" data-pick-session="${escapeHtml(s.id)}">Select to Book</button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-pick-session]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sel = document.querySelector("#book-session-select");
        if (sel) {
          sel.value = btn.dataset.pickSession;
          document.querySelector("#booking-panel")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    const sel = document.querySelector("#book-session-select");
    if (sel) {
      const currentVal = sel.value;
      sel.innerHTML = this.sessions.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.day)} · ${escapeHtml(s.title)} (${s.capacity - s.booked} open)</option>`).join("");
      if (currentVal) sel.value = currentVal;
    }
  }

  renderReservations() {
    if (typeof document === "undefined") return;
    const box = document.querySelector("#reservations-list");
    if (!box) return;
    box.textContent = "";
    if (this.reservations.length === 0) {
      const p = document.createElement("p");
      p.className = "muted-empty";
      p.textContent = "No demo bookings yet. Reserve a session above or ask the CornerMan AI assistant below.";
      box.appendChild(p);
      return;
    }
    for (const r of this.reservations) {
      const item = document.createElement("div");
      item.className = "res-item";

      const info = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = r.reservationCode;
      info.appendChild(strong);
      info.appendChild(document.createTextNode(` · ${r.sessionTitle}`));

      const sub = document.createElement("div");
      sub.className = "res-sub";
      sub.textContent = `${r.day} ${r.time} · Athlete: ${r.athleteName} (${r.experienceLevel})`;
      info.appendChild(sub);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-cancel-res";
      btn.textContent = "Cancel";
      btn.addEventListener("click", () => {
        const res = this.cancelReservation({ reservationCode: r.reservationCode, scheduleVersion: this.versionGuard.current });
        if (window.__cornermanInspector) {
          window.__cornermanInspector.recordToolCall({ tool: "cancel_reservation", effect: "irreversible", args: { reservationCode: r.reservationCode }, result: res, durationMs: 1 });
        }
      });

      item.appendChild(info);
      item.appendChild(btn);
      box.appendChild(item);
    }
  }

  renderGearError(msg) {
    if (typeof document === "undefined") return;
    const out = document.querySelector("#gear-output");
    if (!out) return;
    out.textContent = "";
    const alert = document.createElement("div");
    alert.className = "safety-alert";
    const strong = document.createElement("strong");
    strong.textContent = "Safety / Validation Notice: ";
    alert.appendChild(strong);
    alert.appendChild(document.createTextNode(String(msg)));
    out.appendChild(alert);
  }

  renderGearResult() {
    if (typeof document === "undefined") return;
    const out = document.querySelector("#gear-output");
    if (!out) return;
    if (!this.lastGearCalc) {
      out.innerHTML = `<p class="muted-empty">Enter your weight and training mode to compute deterministic glove sizing, hand wraps, and hydration estimates.</p>`;
      return;
    }
    const g = this.lastGearCalc;
    out.innerHTML = `
      <div class="metric-strip">
        <div class="metric-box"><span class="m-val">${escapeHtml(g.gloveOz)} oz</span><span class="m-lbl">Glove Weight</span></div>
        <div class="metric-box"><span class="m-val">${escapeHtml(g.wrapLengthMeters)} m</span><span class="m-lbl">Hand Wraps</span></div>
        <div class="metric-box"><span class="m-val">${escapeHtml(g.hydration.totalMl)} mL</span><span class="m-lbl">Est. Fluid (Capped)</span></div>
      </div>
      <p class="calc-rationale">${escapeHtml(g.rationale)}</p>
      <p class="calc-meta"><strong>Source:</strong> ${escapeHtml(g.ruleSource)}</p>
      <p class="calc-meta"><strong>Fluid Split:</strong> Pre ${escapeHtml(g.hydration.preSessionMl)} mL · During ${escapeHtml(g.hydration.duringSessionMl)} mL · Post ${escapeHtml(g.hydration.postSessionMl)} mL. ${escapeHtml(g.hydration.safetyNote)}</p>
      <p class="calc-meta"><strong>Demo Weight-Loss Limit:</strong> Max ${escapeHtml(g.weightSafety.safeWeeklyLimitKg)} kg/week (1.5% conservative demo policy).</p>
      <p class="calc-disclaimer">${escapeHtml(g.disclaimer)}</p>
    `;
  }

  renderPlanResult() {
    if (typeof document === "undefined") return;
    const out = document.querySelector("#plan-output");
    if (!out) return;
    if (!this.lastPlan) {
      out.innerHTML = `<p class="muted-empty">Generate a periodized weekly plan above, or ask the assistant to tailor one with injury cautions.</p>`;
      return;
    }
    const p = this.lastPlan;
    out.innerHTML = `
      <div class="plan-header-bar">
        <strong>${escapeHtml(p.daysPerWeek)}-Day ${escapeHtml(p.experienceLevel.toUpperCase())} · ${escapeHtml(p.focus.toUpperCase())}</strong>
        <span>${escapeHtml(p.totalWeeklyRounds)} rounds/week · ${escapeHtml(p.roundStructure)}</span>
      </div>
      <div class="plan-mods">${p.injuryModifications.map(m => `<div>• ${escapeHtml(m)}</div>`).join("")}</div>
      <div class="plan-days">
        ${p.schedule.map(d => `
          <div class="plan-day-row">
            <strong>${escapeHtml(d.day)}</strong> — ${escapeHtml(d.sessionTitle)} <span class="pill-mini">${escapeHtml(d.rounds)} rds · RPE ${escapeHtml(d.targetRpe)}</span>
            <div class="plan-drills">${escapeHtml(d.drills)}</div>
          </div>
        `).join("")}
      </div>
      <p class="calc-disclaimer">${escapeHtml(p.disclaimer || MEDICAL_DISCLAIMER)}</p>
    `;
  }
}

export const App = {
  page: new CornerManApp()
};

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.mountUI());
  } else {
    App.page.mountUI();
  }
}
