import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  CheckCircle,
  Clock,
  Gauge,
  Globe,
  ShieldAlert,
  Unlock,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { fmtSeconds, formatDateTime, severityBadgeClass } from "../utils/format";

const MIN_COMMENT_LENGTH = 5;
const MAX_COMMENT_LENGTH = 2000;

// Commentaires types : un clic pré-remplit la zone de texte (modifiable ensuite)
const COMMENT_TEMPLATES = [
  "False positive - legitimate traffic confirmed.",
  "Confirmed attack - source IP blocked.",
  "Handled by the network team, no further action required.",
  "Test / simulation activity.",
];

const BLOCK_DURATIONS = [
  { label: "1 hour", value: 60 },
  { label: "24 hours", value: 1440 },
  { label: "7 days", value: 10080 },
  { label: "Permanent", value: 0 },
];

function AlertDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alert, setAlert] = useState(null);
  const [riskScore, setRiskScore] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [comment, setComment] = useState("");
  const [blockDuration, setBlockDuration] = useState(60);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  /*
   * ---------------------------------------------------------
   * LOAD
   * ---------------------------------------------------------
   */

  const loadAlert = useCallback(async () => {
    try {
      const [alertsResponse, blocksResponse] = await Promise.all([
        api.get("/alerts"),
        api.get("/blocked-ips").catch(() => ({ data: [] })),
      ]);

      const found = alertsResponse.data.find(
        (item) => String(item.id) === String(id)
      );

      if (!found) {
        setError("Alert not found.");
        setAlert(null);
      } else {
        setAlert(found);
        setBlocks(Array.isArray(blocksResponse.data) ? blocksResponse.data : []);
        setError("");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load alert.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAlert();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadAlert]);

  useEffect(() => {
    if (!alert?.sourceIp) return;

    api
      .get(`/risk-score/${alert.sourceIp}`)
      .then((res) => setRiskScore(res.data))
      .catch((err) => console.error("Risk score error:", err));
  }, [alert?.sourceIp]);

  /*
   * ---------------------------------------------------------
   * ACTIONS
   * ---------------------------------------------------------
   */

  const resolveAlert = async () => {
    const trimmed = comment.trim();

    if (trimmed.length < MIN_COMMENT_LENGTH) {
      setActionError(
        `A resolution comment is required (at least ${MIN_COMMENT_LENGTH} characters).`
      );
      return;
    }

    try {
      setBusy(true);
      setActionError("");

      await api.put(`/alerts/${id}/resolve`, { comment: trimmed });

      setComment("");
      await loadAlert();
    } catch (err) {
      console.error(err);
      setActionError(
        "Unable to resolve this alert. Make sure your account has the required role."
      );
    } finally {
      setBusy(false);
    }
  };

  const blockIp = async () => {
    try {
      setBusy(true);
      setActionError("");

      await api.post("/blocked-ips", {
        ipAddress: alert.sourceIp,
        reason: `Blocked manually from alert #${alert.id} (${alert.title})`,
        durationMinutes: blockDuration,
        alertId: alert.id,
      });

      await loadAlert();
    } catch (err) {
      console.error(err);
      setActionError(
        "Unable to block this IP. Loopback addresses and your own IP cannot be blocked."
      );
    } finally {
      setBusy(false);
    }
  };

  const unblockIp = async (blockId) => {
    try {
      setBusy(true);
      setActionError("");

      await api.delete(`/blocked-ips/${blockId}`);

      await loadAlert();
    } catch (err) {
      console.error(err);
      setActionError("Unable to unblock this IP.");
    } finally {
      setBusy(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * DERIVED DATA
   * ---------------------------------------------------------
   */

  const ipBlocks = useMemo(
    () => (alert ? blocks.filter((b) => b.ipAddress === alert.sourceIp) : []),
    [blocks, alert]
  );

  const activeBlock = ipBlocks.find((b) => b.status === "ACTIVE") || null;

  const timeline = useMemo(() => {
    if (!alert) return [];

    const events = [];
    const created = new Date(alert.createdAt).getTime();
    const first = alert.firstSeenAt ? new Date(alert.firstSeenAt).getTime() : null;

    if (first) {
      events.push({
        key: "first",
        cls: "t-open",
        title: "First malicious event observed",
        at: alert.firstSeenAt,
      });
    }

    events.push({
      key: "created",
      cls: "t-detect",
      title: "Alert raised by the detection engine",
      at: alert.createdAt,
      meta: first ? `Detected ${fmtSeconds(Math.max(0, (created - first) / 1000))} after the first event` : null,
    });

    const reference = first || created;

    ipBlocks
      .filter(
        (b) =>
          b.relatedAlertId === alert.id ||
          new Date(b.blockedAt).getTime() >= reference - 1000
      )
      .forEach((b) => {
        events.push({
          key: `block-${b.id}`,
          cls: "t-block",
          title: b.automatic ? "IP blocked automatically" : "IP blocked manually",
          at: b.blockedAt,
          meta: `by ${b.blockedBy} · ${
            b.expiresAt ? `until ${formatDateTime(b.expiresAt)}` : "permanent"
          }${b.hits ? ` · ${b.hits} request(s) denied` : ""}`,
        });

        if (b.unblockedAt) {
          events.push({
            key: `unblock-${b.id}`,
            cls: "t-block",
            title: b.status === "EXPIRED" ? "Block expired" : "IP unblocked",
            at: b.unblockedAt,
            meta: b.unblockedBy ? `by ${b.unblockedBy}` : null,
          });
        }
      });

    if (alert.resolved) {
      events.push({
        key: "resolved",
        cls: "t-resolve",
        title: "Incident closed",
        at: alert.resolvedAt,
        meta: alert.resolvedBy ? `by ${alert.resolvedBy}` : null,
      });
    }

    return events.sort((a, b) => {
      if (!a.at) return 1;
      if (!b.at) return -1;
      return new Date(a.at) - new Date(b.at);
    });
  }, [alert, ipBlocks]);

  /*
   * ---------------------------------------------------------
   * RENDER
   * ---------------------------------------------------------
   */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-container">
          <span className="loading-spinner"></span>
          Loading alert...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate("/alerts")}>
          <ArrowLeft size={15} />
          Back to Alerts
        </button>

        {error ? (
          <div className="dashboard-error">{error}</div>
        ) : (
          <div className="alert-details-layout">
            <div className="panel alert-details-main">
              <div className="details-header">
                <div className="details-icon">
                  <ShieldAlert size={22} />
                </div>

                <div>
                  <div className="details-kicker">SECURITY ALERT #{alert.id}</div>
                  <h1>{alert.title}</h1>
                </div>
              </div>

              <div className="details-badges">
                <span className={severityBadgeClass(alert.severity)}>
                  {alert.severity}
                </span>

                <span
                  className={
                    alert.resolved
                      ? "status-pill resolved-pill"
                      : "status-pill pending-pill"
                  }
                >
                  {alert.resolved ? "RESOLVED" : "PENDING"}
                </span>
              </div>

              <div className="details-section">
                <div className="details-section-title">Description</div>
                <div className="details-description">{alert.description}</div>
              </div>

              <div className="details-section">
                <div className="details-section-title">Source information</div>

                <div className="details-info-grid">
                  <div className="details-info-item">
                    <Globe size={16} />
                    <div>
                      <span>Source IP</span>
                      <strong>{alert.sourceIp || "Unknown"}</strong>
                    </div>
                  </div>

                  <div className="details-info-item">
                    <Clock size={16} />
                    <div>
                      <span>Created</span>
                      <strong>{formatDateTime(alert.createdAt)}</strong>
                    </div>
                  </div>

                  {riskScore && (
                    <div className="details-info-item">
                      <Gauge size={16} />
                      <div>
                        <span>Risk Score</span>
                        <strong>
                          {riskScore.score} pts —{" "}
                          <span className={severityBadgeClass(riskScore.riskLevel)}>
                            {riskScore.riskLevel}
                          </span>
                        </strong>
                      </div>
                    </div>
                  )}

                  {riskScore && (
                    <div className="details-info-item">
                      <ShieldAlert size={16} />
                      <div>
                        <span>Related history</span>
                        <strong>
                          {riskScore.relatedAlertsCount} alert(s) ·{" "}
                          {riskScore.recentLogsCount} recent log(s)
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ---------------- IP RESPONSE ---------------- */}
              {alert.sourceIp && (
                <div className="details-section">
                  <div className="details-section-title">Response</div>

                  {activeBlock ? (
                    <div className="ip-action is-blocked">
                      <div>
                        <strong>{activeBlock.ipAddress}</strong> is blocked
                        {activeBlock.automatic ? " automatically" : ""} since{" "}
                        {formatDateTime(activeBlock.blockedAt)}
                        {activeBlock.expiresAt
                          ? ` · until ${formatDateTime(activeBlock.expiresAt)}`
                          : " · permanent"}
                        {activeBlock.hits > 0 &&
                          ` · ${activeBlock.hits} request(s) denied`}
                      </div>

                      <div className="ip-action-buttons">
                        <button
                          className="secondary-button"
                          onClick={() => unblockIp(activeBlock.id)}
                          disabled={busy}
                        >
                          <Unlock size={13} />
                          Unblock
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="ip-action">
                      <div>
                        <strong>{alert.sourceIp}</strong> is not blocked.
                      </div>

                      <div className="ip-action-buttons">
                        <select
                          className="log-filter"
                          value={blockDuration}
                          onChange={(e) => setBlockDuration(Number(e.target.value))}
                          aria-label="Block duration"
                        >
                          {BLOCK_DURATIONS.map((d) => (
                            <option key={d.value} value={d.value}>
                              {d.label}
                            </option>
                          ))}
                        </select>

                        <button className="danger-button" onClick={blockIp} disabled={busy}>
                          <Ban size={13} />
                          Block this IP
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ---------------- RESOLUTION ---------------- */}
              <div className="details-section">
                <div className="details-section-title">Incident resolution</div>

                {alert.resolved ? (
                  <div className="resolution-card">
                    <div className="resolution-card-head">
                      <CheckCircle size={15} />
                      Incident closed
                    </div>

                    <blockquote>
                      {alert.resolutionComment || "No resolution comment was recorded."}
                    </blockquote>

                    <div className="resolution-meta">
                      {alert.resolvedBy ? `by ${alert.resolvedBy}` : "resolver unknown"}
                      {alert.resolvedAt ? ` · ${formatDateTime(alert.resolvedAt)}` : ""}
                    </div>
                  </div>
                ) : (
                  <div className="resolve-form">
                    <label htmlFor="resolution-comment">
                      Resolution comment (required to close the incident)
                    </label>

                    <div className="template-chips">
                      {COMMENT_TEMPLATES.map((template) => (
                        <button
                          key={template}
                          type="button"
                          className="template-chip"
                          onClick={() => setComment(template)}
                        >
                          {template}
                        </button>
                      ))}
                    </div>

                    <textarea
                      id="resolution-comment"
                      value={comment}
                      maxLength={MAX_COMMENT_LENGTH}
                      placeholder="What happened, what was done, and why the incident can be closed..."
                      onChange={(e) => setComment(e.target.value)}
                    />

                    <div className="resolve-form-footer">
                      <span className="resolve-form-count">
                        {comment.length}/{MAX_COMMENT_LENGTH}
                      </span>

                      <button
                        className="resolve-button large"
                        onClick={resolveAlert}
                        disabled={busy || comment.trim().length < MIN_COMMENT_LENGTH}
                      >
                        <CheckCircle size={16} />
                        Close incident
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {actionError && <div className="dashboard-error">{actionError}</div>}
            </div>

            <div className="panel details-side">
              <div className="panel-header">Alert Status</div>

              <div className="security-status">
                <div className="security-status-main">
                  {alert.resolved ? (
                    <div className="security-status-icon">
                      <CheckCircle size={19} />
                    </div>
                  ) : (
                    <div className="security-status-icon alert-status-icon">
                      <ShieldAlert size={19} />
                    </div>
                  )}

                  <div>
                    <div className="security-status-title">
                      {alert.resolved ? "Alert resolved" : "Investigation required"}
                    </div>

                    <div className="security-status-text">
                      {alert.resolved
                        ? "This security event has been marked as resolved."
                        : "This alert still requires investigation."}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ padding: "4px 18px 20px" }}>
                <div className="details-section-title" style={{ marginBottom: 12 }}>
                  Incident timeline
                </div>

                <ol className="timeline">
                  {timeline.map((event) => (
                    <li key={event.key} className={event.cls}>
                      <div className="timeline-title">{event.title}</div>
                      <div className="timeline-meta">
                        {event.at ? formatDateTime(event.at) : "-"}
                        {event.meta ? ` · ${event.meta}` : ""}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default AlertDetails;