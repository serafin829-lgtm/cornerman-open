# Agentic Spec Inspector & VersionLockGuard

A reusable, zero-dependency ES module (MIT License) built for the **Open Agentic Web Challenge** community.

## What It Solves
1. **Live Spec Diagnostics:** Verifies `agent-manifest.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `links.json`, `bridge/action-bridge.html`, `runtime/index.js`, and the compiled `*.network.json` directly in the browser.
2. **Multi-Agent Topology Visualizer:** Automatically renders your HOCON/JSON network hierarchy (front-man, specialist sub-agents, and bound `website_*` tools).
3. **Real-Time Tool-Call Audit Log:** Shows visitors and reviewers every deterministic tool execution, its effect class (`read`, `write`, `irreversible`), latency, and outcome.
4. **`VersionLockGuard`:** Prevents stale-state mutations when a human visitor edits the page while an agent is mid-turn.

## Quick Usage
```html
<link rel="stylesheet" href="./community-tool/agentic-inspector.css">
<div id="spec-inspector"></div>
<script type="module">
  import { AgenticSpecInspector } from "./community-tool/agentic-inspector.js";
  const inspector = new AgenticSpecInspector("#spec-inspector");
  inspector.runDiagnostics();
</script>
```
