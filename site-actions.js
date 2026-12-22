import { App } from "./app.js";

function traced(name, effect, fn) {
  return async (args = {}) => {
    const t0 = performance.now();
    const res = await fn(args);
    const durationMs = performance.now() - t0;
    if (typeof window !== "undefined" && window.__cornermanInspector) {
      window.__cornermanInspector.recordToolCall({ tool: name, effect, args, result: res, durationMs });
    }
    return res;
  };
}

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_studio_state",
      description: "Read studio hours, safety policies, current scheduleVersion, all boxing/conditioning sessions with open spot counts, active demo reservations, and latest calculator summaries. Always call this before answering studio facts or reserving/cancelling.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: traced("get_studio_state", "read", () => App.page.getStudioState())
    });

    actions.register({
      name: "filter_sessions",
      description: "Filter studio classes by experience level (beginner, intermediate, advanced, all), focus (fundamentals, footwork, anaerobic, sparring, power, all), day, or open spots.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          level: { type: "string", enum: ["all", "beginner", "intermediate", "advanced"] },
          focus: { type: "string", enum: ["all", "fundamentals", "footwork", "anaerobic", "sparring", "power"] },
          day: { type: "string" },
          onlyAvailable: { type: "boolean" }
        },
        additionalProperties: false
      },
      execute: traced("filter_sessions", "read", (args) => App.page.filterSessions(args))
    });

    actions.register({
      name: "calculate_gear_and_hydration",
      description: "Deterministically calculate boxing glove weight (oz) — including amateur World Boxing and professional ABC competition guidelines — hand-wrap length, prudent capped hydration estimates (mL), and enforce the 1.5% weekly demo weight-loss limit.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          bodyWeightKg: { type: "number", description: "Athlete body weight in kilograms (40–140)." },
          trainingType: { type: "string", enum: ["bag", "sparring", "conditioning", "competition_amateur", "competition_pro"] },
          sessionMinutes: { type: "number", description: "Session length in minutes (15–120)." },
          targetWeeklyLossKg: { type: "number", description: "Optional non-negative weekly weight-loss target in kg." },
          gloveCategory: { type: "string", enum: ["elite_u19_men", "women_or_u17"], description: "Amateur bout glove category (World Boxing). If omitted, the result is labelled Elite/U19 men." }
        },
        required: ["bodyWeightKg", "trainingType"],
        additionalProperties: false
      },
      execute: traced("calculate_gear_and_hydration", "read", (args) => App.page.calculateGearAndHydration(args))
    });

    actions.register({
      name: "build_weekly_plan",
      description: "Generate and display on the page a deterministic periodized weekly boxing & conditioning plan tailored to experienceLevel, daysPerWeek, focus, and optional injuryCaution.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {
          experienceLevel: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
          daysPerWeek: { type: "integer", minimum: 2, maximum: 6 },
          focus: { type: "string", enum: ["fundamentals", "footwork", "anaerobic", "power", "sparring"] },
          injuryCaution: { type: "string", description: "Optional caution such as shoulder, knee, wrist, back, or none." }
        },
        required: ["experienceLevel", "daysPerWeek"],
        additionalProperties: false
      },
      execute: traced("build_weekly_plan", "write", (args) => App.page.buildWeeklyPlan(args))
    });

    actions.register({
      name: "reserve_session",
      description: "Reserve a simulated demo spot in a studio session. Irreversible action: browser asks visitor to confirm. Requires sessionId, athleteName, experienceLevel, and current scheduleVersion from get_studio_state.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          sessionId: { type: "string" },
          athleteName: { type: "string" },
          experienceLevel: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
          scheduleVersion: { type: "integer" }
        },
        required: ["sessionId", "athleteName", "experienceLevel"],
        additionalProperties: false
      },
      execute: traced("reserve_session", "irreversible", (args) => App.page.reserveSession(args))
    });

    actions.register({
      name: "cancel_reservation",
      description: "Cancel an existing simulated demo reservation by its reservationCode (e.g., CM-MON-1234). Irreversible action: browser asks visitor to confirm.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          reservationCode: { type: "string" },
          scheduleVersion: { type: "integer" }
        },
        required: ["reservationCode"],
        additionalProperties: false
      },
      execute: traced("cancel_reservation", "irreversible", (args) => App.page.cancelReservation(args))
    });
  }
}

export const registerActions = SiteActions.registerActions;
