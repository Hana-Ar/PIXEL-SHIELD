import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, FileSpreadsheet, FileText, RefreshCw } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { downloadBlob } from "../utils/format";
import {
  AlertTrend,
  AttackTypes,
  KpiStrip,
  SeverityDonut,
} from "../components/SocCharts";

const PRESETS = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
];

function isoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function Reports() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [report, setReport] = useState(null);
  const [kpi, setKpi] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState("");
  const [error, setError] = useState("");

  const range = () => ({
    start: `${start}T00:00:00`,
    end: `${end}T23:59:59`,
  });

  const applyPreset = (days) => {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - (days - 1));
    setStart(isoDate(from));
    setEnd(isoDate(today));
  };

  const validRange = () => {
    if (!start || !end) {
      setError("Please select both a start and end date.");
      return false;
    }
    if (start > end) {
      setError("The start date must be before the end date.");
      return false;
    }
    return true;
  };

  const generateReport = async () => {
    if (!validRange()) return;

    try {
      setLoading(true);
      setError("");

      const [reportRes, kpiRes] = await Promise.all([
        api.get("/reports", { params: range() }),
        api.get("/kpi", { params: range() }).catch(() => ({ data: null })),
      ]);

      setReport(reportRes.data);
      setKpi(kpiRes.data);
    } catch (err) {
      console.error(err);
      setError("Unable to generate report. This section is available to ADMIN and ANALYST roles.");
    } finally {
      setLoading(false);
    }
  };

  // Téléchargement authentifié : l'intercepteur axios ajoute le JWT,
  // la réponse est un Blob qu'on enregistre via un lien temporaire.
  const exportFile = async (format) => {
    if (!validRange()) return;

    try {
      setExporting(format);
      setError("");

      const response = await api.get(`/reports/export/${format}`, {
        params: range(),
        responseType: "blob",
      });

      downloadBlob(response.data, `pixelshield-report_${start}_${end}.${format}`);
    } catch (err) {
      console.error(err);
      setError(`Unable to export the ${format.toUpperCase()} report.`);
    } finally {
      setExporting("");
    }
  };

  const reset = () => {
    setStart("");
    setEnd("");
    setReport(null);
    setKpi(null);
    setError("");
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <div className="page-heading">
          <div className="page-back">
            <Link to="/dashboard" className="back-dashboard">
              <ArrowLeft size={17} />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div>
            <div className="page-title">Security Reports</div>
            <div className="page-description">
              Generate a summary of security activity over a given period and export it.
            </div>
          </div>

          <button className="secondary-button" onClick={reset}>
            <RefreshCw size={14} />
            Reset
          </button>
        </div>

        {error && <div className="dashboard-error">{error}</div>}

        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="preset-row" style={{ paddingTop: 16 }}>
            <span>Quick range</span>
            {PRESETS.map((p) => (
              <button
                key={p.days}
                type="button"
                className="template-chip"
                onClick={() => applyPreset(p.days)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="report-filters">
            <div className="form-group">
              <label>Start date</label>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>

            <div className="form-group">
              <label>End date</label>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>

            <button className="primary-button" onClick={generateReport} disabled={loading}>
              <FileText size={14} />
              {loading ? "Generating..." : "Generate Report"}
            </button>
          </div>
        </div>

        <div className="panel export-bar">
          <div className="export-bar-text">
            <strong>Export</strong>
            <span>Download the report for the selected period (includes resolution comments).</span>
          </div>

          <div className="export-bar-buttons">
            <button
              className="export-button"
              onClick={() => exportFile("pdf")}
              disabled={!!exporting}
            >
              <Download size={14} />
              {exporting === "pdf" ? "Exporting..." : "Export PDF"}
            </button>

            <button
              className="export-button"
              onClick={() => exportFile("csv")}
              disabled={!!exporting}
            >
              <FileSpreadsheet size={14} />
              {exporting === "csv" ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>

        {report && (
          <>
            <div className="stats-grid" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <div className="stat-label">Total Logs</div>
                <div className="stat-value">{report.totalLogs}</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Total Alerts</div>
                <div className="stat-value">{report.totalAlerts}</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Critical Alerts</div>
                <div className="stat-value">{report.criticalAlerts}</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Unresolved Alerts</div>
                <div className="stat-value">{report.unresolvedAlerts}</div>
              </div>
            </div>

            {kpi && (
              <>
                <KpiStrip kpi={kpi} />

                <div className="soc-grid-2" style={{ marginBottom: 20 }}>
                  <div className="panel">
                    <div className="panel-header">Alerts over the period</div>
                    <div className="soc-panel-body">
                      <AlertTrend days={kpi.alertsByDay} />
                    </div>
                  </div>

                  <div className="panel">
                    <div className="panel-header">Severity breakdown</div>
                    <div className="soc-panel-body">
                      <SeverityDonut bySeverity={kpi.alertsBySeverity} />
                    </div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 20 }}>
                  <div className="panel-header">Attack types</div>
                  <div className="soc-panel-body">
                    <AttackTypes items={kpi.alertsByType} />
                  </div>
                </div>
              </>
            )}

            <div className="panel report-results-panel">
              <h2>Top Alerts</h2>

              {report.topAlerts.length === 0 ? (
                <div className="empty-state">
                  <span>No alerts in this period.</span>
                </div>
              ) : (
                <ul className="report-alert-list">
                  {report.topAlerts.map((alert) => (
                    <li key={alert.id}>
                      <span>
                        [{alert.severity}] {alert.title}
                      </span>
                      <span className={alert.resolved ? "resolved" : "pending"}>
                        {alert.resolved ? "Resolved" : "Unresolved"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Reports;