import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Ban,
  CheckCircle,
  Gauge,
  ShieldAlert,
  Timer,
} from "lucide-react";

import {
  SEVERITY_COLORS,
  SEVERITY_ORDER,
  fmtMinutes,
  fmtSeconds,
  severityBadgeClass,
} from "../utils/format";

/* =========================================================
   Visualisations "SOC" — SVG / HTML pur, sans dépendance.
   ========================================================= */

/* ---------------------------------------------------------
   KPI STRIP
   --------------------------------------------------------- */

function KpiTile({ icon: Icon, label, value, hint, tone = "neutral", title }) {
  return (
    <div className={`soc-kpi soc-kpi-${tone}`} title={title}>
      <div className="soc-kpi-top">
        <span className="soc-kpi-label">{label}</span>
        <span className="soc-kpi-icon">
          <Icon size={15} />
        </span>
      </div>
      <div className="soc-kpi-value">{value}</div>
      <div className="soc-kpi-hint">{hint}</div>
    </div>
  );
}

export function KpiStrip({ kpi }) {
  if (!kpi) return null;

  return (
    <section className="soc-kpis" aria-label="Security KPIs">
      <KpiTile
        icon={Timer}
        label="MTTD"
        value={fmtSeconds(kpi.mttdSeconds)}
        hint="Mean time to detect"
        title="Temps moyen entre le premier événement malveillant et la création de l'alerte"
      />
      <KpiTile
        icon={Gauge}
        label="MTTR"
        value={fmtMinutes(kpi.mttrMinutes)}
        hint="Mean time to resolve"
        title="Temps moyen entre la création d'une alerte et sa clôture"
      />
      <KpiTile
        icon={ShieldAlert}
        label="OPEN CRITICAL"
        value={kpi.openCriticalAlerts}
        hint={`${kpi.openAlerts} open alert${kpi.openAlerts !== 1 ? "s" : ""} in total`}
        tone={kpi.openCriticalAlerts > 0 ? "danger" : "ok"}
      />
      <KpiTile
        icon={CheckCircle}
        label="RESOLUTION RATE"
        value={`${kpi.resolutionRate}%`}
        hint={`${kpi.resolvedAlerts} of ${kpi.totalAlerts} alerts resolved`}
        tone={kpi.totalAlerts > 0 && kpi.resolutionRate >= 80 ? "ok" : "neutral"}
      />
      <KpiTile
        icon={Ban}
        label="BLOCKED IPS"
        value={kpi.blockedIpsActive}
        hint={`${kpi.blockedIpsAutomatic} automatic · ${kpi.blockedRequests} request${
          kpi.blockedRequests !== 1 ? "s" : ""
        } denied`}
        tone={kpi.blockedIpsActive > 0 ? "warn" : "neutral"}
      />
    </section>
  );
}

/* ---------------------------------------------------------
   ALERT TREND (courbe par jour, total + critiques)
   --------------------------------------------------------- */

const TREND_W = 640;
const TREND_H = 230;
const TREND_M = { l: 34, r: 14, t: 14, b: 28 };

function niceMax(value) {
  return Math.max(4, Math.ceil(value / 4) * 4);
}

export function AlertTrend({ days = [] }) {
  const [hover, setHover] = useState(null);

  const n = days.length;
  const innerW = TREND_W - TREND_M.l - TREND_M.r;
  const innerH = TREND_H - TREND_M.t - TREND_M.b;
  const max = niceMax(Math.max(0, ...days.map((d) => d.total)));
  const hasData = days.some((d) => d.total > 0);

  const x = (i) => TREND_M.l + (n <= 1 ? innerW / 2 : (i * innerW) / (n - 1));
  const y = (v) => TREND_M.t + innerH - (v / max) * innerH;
  const baseline = TREND_M.t + innerH;

  const linePoints = (key) =>
    days.map((d, i) => `${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");

  const areaPath =
    n > 0
      ? `M ${x(0).toFixed(1)} ${baseline} ` +
        days.map((d, i) => `L ${x(i).toFixed(1)} ${y(d.total).toFixed(1)}`).join(" ") +
        ` L ${x(n - 1).toFixed(1)} ${baseline} Z`
      : "";

  const ticks = [0, 1, 2, 3, 4].map((k) => (max * k) / 4);
  const labelEvery = Math.max(1, Math.ceil(n / 6));

  const handleMove = (event) => {
    if (n === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) * TREND_W) / rect.width;
    const index = Math.round(((px - TREND_M.l) / innerW) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, index)));
  };

  const shortDate = (iso) => {
    const [, month, day] = iso.split("-");
    return `${day}/${month}`;
  };

  const hovered = hover !== null && days[hover] ? days[hover] : null;
  const tooltipLeft = hovered
    ? Math.min(86, Math.max(14, (x(hover) / TREND_W) * 100))
    : 0;

  return (
    <div className="soc-chart">
      <div className="soc-legend">
        <span>
          <i className="soc-swatch" style={{ background: "#338ced" }} />
          Alerts
        </span>
        <span>
          <i className="soc-swatch" style={{ background: SEVERITY_COLORS.CRITICAL }} />
          Critical
        </span>
      </div>

      <div className="soc-chart-frame">
        <svg
          viewBox={`0 0 ${TREND_W} ${TREND_H}`}
          role="img"
          aria-label="Number of alerts per day, total and critical"
          onMouseMove={handleMove}
          onMouseLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={TREND_M.l}
                x2={TREND_W - TREND_M.r}
                y1={y(t)}
                y2={y(t)}
                className="soc-grid"
              />
              <text x={TREND_M.l - 8} y={y(t) + 3.5} textAnchor="end" className="soc-axis">
                {t}
              </text>
            </g>
          ))}

          {days.map((d, i) =>
            i % labelEvery === 0 ? (
              <text
                key={d.date}
                x={x(i)}
                y={TREND_H - 8}
                textAnchor="middle"
                className="soc-axis"
              >
                {shortDate(d.date)}
              </text>
            ) : null
          )}

          {n > 0 && <path d={areaPath} fill="#338ced" fillOpacity="0.12" />}
          {n > 0 && (
            <polyline
              points={linePoints("total")}
              fill="none"
              stroke="#338ced"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {n > 0 && (
            <polyline
              points={linePoints("critical")}
              fill="none"
              stroke={SEVERITY_COLORS.CRITICAL}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {n > 0 && (
            <>
              <circle cx={x(n - 1)} cy={y(days[n - 1].total)} r="4" fill="#338ced" className="soc-dot" />
              <circle
                cx={x(n - 1)}
                cy={y(days[n - 1].critical)}
                r="4"
                fill={SEVERITY_COLORS.CRITICAL}
                className="soc-dot"
              />
            </>
          )}

          {hovered && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={TREND_M.t} y2={baseline} className="soc-crosshair" />
              <circle cx={x(hover)} cy={y(hovered.total)} r="4" fill="#338ced" className="soc-dot" />
              <circle
                cx={x(hover)}
                cy={y(hovered.critical)}
                r="4"
                fill={SEVERITY_COLORS.CRITICAL}
                className="soc-dot"
              />
            </g>
          )}
        </svg>

        {hovered && (
          <div className="soc-tooltip" style={{ left: `${tooltipLeft}%` }}>
            <strong>{hovered.date}</strong>
            <span>
              <i className="soc-swatch" style={{ background: "#338ced" }} />
              {hovered.total} alert{hovered.total !== 1 ? "s" : ""}
            </span>
            <span>
              <i className="soc-swatch" style={{ background: SEVERITY_COLORS.CRITICAL }} />
              {hovered.critical} critical
            </span>
          </div>
        )}

        {!hasData && <div className="soc-chart-empty">No alerts in this period</div>}
      </div>

      {hasData && (
        <details className="soc-table-toggle">
          <summary>View as table</summary>
          <div className="soc-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Alerts</th>
                  <th>Critical</th>
                </tr>
              </thead>
              <tbody>
                {days
                  .filter((d) => d.total > 0)
                  .map((d) => (
                    <tr key={d.date}>
                      <td>{d.date}</td>
                      <td>{d.total}</td>
                      <td>{d.critical}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   SEVERITY DONUT
   --------------------------------------------------------- */

export function SeverityDonut({ bySeverity = {} }) {
  const [active, setActive] = useState(null);

  const entries = SEVERITY_ORDER.map((name) => ({
    name,
    count: Number(bySeverity[name] || 0),
    color: SEVERITY_COLORS[name],
  }));
  const total = entries.reduce((sum, e) => sum + e.count, 0);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const visible = entries.filter((e) => e.count > 0);
  const gap = visible.length > 1 ? 3 : 0;

  const segments = visible.map((e, i) => {
    const before = visible
      .slice(0, i)
      .reduce((sum, x) => sum + (x.count / total) * circumference, 0);
    const length = (e.count / total) * circumference;
    return { ...e, dash: Math.max(length - gap, 0.5), offset: -before };
  });

  const shown = active ? entries.find((e) => e.name === active) : null;

  return (
    <div className="soc-donut">
      <div className="soc-donut-figure">
        <svg viewBox="0 0 140 140" role="img" aria-label="Alerts by severity">
          <circle cx="70" cy="70" r={radius} fill="none" className="soc-donut-track" strokeWidth="16" />
          {segments.map((s) => (
            <circle
              key={s.name}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={active === s.name ? 19 : 16}
              strokeDasharray={`${s.dash} ${circumference - s.dash}`}
              strokeDashoffset={s.offset}
              transform="rotate(-90 70 70)"
              onMouseEnter={() => setActive(s.name)}
              onMouseLeave={() => setActive(null)}
            >
              <title>{`${s.name}: ${s.count}`}</title>
            </circle>
          ))}
        </svg>
        <div className="soc-donut-center">
          <strong>{shown ? shown.count : total}</strong>
          <span>{shown ? shown.name.toLowerCase() : "alerts"}</span>
        </div>
      </div>

      <ul className="soc-donut-legend">
        {entries.map((e) => (
          <li
            key={e.name}
            onMouseEnter={() => setActive(e.name)}
            onMouseLeave={() => setActive(null)}
            className={active === e.name ? "is-active" : ""}
          >
            <i className="soc-swatch" style={{ background: e.color }} />
            <span className="soc-legend-name">{e.name}</span>
            <span className="soc-legend-count">{e.count}</span>
            <span className="soc-legend-pct">
              {total > 0 ? Math.round((e.count / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------
   ATTACK TYPES (barres horizontales)
   --------------------------------------------------------- */

export function AttackTypes({ items = [] }) {
  if (items.length === 0) {
    return <div className="soc-empty">No detections in this period</div>;
  }

  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <ul className="soc-hbars">
      {items.map((item) => (
        <li key={item.name} title={`${item.name}: ${item.count}`}>
          <div className="soc-hbar-label">{item.name}</div>
          <div className="soc-hbar-row">
            <div className="soc-hbar-track">
              <div className="soc-hbar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
            </div>
            <span className="soc-hbar-value">{item.count}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------
   TOP ATTACKERS
   --------------------------------------------------------- */

export function TopAttackers({ items = [], onBlock, busyIp }) {
  if (items.length === 0) {
    return <div className="soc-empty">No suspicious source IP in this period</div>;
  }

  const max = Math.max(...items.map((i) => i.alerts), 1);

  return (
    <ul className="soc-attackers">
      {items.map((item, index) => (
        <li key={item.ip}>
          <span className="soc-rank">{index + 1}</span>

          <div className="soc-attacker-main">
            <div className="soc-attacker-top">
              <Link to={`/alerts?ip=${encodeURIComponent(item.ip)}`} className="soc-ip">
                {item.ip}
              </Link>
              <span className={severityBadgeClass(item.maxSeverity)}>{item.maxSeverity}</span>
              {item.blocked && <span className="soc-blocked-pill">BLOCKED</span>}
            </div>

            <div className="soc-hbar-row">
              <div className="soc-hbar-track">
                <div className="soc-hbar-fill" style={{ width: `${(item.alerts / max) * 100}%` }} />
              </div>
              <span className="soc-hbar-value">
                {item.alerts} alert{item.alerts !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {onBlock && !item.blocked && (
            <button
              className="soc-block-button"
              onClick={() => onBlock(item.ip)}
              disabled={busyIp === item.ip}
              title="Block this IP address for 60 minutes"
            >
              <Ban size={13} />
              Block
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------
   HOUR HEATMAP (activité suspecte par heure de la journée)
   --------------------------------------------------------- */

const HEAT_STEPS = ["#1a2433", "#1757ac", "#2370cd", "#338ced", "#84b9f3"];

export function HourHeat({ hours = [] }) {
  const values = Array.from({ length: 24 }, (_, h) => Number(hours[h] || 0));
  const max = Math.max(...values, 0);

  const bucket = (v) => {
    if (v <= 0 || max === 0) return 0;
    return Math.min(4, 1 + Math.floor((v / max) * 3.999));
  };

  if (max === 0) {
    return <div className="soc-empty">No suspicious events recorded</div>;
  }

  return (
    <div className="soc-heat">
      <div className="soc-heat-grid" role="img" aria-label="Suspicious events per hour of day">
        {values.map((v, h) => (
          <div
            key={h}
            className="soc-heat-cell"
            style={{ background: HEAT_STEPS[bucket(v)] }}
            title={`${String(h).padStart(2, "0")}:00 — ${v} event${v !== 1 ? "s" : ""}`}
          >
            <span>{String(h).padStart(2, "0")}</span>
          </div>
        ))}
      </div>

      <div className="soc-heat-legend">
        <span>Fewer</span>
        {HEAT_STEPS.map((c) => (
          <i key={c} className="soc-swatch square" style={{ background: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}