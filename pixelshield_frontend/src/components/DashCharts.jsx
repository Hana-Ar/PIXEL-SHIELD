import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  CheckCircle,
  Gauge,
  ShieldAlert,
  Timer,
  FileText,
  Zap,
} from "lucide-react";

import api from "../services/api";
import {
  SEVERITY_COLORS,
  SEVERITY_ORDER,
  fmtMinutes,
  fmtSeconds,
  severityBadgeClass,
  timeAgo,
} from "../utils/format";

/* ---------- utilitaires ---------- */

function delta(cur, prev, { lowerIsBetter = false, neutral = false } = {}) {
  if (cur === null || cur === undefined || prev === null || prev === undefined) return null;
  if (prev === 0 && cur === 0) return null;
  if (prev === 0) return { text: "new", tone: "neutral" };
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct === 0) return { text: "= 0%", tone: "neutral" };
  const up = pct > 0;
  const good = lowerIsBetter ? !up : up;
  return { text: `${up ? "▲" : "▼"} ${Math.abs(pct)}%`, tone: neutral ? "neutral" : good ? "good" : "bad" };
}

/* ---------- Bandeau "Threat level" (dynamique) ---------- */

export function ThreatBanner({ kpi, canOpenAlerts }) {
  if (!kpi) return null;

  const critical = kpi.openCriticalAlerts || 0;
  const open = kpi.openAlerts || 0;

  const level = critical > 0 ? "critical" : open > 0 ? "elevated" : "secure";
  const label = { critical: "CRITICAL", elevated: "ELEVATED", secure: "SECURE" }[level];
  const message =
    level === "critical"
      ? `${critical} critical alert${critical !== 1 ? "s" : ""} need${critical === 1 ? "s" : ""} immediate attention`
      : level === "elevated"
      ? `${open} open alert${open !== 1 ? "s" : ""} to review, none critical`
      : "No open alert in the selected period";

  const chip = (text, value, to) =>
    canOpenAlerts && to ? (
      <Link className="ds-chip" to={to}>
        {text} <strong>{value}</strong>
      </Link>
    ) : (
      <span className="ds-chip">
        {text} <strong>{value}</strong>
      </span>
    );

  return (
    <section className={`ds-banner ds-banner-${level}`} aria-live="polite">
      <div className="ds-banner-icon">
        <ShieldAlert size={22} />
      </div>
      <div className="ds-banner-main">
        <div className="ds-banner-kicker">
          THREAT LEVEL <span className="ds-pill">{label}</span>
        </div>
        <div className="ds-banner-title">{message}</div>
      </div>
      <div className="ds-banner-chips">
        {chip("Open critical", critical, "/alerts?severity=CRITICAL&status=PENDING")}
        {chip("Open alerts", open, "/alerts?status=PENDING")}
        {chip("Blocked IPs", kpi.blockedIpsActive ?? 0, "/blocked-ips")}
      </div>
    </section>
  );
}

/* ---------- Tuiles KPI avec variation ---------- */

function Tile({ icon: Icon, label, value, hint, tone = "neutral", change, title }) {
  return (
    <div className={`ds-kpi ds-kpi-${tone}`} title={title}>
      <div className="ds-kpi-top">
        <span className="ds-kpi-label">{label}</span>
        <span className="ds-kpi-icon">
          <Icon size={15} />
        </span>
      </div>
      <div className="ds-kpi-value">{value}</div>
      <div className="ds-kpi-foot">
        <span className="ds-kpi-hint">{hint}</span>
        {change && <span className={`ds-delta ds-delta-${change.tone}`}>{change.text}</span>}
      </div>
    </div>
  );
}

export function KpiTiles({ kpi }) {
  if (!kpi) return null;
  const warn = kpi.logsByLevel?.WARNING ?? 0;

  return (
    <section className="ds-kpis" aria-label="Key indicators">
      <Tile
        icon={FileText}
        label="TOTAL LOGS"
        value={kpi.totalLogs}
        hint="vs previous period"
        change={delta(kpi.totalLogs, kpi.previousTotalLogs, { neutral: true })}
      />
      <Tile
        icon={Activity}
        label="TOTAL ALERTS"
        value={kpi.totalAlerts}
        hint={`${kpi.resolvedAlerts} resolved`}
        change={delta(kpi.totalAlerts, kpi.previousTotalAlerts, { lowerIsBetter: true })}
      />
      <Tile
        icon={ShieldAlert}
        label="OPEN CRITICAL"
        value={kpi.openCriticalAlerts}
        hint={`${kpi.openAlerts} open in total`}
        tone={kpi.openCriticalAlerts > 0 ? "danger" : "ok"}
      />
      <Tile icon={Gauge} label="WARNING LOGS" value={warn} hint="level WARNING" tone={warn > 0 ? "warn" : "neutral"} />
      <Tile
        icon={Timer}
        label="MTTD"
        value={fmtSeconds(kpi.mttdSeconds)}
        hint="mean time to detect"
        change={delta(kpi.mttdSeconds, kpi.previousMttdSeconds, { lowerIsBetter: true })}
        title="Premier evenement malveillant -> creation de l'alerte"
      />
      <Tile
        icon={CheckCircle}
        label="MTTR"
        value={fmtMinutes(kpi.mttrMinutes)}
        hint="mean time to resolve"
        change={delta(kpi.mttrMinutes, kpi.previousMttrMinutes, { lowerIsBetter: true })}
        title="Creation de l'alerte -> cloture"
      />
    </section>
  );
}

/* ---------- Alertes dans le temps (barres empilees par gravite) ---------- */

const W = 640;
const H = 240;
const M = { l: 34, r: 12, t: 12, b: 28 };

export function StackedTrend({ days = [] }) {
  const [hover, setHover] = useState(null);
  const n = days.length;
  const innerW = W - M.l - M.r;
  const innerH = H - M.t - M.b;
  const max = Math.max(4, Math.ceil(Math.max(0, ...days.map((d) => d.total)) / 4) * 4);
  const slot = n > 0 ? innerW / n : innerW;
  const barW = Math.max(2, Math.min(26, slot * 0.68));
  const y = (v) => M.t + innerH - (v / max) * innerH;
  const cx = (i) => M.l + slot * i + slot / 2;
  const hasData = days.some((d) => d.total > 0);
  const labelEvery = Math.max(1, Math.ceil(n / 7));
  const layers = [
    ["low", "LOW"],
    ["medium", "MEDIUM"],
    ["high", "HIGH"],
    ["critical", "CRITICAL"],
  ];

  const onMove = (e) => {
    if (!n) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) * W) / r.width;
    setHover(Math.min(n - 1, Math.max(0, Math.floor((px - M.l) / slot))));
  };

  const hv = hover !== null ? days[hover] : null;

  return (
    <div className="ds-chart">
      <div className="ds-legend">
        {SEVERITY_ORDER.map((s) => (
          <span key={s}>
            <i style={{ background: SEVERITY_COLORS[s] }} />
            {s}
          </span>
        ))}
      </div>
      <div className="ds-chart-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Alerts per day by severity" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
          {[0, 1, 2, 3, 4].map((k) => {
            const v = (max * k) / 4;
            return (
              <g key={k}>
                <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} className="soc-grid" />
                <text x={M.l - 8} y={y(v) + 3.5} textAnchor="end" className="soc-axis">
                  {v}
                </text>
              </g>
            );
          })}
          {days.map((d, i) => {
            let acc = 0;
            return (
              <g key={d.date} opacity={hover === null || hover === i ? 1 : 0.55}>
                {layers.map(([key, name]) => {
                  const v = d[key] || 0;
                  if (!v) return null;
                  const top = y(acc + v);
                  const h = y(acc) - top;
                  acc += v;
                  return <rect key={key} x={cx(i) - barW / 2} y={top} width={barW} height={Math.max(h, 1)} fill={SEVERITY_COLORS[name]} rx="1.5" />;
                })}
                {i % labelEvery === 0 && (
                  <text x={cx(i)} y={H - 9} textAnchor="middle" className="soc-axis">
                    {d.date.slice(8, 10)}/{d.date.slice(5, 7)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {hv && (
          <div className="soc-tooltip" style={{ left: `${Math.min(86, Math.max(14, (cx(hover) / W) * 100))}%` }}>
            <strong>{hv.date}</strong>
            <span>{hv.total} alert{hv.total !== 1 ? "s" : ""}</span>
            {layers
              .slice()
              .reverse()
              .map(([key, name]) => (
                <span key={key}>
                  <i className="soc-swatch" style={{ background: SEVERITY_COLORS[name] }} />
                  {name} {hv[key] || 0}
                </span>
              ))}
          </div>
        )}
        {!hasData && <div className="soc-chart-empty">No alerts in this period</div>}
      </div>
    </div>
  );
}

/* ---------- Heatmap jour de semaine x heure ---------- */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WeekHeatmap({ grid = [] }) {
  const rows = DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => Number(grid?.[d]?.[h] || 0)));
  const max = Math.max(0, ...rows.flat());

  if (max === 0) return <div className="soc-empty">No suspicious event recorded in this period</div>;

  return (
    <div className="ds-heat">
      <div className="ds-heat-hours">
        <span />
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h}>{h % 3 === 0 ? String(h).padStart(2, "0") : ""}</span>
        ))}
      </div>
      {rows.map((row, d) => (
        <div className="ds-heat-row" key={DAYS[d]}>
          <span className="ds-heat-day">{DAYS[d]}</span>
          {row.map((v, h) => (
            <i
              key={h}
              className="ds-heat-cell"
              style={{ background: v ? `color-mix(in srgb, var(--blue) ${15 + Math.round((v / max) * 80)}%, var(--track))` : "var(--track)" }}
              title={`${DAYS[d]} ${String(h).padStart(2, "0")}:00 - ${v} event${v !== 1 ? "s" : ""}`}
            />
          ))}
        </div>
      ))}
      <div className="ds-heat-legend">
        <span>Fewer</span>
        {[0, 25, 50, 75, 95].map((p) => (
          <i key={p} className="ds-heat-cell" style={{ background: p ? `color-mix(in srgb, var(--blue) ${p}%, var(--track))` : "var(--track)" }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

/* ---------- Logs par niveau ---------- */

export function LevelBars({ levels = {} }) {
  const items = [
    ["INFO", "var(--sev-low)"],
    ["WARNING", "var(--sev-medium)"],
    ["CRITICAL", "var(--sev-critical)"],
  ].map(([name, color]) => ({ name, color, count: Number(levels[name] || 0) }));
  const total = items.reduce((s, i) => s + i.count, 0);
  if (total === 0) return <div className="soc-empty">No log in this period</div>;
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <ul className="ds-levels">
      {items.map((i) => (
        <li key={i.name}>
          <span className="ds-level-name">{i.name}</span>
          <div className="soc-hbar-track">
            <div className="soc-hbar-fill" style={{ width: `${(i.count / max) * 100}%`, background: i.color }} />
          </div>
          <span className="soc-hbar-value">{i.count}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Performance de reponse (MTTD / MTTR vs objectifs) ---------- */

function TargetBar({ label, value, target, fmt, unitLabel }) {
  if (value === null || value === undefined) {
    return (
      <div className="ds-target">
        <div className="ds-target-head">
          <span>{label}</span>
          <span className="ds-muted">No data yet</span>
        </div>
        <div className="soc-hbar-track" />
      </div>
    );
  }
  const ok = value <= target;
  const pct = Math.min(100, (value / Math.max(target, 0.0001)) * 100);
  return (
    <div className="ds-target">
      <div className="ds-target-head">
        <span>{label}</span>
        <span>
          <strong>{fmt(value)}</strong> <span className="ds-muted">/ target {unitLabel}</span>
        </span>
      </div>
      <div className="soc-hbar-track">
        <div className="soc-hbar-fill" style={{ width: `${pct}%`, background: ok ? "var(--c-green)" : "var(--sev-high)" }} />
      </div>
      <div className={`ds-target-state ${ok ? "ok" : "ko"}`}>{ok ? "Within target" : "Above target"}</div>
    </div>
  );
}

export function ResponsePerformance({ kpi, ages }) {
  if (!kpi) return null;
  const age = ages || { "< 1 h": 0, "1 - 24 h": 0, "> 24 h": 0 };

  return (
    <div className="ds-perf">
      <TargetBar label="MTTD" value={kpi.mttdSeconds} target={kpi.mttdTargetSeconds} fmt={fmtSeconds} unitLabel={fmtSeconds(kpi.mttdTargetSeconds)} />
      <TargetBar label="MTTR" value={kpi.mttrMinutes} target={kpi.mttrTargetMinutes} fmt={fmtMinutes} unitLabel={fmtMinutes(kpi.mttrTargetMinutes)} />
      {ages && (
        <div className="ds-age">
          <div className="ds-muted">Open alerts by age</div>
          <div className="ds-age-row">
            {Object.entries(age).map(([k, v]) => (
              <div key={k} className={v > 0 && k === "> 24 h" ? "bad" : ""}>
                <strong>{v}</strong>
                <span>{k}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Detection engine : regles reellement implementees ---------- */

export function RulesPanel({ rules = [] }) {
  if (rules.length === 0) return <div className="soc-empty">No rule information</div>;
  return (
    <ul className="ds-rules">
      {rules.map((r) => (
        <li key={r.name}>
          <div className="ds-rule-main">
            <div className="ds-rule-name">{r.name}</div>
            <div className="ds-rule-desc">{r.description}</div>
          </div>
          <div className="ds-rule-side">
            <span className={`ds-rule-state ${r.enabled ? "on" : "off"}`}>{r.enabled ? "ACTIVE" : "DISABLED"}</span>
            <span className="ds-rule-count">
              <strong>{r.triggered}</strong> triggered
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- File de priorite (alertes ouvertes) ---------- */

export function PriorityQueue({ alerts = [] }) {
  const rank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  const open = alerts
    .filter((a) => !a.resolved)
    .sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9) || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  if (open.length === 0)
    return (
      <div className="soc-empty">
        <CheckCircle size={22} />
        <div>No open alert. Nothing to triage.</div>
      </div>
    );

  return (
    <ul className="ds-queue">
      {open.map((a) => (
        <li key={a.id} className={`sev-${String(a.severity).toLowerCase()}`}>
          <Link to={`/alerts/${a.id}`}>
            <span className={severityBadgeClass(a.severity)}>{a.severity}</span>
            <span className="ds-queue-title">{a.title}</span>
            <span className="ds-queue-ip">{a.sourceIp}</span>
            <span className="ds-queue-time">{timeAgo(a.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Flux d'evenements (derniers logs) ---------- */

export function LiveStream({ logs = [] }) {
  const items = logs.slice(0, 8);
  if (items.length === 0) return <div className="soc-empty">No log received yet</div>;
  const cls = { CRITICAL: "critical", WARNING: "warning", INFO: "info" };
  return (
    <ul className="ds-stream">
      {items.map((l) => (
        <li key={l.id}>
          <span className={`ds-lvl ds-lvl-${cls[l.level] || "info"}`}>{l.level}</span>
          <span className="ds-stream-msg" title={l.message}>
            {l.message}
          </span>
          <span className="ds-stream-meta">
            {l.ipAddress} · {timeAgo(l.timestamp)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Laboratoire de simulation (demo controlee) ---------- */

// IP reservees a la documentation (RFC 5737) : aucune vraie machine n'est visee.
const randomDocIp = () => `203.0.113.${1 + Math.floor(Math.random() * 250)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SCENARIOS = [
  {
    id: "brute",
    label: "Brute force",
    desc: "6 failed logins from one IP",
    build: (ip) =>
      Array.from({ length: 6 }, () => ({
        source: "SIMULATION-auth",
        ipAddress: ip,
        level: "WARNING",
        message: "[SIMULATION] Login failed for user admin",
        username: "admin",
      })),
  },
  {
    id: "stuffing",
    label: "Credential stuffing",
    desc: "9 different accounts from one IP",
    build: (ip) =>
      Array.from({ length: 9 }, (_, i) => ({
        source: "SIMULATION-auth",
        ipAddress: ip,
        level: "WARNING",
        message: `[SIMULATION] Login failed for user victim${i}`,
        username: `victim${i}`,
      })),
  },
  {
    id: "portscan",
    label: "Port scan",
    desc: "10 different ports from one IP",
    build: (ip) =>
      Array.from({ length: 10 }, (_, i) => ({
        source: "SIMULATION-firewall",
        ipAddress: ip,
        level: "WARNING",
        message: `[SIMULATION] Connection attempt denied on port ${20 + i}`,
        port: 20 + i,
      })),
  },
  {
    id: "critical",
    label: "Critical event",
    desc: "1 CRITICAL log",
    build: (ip) => [
      {
        source: "SIMULATION-db",
        ipAddress: ip,
        level: "CRITICAL",
        message: "[SIMULATION] Unauthorized access to the database",
      },
    ],
  },
  {
    id: "sqli",
    label: "SQL injection",
    desc: "1 request with an SQL payload",
    build: (ip) => [
      {
        source: "SIMULATION-web",
        ipAddress: ip,
        level: "WARNING",
        message: "[SIMULATION] HTTP GET /products?id=1' OR 1=1 --",
      },
    ],
  },
  {
    id: "xss",
    label: "XSS",
    desc: "1 request with a script tag",
    build: (ip) => [
      {
        source: "SIMULATION-web",
        ipAddress: ip,
        level: "WARNING",
        message: "[SIMULATION] HTTP GET /search?q=<script>alert(1)</script>",
      },
    ],
  },
  {
    id: "traversal",
    label: "Path traversal",
    desc: "1 request reading a system file",
    build: (ip) => [
      {
        source: "SIMULATION-web",
        ipAddress: ip,
        level: "WARNING",
        message: "[SIMULATION] HTTP GET /download?file=../../etc/passwd",
      },
    ],
  },
];

export function SimulationLab({ onDone }) {
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState(null);

  const run = async (scenario) => {
    const ip = randomDocIp();
    setBusy(scenario.id);
    setMsg(null);
    try {
      const events = scenario.build(ip);
      for (const ev of events) {
        await api.post("/logs", ev);
        await sleep(120);
      }
      setMsg({ ok: true, text: `${events.length} simulated event(s) sent from ${ip}. The detection engine analysed them: check the alert queue.` });
      onDone?.();
    } catch (err) {
      console.error(err);
      setMsg({ ok: false, text: err?.userMessage || "Simulation failed. Is the backend running and is your role ADMIN or ANALYST?" });
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="ds-sim">
      <p className="ds-sim-note">
        <span className="ds-pill ds-pill-sim">SIMULATION</span> Controlled test: events are sent to the real log endpoint
        (<code>POST /api/logs</code>) with a documentation IP (203.0.113.x) and a <code>[SIMULATION]</code> prefix. They go through the
        real detection engine. Local / authorised test environment only.
      </p>
      <div className="ds-sim-buttons">
        {SCENARIOS.map((s) => (
          <button key={s.id} className="ds-sim-btn" onClick={() => run(s)} disabled={!!busy}>
            <Zap size={14} />
            <span>
              <strong>{busy === s.id ? "Sending..." : s.label}</strong>
              <small>{s.desc}</small>
            </span>
          </button>
        ))}
      </div>
      {msg && <div className={`action-toast ${msg.ok ? "" : "is-error"}`}>{msg.text}</div>}
    </div>
  );
}