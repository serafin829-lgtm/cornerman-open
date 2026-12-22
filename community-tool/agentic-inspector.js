/**
 * Agentic Spec Inspector & Version-Lock Guard (MIT License)
 * Zero-dependency ES module for any Open Agentic Web website.
 * Validates artifact content (JSON schemas/keys, bridge script reference, runtime exports),
 * renders the multi-agent topology, and records a live tool-call audit log.
 */

export class VersionLockGuard {
  constructor(initialVersion = 1) {
    this._version = initialVersion;
  }
  get current() {
    return this._version;
  }
  bump() {
    this._version += 1;
    return this._version;
  }
  verify(expectedVersion) {
    if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== this._version) {
      return {
        ok: false,
        reason: `State version mismatch (expected v${expectedVersion}, current v${this._version}). The page changed since the agent last read it — re-read state before retrying.`,
        currentVersion: this._version
      };
    }
    return { ok: true, currentVersion: this._version };
  }
}

export class AgenticSpecInspector {
  constructor(mountSelector, options = {}) {
    this.mount = typeof mountSelector === "string" ? document.querySelector(mountSelector) : mountSelector;
    this.baseUrl = options.baseUrl || new URL("./", document.URL).href;
    this.auditLog = [];
    this.manifest = null;
    this.network = null;
    this.checks = [];
  }

  recordToolCall({ tool, effect, args, result, durationMs }) {
    this.auditLog.unshift({
      id: `call-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      tool,
      effect,
      ok: result?.ok !== false,
      summary: result?.reason || result?.reservationCode || result?.summary || (result?.ok === false ? "Refused" : "OK"),
      durationMs: Math.round(durationMs),
      args
    });
    if (this.auditLog.length > 25) this.auditLog.pop();
    this.renderAuditLog();
  }

  async runDiagnostics() {
    const targets = [
      {
        label: "agent-manifest.json",
        url: new URL("agent-manifest.json", this.baseUrl).href,
        key: "manifest",
        validate: (txt) => {
          const j = JSON.parse(txt);
          return Array.isArray(j.networks) && j.networks.length > 0 && Boolean(j.networks[0].front_man) ? j : null;
        }
      },
      {
        label: ".well-known/nsdeploy.json",
        url: new URL(".well-known/nsdeploy.json", this.baseUrl).href,
        key: "wellKnown",
        validate: (txt) => { const j = JSON.parse(txt); return j && typeof j === "object" ? j : null; }
      },
      {
        label: ".well-known/nsdeploy-agent.json",
        url: new URL(".well-known/nsdeploy-agent.json", this.baseUrl).href,
        key: "wellKnownAgent",
        validate: (txt) => { const j = JSON.parse(txt); return j && typeof j === "object" ? j : null; }
      },
      {
        label: "links.json",
        url: new URL("links.json", this.baseUrl).href,
        key: "links",
        validate: (txt) => { const j = JSON.parse(txt); return j && j.version === 1 && j.networks ? j : null; }
      },
      {
        label: "bridge/action-bridge.html",
        url: new URL("bridge/action-bridge.html", this.baseUrl).href,
        key: "bridge",
        validate: (txt) => txt.includes("action-bridge.js") ? true : null
      },
      {
        label: "runtime/index.js",
        url: new URL("runtime/index.js", this.baseUrl).href,
        key: "runtime",
        validate: (txt) => txt.includes("boot") ? true : null
      }
    ];

    this.checks = [];
    for (const t of targets) {
      try {
        const res = await fetch(t.url, { cache: "no-store" });
        const text = res.ok ? await res.text() : "";
        const valid = res.ok ? t.validate(text) : null;
        if (t.key === "manifest" && valid) this.manifest = valid;
        this.checks.push({
          label: t.label,
          ok: Boolean(res.ok && valid),
          detail: res.ok ? (valid ? `HTTP ${res.status} · valid` : `HTTP ${res.status} · invalid`) : `HTTP ${res.status}`
        });
      } catch {
        this.checks.push({ label: t.label, ok: false, detail: "ERR" });
      }
    }

    if (this.manifest?.networks?.[0]?.hocon) {
      const netLabel = this.manifest.networks[0].hocon.replace("./", "");
      try {
        const netUrl = new URL(this.manifest.networks[0].hocon, this.baseUrl).href;
        const res = await fetch(netUrl, { cache: "no-store" });
        const j = res.ok ? await res.json() : null;
        const valid = Boolean(j && Array.isArray(j.tools) && j.tools.length > 0);
        if (valid) this.network = j;
        this.checks.push({
          label: netLabel,
          ok: valid,
          detail: valid ? `HTTP ${res.status} · valid` : "invalid"
        });
      } catch {
        this.checks.push({ label: netLabel, ok: false, detail: "ERR" });
      }
    }

    this.render();
    return { checks: this.checks, manifest: this.manifest, network: this.network };
  }

  render() {
    if (!this.mount) return;
    const allTools = this.network?.tools || [];
    const tools = allTools.filter(t => !String(t.name || "").startsWith("website_"));
    const passed = this.checks.filter(c => c.ok).length;
    const total = this.checks.length;

    const checksHtml = this.checks.map(c => `
      <div class="asi-check ${c.ok ? "asi-pass" : "asi-fail"}">
        <span class="asi-dot"></span>
        <code>${this._esc(c.label)}</code>
        <span class="asi-badge">${this._esc(c.detail)}</span>
      </div>
    `).join("");

    const agentsHtml = tools.map((agent, idx) => {
      const subTools = (agent.tools || []).map(t => {
        const isSite = t.startsWith("website_");
        return `<span class="asi-pill ${isSite ? "asi-pill-tool" : "asi-pill-agent"}">${this._esc(t)}</span>`;
      }).join("");
      return `
        <div class="asi-agent-card ${idx === 0 ? "asi-frontman" : ""}">
          <div class="asi-agent-head">
            <strong>${this._esc(agent.name)}</strong>
            <span class="asi-role">${idx === 0 ? "Front-Man" : "Specialist"}</span>
          </div>
          <p class="asi-agent-desc">${this._esc(agent.function?.description || "")}</p>
          <div class="asi-pills">${subTools}</div>
        </div>
      `;
    }).join("");

    this.mount.innerHTML = `
      <div class="asi-shell">
        <div class="asi-top">
          <div>
            <span class="asi-kicker">OPEN-SOURCE COMMUNITY TOOL · MIT</span>
            <h3>Agentic Spec Inspector <span class="asi-score">${passed}/${total} Spec Artifacts Validated</span></h3>
          </div>
          <button type="button" class="asi-refresh" data-asi-refresh>Re-verify Spec</button>
        </div>
        <div class="asi-grid">
          <div class="asi-col">
            <h4>1. Open Agentic Web Artifacts</h4>
            <div class="asi-checks">${checksHtml}</div>
          </div>
          <div class="asi-col">
            <h4>2. Multi-Agent Topology (${tools.length} Agents)</h4>
            <div class="asi-agents">${agentsHtml}</div>
          </div>
        </div>
        <div class="asi-audit-wrap">
          <h4>3. Live Tool-Call Audit Log</h4>
          <div class="asi-audit-list" data-asi-audit aria-live="polite"></div>
        </div>
      </div>
    `;

    this.mount.querySelector("[data-asi-refresh]")?.addEventListener("click", () => this.runDiagnostics());
    this.renderAuditLog();
  }

  renderAuditLog() {
    if (!this.mount) return;
    const list = this.mount.querySelector("[data-asi-audit]");
    if (!list) return;
    if (this.auditLog.length === 0) {
      list.innerHTML = `<p class="asi-empty">No tool calls yet. Use any calculator, booking button, or ask the AI assistant to see live tool-call traces here.</p>`;
      return;
    }
    list.innerHTML = this.auditLog.map(entry => `
      <div class="asi-log-row ${entry.ok ? "ok" : "err"}">
        <span class="asi-time">${this._esc(entry.at)}</span>
        <code class="asi-tool-name">website_${this._esc(entry.tool)}</code>
        <span class="asi-effect asi-eff-${this._esc(entry.effect)}">${this._esc(entry.effect)}</span>
        <span class="asi-summary">${this._esc(entry.summary)}</span>
        <span class="asi-ms">${entry.durationMs}ms</span>
      </div>
    `).join("");
  }

  _esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
}
