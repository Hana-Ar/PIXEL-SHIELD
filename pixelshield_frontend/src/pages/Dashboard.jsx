import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, RefreshCw } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import useAutoRefresh from "../hooks/useAutoRefresh";
import { timeAgo, toApiDateTime } from "../utils/format";
import { AttackTypes, SeverityDonut, TopAttackers } from "../components/SocCharts";
import {
  KpiTiles,
  LevelBars,
  LiveStream,
  PriorityQueue,
  ResponsePerformance,
  RulesPanel,
  SimulationLab,
  StackedTrend,
  ThreatBanner,
  WeekHeatmap,
} from "../components/DashCharts";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

function Dashboard() {
  const { user } = useAuth();
  const isReader = user?.role === "USER"; // lecteur : indicateurs seulement, pas d'IP ni de logs
  const canSimulate = user?.role === "ADMIN" || user?.role === "ANALYST";

  const [days, setDays] = useState(30);
  const [kpi, setKpi] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [ages, setAges] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [live, setLive] = useState(true);
  const [toast, setToast] = useState(null);
  const [blockingIp, setBlockingIp] = useState("");
  const [, forceTick] = useState(0);

  const load = useCallback(
    async (silent = false) => {
      if (!user) return;
      try {
        silent ? setRefreshing(true) : setLoading(true);

        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - (days - 1));
        start.setHours(0, 0, 0, 0);
        const params = { start: toApiDateTime(start), end: toApiDateTime(end) };

        const requests = [api.get("/kpi", { params }).then((r) => r.data)];
        if (!isReader) {
          requests.push(api.get("/alerts").then((r) => r.data));
          requests.push(api.get("/logs").then((r) => r.data));
        }
        const [kpiData, alertsData, logsData] = await Promise.all(requests);

        setKpi(kpiData);
        if (!isReader) {
          const list = Array.isArray(alertsData) ? alertsData : [];
          setAlerts(list);

          // Anciennete des alertes ouvertes (calculee ici, pas pendant le rendu)
          const buckets = { "< 1 h": 0, "1 - 24 h": 0, "> 24 h": 0 };
          const now = Date.now();
          list
            .filter((a) => !a.resolved)
            .forEach((a) => {
              const h = (now - new Date(a.createdAt).getTime()) / 3600000;
              if (h < 1) buckets["< 1 h"]++;
              else if (h < 24) buckets["1 - 24 h"]++;
              else buckets["> 24 h"]++;
            });
          setAges(buckets);
          setLogs(Array.isArray(logsData) ? logsData : []);
        }
        setError("");
        setUpdatedAt(new Date());
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(err?.userMessage || "Unable to load security data. Please check the backend connection.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [days, isReader, user]
  );

  // Premier chargement + polling toutes les 10 s (en pause si onglet cache ou LIVE desactive)
  useAutoRefresh(load, { intervalMs: 10000, enabled: live });

  // Recharge immediatement quand la periode (ou l'utilisateur) change ; le 1er chargement est fait par le hook
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    const timer = setTimeout(() => load(true), 0);
    return () => clearTimeout(timer);
  }, [load]);

  // Met a jour l'affichage "Updated Xs ago" sans appeler l'API
  useAutoRefresh(() => forceTick((t) => t + 1), { intervalMs: 5000, enabled: true });

  const blockIp = async (ip) => {
    try {
      setBlockingIp(ip);
      await api.post("/blocked-ips", { ipAddress: ip, reason: "Blocked from dashboard", durationMinutes: 60 });
      setToast({ ok: true, text: `${ip} blocked for 60 minutes.` });
      await load(true);
    } catch (err) {
      console.error(err);
      setToast({ ok: false, text: err?.response?.data?.message || "Unable to block this IP (loopback or your own IP cannot be blocked)." });
    } finally {
      setBlockingIp("");
    }
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <div className="ds-head">
          <div>
            <div className="page-title">Security Operations</div>
            <div className="page-description">Real-time overview of detected threats, response performance and system activity.</div>
          </div>

          <div className="ds-head-tools">
            <div className="ds-seg" role="group" aria-label="Period">
              {RANGES.map((r) => (
                <button key={r.days} className={days === r.days ? "is-on" : ""} onClick={() => setDays(r.days)}>
                  {r.label}
                </button>
              ))}
            </div>

            <button className={`live-toggle ${live ? "is-live" : ""}`} onClick={() => setLive((v) => !v)} title="Refresh every 10 seconds">
              <span className="live-dot" />
              {live ? "LIVE" : "PAUSED"}
              {live ? <Pause size={11} /> : <Play size={11} />}
            </button>

            <button className="secondary-button" onClick={() => load(true)} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? "spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        <div className="ds-updated">{updatedAt ? `Updated ${timeAgo(updatedAt)}` : "Loading..."}</div>

        {error && <div className="dashboard-error">{error}</div>}
        {toast && <div className={`action-toast ${toast.ok ? "" : "is-error"}`}>{toast.text}</div>}

        {loading ? (
          <div className="loading-container">
            <span className="loading-spinner"></span>
            Loading security data...
          </div>
        ) : (
          kpi && (
            <>
              <ThreatBanner kpi={kpi} canOpenAlerts={!isReader} />
              <KpiTiles kpi={kpi} />

              <div className="ds-grid">
                <section className="panel ds-span-8">
                  <div className="panel-header">Alerts over time</div>
                  <div className="soc-panel-body">
                    <StackedTrend days={kpi.alertsByDay} />
                  </div>
                </section>

                <section className="panel ds-span-4">
                  <div className="panel-header">Severity breakdown</div>
                  <div className="soc-panel-body">
                    <SeverityDonut bySeverity={kpi.alertsBySeverity} />
                  </div>
                </section>

                <section className="panel ds-span-4">
                  <div className="panel-header">Attack types</div>
                  <div className="soc-panel-body">
                    <AttackTypes items={kpi.alertsByType} />
                  </div>
                </section>

                {!isReader && (
                  <section className="panel ds-span-4">
                    <div className="panel-header">Top attacking IPs</div>
                    <div className="soc-panel-body">
                      <TopAttackers items={kpi.topAttackers} onBlock={blockIp} busyIp={blockingIp} />
                    </div>
                  </section>
                )}

                <section className={`panel ${isReader ? "ds-span-8" : "ds-span-4"}`}>
                  <div className="panel-header">Logs by level</div>
                  <div className="soc-panel-body">
                    <LevelBars levels={kpi.logsByLevel} />
                  </div>
                </section>

                <section className="panel ds-span-8">
                  <div className="panel-header">Suspicious activity (weekday x hour)</div>
                  <div className="soc-panel-body">
                    <WeekHeatmap grid={kpi.eventsByWeekdayHour} />
                  </div>
                </section>

                <section className="panel ds-span-4">
                  <div className="panel-header">Response performance</div>
                  <div className="soc-panel-body">
                    <ResponsePerformance kpi={kpi} ages={isReader ? null : ages} />
                  </div>
                </section>

                {!isReader && (
                  <>
                    <section className="panel ds-span-7">
                      <div className="panel-header">
                        Priority queue
                        <Link to="/alerts?status=PENDING" className="ds-link">
                          View all
                        </Link>
                      </div>
                      <div className="soc-panel-body">
                        <PriorityQueue alerts={alerts} />
                      </div>
                    </section>

                    <section className="panel ds-span-5">
                      <div className="panel-header">
                        Live event stream
                        <Link to="/logs" className="ds-link">
                          All logs
                        </Link>
                      </div>
                      <div className="soc-panel-body">
                        <LiveStream logs={logs} />
                      </div>
                    </section>
                  </>
                )}

                <section className={`panel ${canSimulate ? "ds-span-7" : "ds-span-12"}`}>
                  <div className="panel-header">Detection engine</div>
                  <div className="soc-panel-body">
                    <RulesPanel rules={kpi.detectionRules} />
                  </div>
                </section>

                {canSimulate && (
                  <section className="panel ds-span-5">
                    <div className="panel-header">Attack simulation lab</div>
                    <div className="soc-panel-body">
                      <SimulationLab onDone={() => load(true)} />
                    </div>
                  </section>
                )}
              </div>
            </>
          )
        )}
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;