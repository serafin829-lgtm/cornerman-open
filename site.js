import { App } from "./app.js";
import { ChatFollow } from "./chat-follow.js";
import { AgenticSpecInspector } from "./community-tool/agentic-inspector.js";

export class AssistantMount {
  static GREETING = "Welcome to CornerMan Open. I coordinate three specialist agents: Session Scheduler, Conditioning Coach, and Gear & Hydration Advisor. Ask me to find open classes, compute your glove weight & hydration, build an injury-aware weekly plan, or reserve a demo spot.";

  static DIALOGS = {
    reserve_session: {
      title: "Confirm Demo Session Reservation?",
      sentence: "CornerMan Open will reserve this simulated demo spot in your browser. No real charge occurs.",
      confirm: "Confirm demo spot",
      decline: "Keep browsing"
    },
    cancel_reservation: {
      title: "Cancel This Demo Reservation?",
      sentence: "This will release your reserved demo spot in the studio schedule.",
      confirm: "Cancel reservation",
      decline: "Keep reservation"
    }
  };

  static async start() {
    const inspector = new AgenticSpecInspector("#spec-inspector");
    window.__cornermanInspector = inspector;
    inspector.runDiagnostics().catch(() => {});

    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;

      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey = AssistantMount.needsKey(booted.engine);
      if (status) {
        status.textContent = needsKey
          ? "Multi-agent runtime ready (4 agents). Add an Otari or OpenRouter key in AI model settings below to start chatting."
          : "Multi-agent runtime connected (4 agents live).";
      }
      if (!needsKey) AssistantMount.greet();
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent = "The assistant could not load. All studio tools above remain fully usable.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) first.textContent = AssistantMount.GREETING;
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" requires individual confirmation.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) throw new Error(content.refusal);
      return new Promise(resolve => AssistantMount.openDialog(content, resolve));
    }
    return AssistantMount.defaultReview(items);
  }

  static dialogContent(item) {
    const cfg = AssistantMount.DIALOGS[item.action];
    const args = item.arguments || {};
    if (item.action === "reserve_session") {
      const check = App.page.validateReservation(args);
      if (!check.ok) return { refusal: check.reason };
      return {
        ...cfg,
        rows: [
          ["Session", `${check.session.title} (${check.session.day} ${check.session.time})`],
          ["Athlete", `${check.name} (${check.level})`],
          ["Coach", check.session.coach],
          ["State Lock", `Schedule v${App.page.versionGuard.current}`]
        ]
      };
    }
    return {
      ...cfg,
      rows: [["Reservation Code", String(args.reservationCode || "")]]
    };
  }

  static openDialog(content, resolve) {
    const dlg = document.createElement("dialog");
    dlg.className = "cm-confirm-dialog";

    const h3 = document.createElement("h3");
    h3.textContent = content.title;
    dlg.appendChild(h3);

    const p = document.createElement("p");
    p.textContent = content.sentence;
    dlg.appendChild(p);

    const dl = document.createElement("dl");
    dl.className = "cm-confirm-dl";
    for (const [k, v] of (content.rows || [])) {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = String(k);
      const dd = document.createElement("dd");
      dd.textContent = String(v);
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
    }
    dlg.appendChild(dl);

    const actions = document.createElement("div");
    actions.className = "cm-confirm-actions";

    const btnDecline = document.createElement("button");
    btnDecline.type = "button";
    btnDecline.className = "btn-secondary";
    btnDecline.textContent = content.decline;

    const btnConfirm = document.createElement("button");
    btnConfirm.type = "button";
    btnConfirm.className = "btn-primary";
    btnConfirm.textContent = content.confirm;

    actions.appendChild(btnDecline);
    actions.appendChild(btnConfirm);
    dlg.appendChild(actions);

    document.body.appendChild(dlg);
    const finish = val => { dlg.close(); dlg.remove(); resolve(val); };
    btnConfirm.addEventListener("click", () => finish(true));
    btnDecline.addEventListener("click", () => finish(false));
    dlg.addEventListener("cancel", e => { e.preventDefault(); finish(false); });
    dlg.showModal();
  }

  static async consent(info) {
    return AssistantMount.defaultConsent(info);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => AssistantMount.start());
} else {
  AssistantMount.start();
}
