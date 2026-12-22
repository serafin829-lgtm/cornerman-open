// Cross-site read-only action bridge for CornerMan Open.
// Loaded inside bridge/action-bridge.html when another Open Agentic Web site queries
// CornerMan Open's public schedule or deterministic calculators.
// No cross-origin writes are shared; bookings stay local to the visitor's own page.
import { CornerManApp } from "../app.js";

// Isolated, non-persistent instance: never reads or writes the visitor's localStorage.
const bridgeApp = new CornerManApp({ persist: false });

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_studio_state",
      description: "Read CornerMan Open's public demo studio hours, safety policies, and default session timetable (no visitor bookings or personal data).",
      effect: "read",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => bridgeApp.getPublicStudioState()
    });

    actions.register({
      name: "filter_sessions",
      description: "Filter CornerMan Open's public demo sessions by level, focus, day, or availability.",
      effect: "read",
      callerOrigins: BridgeActions.EVERY_SITE,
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
      execute: (args) => bridgeApp.filterSessions(args)
    });

    actions.register({
      name: "calculate_gear_and_hydration",
      description: "Calculate boxing glove weight (oz), hand-wrap length, and prudent capped hydration estimates.",
      effect: "read",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          bodyWeightKg: { type: "number" },
          trainingType: { type: "string", enum: ["bag", "sparring", "conditioning", "competition_amateur", "competition_pro"] },
          sessionMinutes: { type: "number" },
          targetWeeklyLossKg: { type: "number" },
          gloveCategory: { type: "string", enum: ["elite_u19_men", "women_or_u17"], description: "Amateur bout glove category (World Boxing). If omitted, the result is labelled Elite/U19 men." }
        },
        required: ["bodyWeightKg", "trainingType"],
        additionalProperties: false
      },
      execute: (args) => bridgeApp.calculateGearAndHydration(args)
    });
  }
}

export const registerActions = BridgeActions.registerActions;
