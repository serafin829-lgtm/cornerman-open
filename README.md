# CornerMan Open — Open Agentic Boxing & Conditioning Studio (Demo)

> **Entry for the Open Agentic Web Challenge** (Cognizant AI Lab · MIT NANDA · Mozilla Otari · AWS)  
> **License:** MIT (third-party reference runtime under `runtime/LICENSE.txt`) · **Hosting Cost:** €0 (100% static client-side web architecture)

CornerMan Open is an **Open Agentic Website** demo for a fictional boxing and conditioning studio, designed by an undefeated former professional boxer. It runs a **4-agent hierarchical network directly in the visitor's browser** with deterministic training calculators, safety guardrails, version-locked demo bookings, and a reusable open-source developer tool (**Agentic Spec Inspector**).

> **Demo data notice:** The studio name, Madrid address (`Calle del Ring 14, Madrid`), timetable, and the other listed coaches (`Elena Morales`, `Marcus Reid`) are fictional demo data. All reservations are simulated locally in `localStorage` with no real charges.

---

## Design Motivation

Small local gyms and combat-sports studios often rely on simple static websites without custom booking APIs or cloud LLM backends, while athletes looking up glove weights, hydration, or weight-cut guidance online can easily encounter inconsistent or unsafe advice.

**CornerMan Open** explores how a static HTML/JS site hosted at **€0/month** can work as an **Open Agentic Web node**:
- **Deterministic Calculators training tools:** Glove weight (oz), hand-wrap length, sweat-rate hydration split (mL), and periodized weekly plans are computed by deterministic JavaScript functions shared identically between the page UI and the browser agents.
- **Hard safety guardrails:** Refuses rapid dehydration / extreme weight cuts (>1.5% body mass/week) and blocks beginners from booking controlled sparring sessions.
- **Human-in-the-loop confirmation + State Version Lock:** Irreversible actions (`reserve_session`, `cancel_reservation`) pause for an explicit browser confirmation dialog and verify `scheduleVersion` via `VersionLockGuard` so an agent cannot mutate stale page state.

---

## 4-Agent Network Architecture (`cornerman_studio.hocon`)

| Agent | Role | Tools Bound |
|---|---|---|
| `cornerman_front_desk` | Front-Man coordinator | `website_get_studio_state`, `session_scheduler`, `conditioning_coach`, `gear_nutrition_advisor` |
| `session_scheduler` | Schedule & demo booking specialist | `website_get_studio_state`, `website_filter_sessions`, `website_reserve_session`, `website_cancel_reservation` |
| `conditioning_coach` | Periodized training specialist | `website_get_studio_state`, `website_build_weekly_plan` |
| `gear_nutrition_advisor` | Gear, hydration & safety specialist | `website_get_studio_state`, `website_calculate_gear_and_hydration` |

---

## Open-Source Community Tool Included (`community-tool/`)

Shared under the **MIT License** for developers building on the Open Agentic Web:
- **`AgenticSpecInspector`** (`community-tool/agentic-inspector.js`): Zero-dependency ES module that verifies all 7 Open Agentic Web artifacts live in the browser (`agent-manifest.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `links.json`, `bridge/action-bridge.html`, `runtime/index.js`, `*.network.json`), renders the multi-agent topology, and displays a live tool-call audit log.
- **`VersionLockGuard`**: Lightweight optimistic concurrency guard for browser-side agentic state mutations.

---

## Run Locally & Verify Conformance

```bash
# 1. Run deterministic unit tests (5/5 passing)
node --test tests/cornerman.test.mjs

# 2. Serve with CORS headers (using the official agentic-web static server)
node /path/to/agentic-web/skills/agentify-website/scripts/serve_site.mjs . --host 127.0.0.1 --port 8080

# 3. Run the official Stage 1 Conformance Check (local, scripted model)
node /path/to/agentic-web/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only

# 4. Run full Stage 1 Conformance Check against a public HTTPS URL with a real Otari key
CONFORMANCE_OTARI_API_KEY=<your-otari-key> node /path/to/agentic-web/conformance/check_site.mjs https://<your-public-url>/
```

Open the page, expand **AI model settings**, and connect **Mozilla Otari** (default), **OpenRouter** (includes free `google/gemma-4-31b-it:free`), or any OpenAI-compatible BYOK key. All studio calculators, schedule filters, demo bookings, and the Live Spec Inspector also work without an API key.

---

## Current Verification Status

- **Official Stage 1 Conformance Check (`conformance/check_site.mjs` — local, scripted model):** **PASS** (0 FAILs in local `--local-site --scripted-only` mode; verified `S1, M1–M5, L1, N1–N12, F1, R1, P1, P3–P6`, including multi-agent routing and irreversible-action confirmation dialog in Chrome). *Full public HTTPS + real-model verification (`P2 page.model`) is pending publication and an LLM provider key.*
- **Unit Tests (`tests/cornerman.test.mjs`):** **5/5 PASS**.
- **Third-party notice:** The `runtime/` directory contains the official reference browser runtime from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web), retaining its original `runtime/LICENSE.txt`.
