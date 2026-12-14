import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Ban, RefreshCw, Unlock } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { formatDateTime } from "../utils/format";

const DURATIONS = [
  { label: "15 minutes", value: 15 },
  { label: "1 hour", value: 60 },
  { label: "24 hours", value: 1440 },
  { label: "Permanent", value: 0 },
];

function BlockedIps() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [ip, setIp] = useState("");
  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState(60);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/blocked-ips");
      setItems(Array.isArray(res.data) ? res.data : []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load blocked IPs. This section is available to ADMIN and ANALYST roles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    if (!ip.trim()) return;

    try {
      setBusy(true);
      setError("");
      setMessage("");

      await api.post("/blocked-ips", {
        ipAddress: ip.trim(),
        reason: reason.trim() || "Manual block",
        durationMinutes: duration,
      });

      setMessage(`${ip.trim()} is now blocked.`);
      setIp("");
      setReason("");
      await load();
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to block this IP (invalid address, loopback, or your own IP)."
      );
    } finally {
      setBusy(false);
    }
  };

  const unblock = async (item) => {
    try {
      setBusy(true);
      setError("");
      await api.delete(`/blocked-ips/${item.id}`);
      setMessage(`${item.ipAddress} has been unblocked.`);
      await load();
    } catch (err) {
      console.error(err);
      setError("Unable to unblock this IP.");
    } finally {
      setBusy(false);
    }
  };

  const activeCount = items.filter((i) => i.status === "ACTIVE").length;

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
            <div className="page-title">Blocked IPs</div>
            <div className="page-description">
              {activeCount} active block(s). Requests from a blocked IP receive an HTTP 403.
            </div>
          </div>

          <button className="secondary-button" onClick={load}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        {error && <div className="dashboard-error">{error}</div>}
        {message && <div className="action-toast">{message}</div>}

        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-header">Block an IP address</div>

          <form className="block-form" onSubmit={submit}>
            <div className="form-group">
              <label htmlFor="block-ip">IP address</label>
              <input
                id="block-ip"
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                placeholder="203.0.113.7"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="block-reason">Reason</label>
              <input
                id="block-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Brute force on /login"
                maxLength={500}
              />
            </div>

            <div className="form-group">
              <label htmlFor="block-duration">Duration</label>
              <select
                id="block-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {DURATIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <button className="danger-button" type="submit" disabled={busy}>
              <Ban size={14} />
              Block
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-header">Block history</div>

          {loading ? (
            <div className="loading-container">
              <span className="loading-spinner"></span>
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <span>No IP has been blocked yet.</span>
            </div>
          ) : (
            <div className="block-table-wrapper">
              <table className="block-table">
                <thead>
                  <tr>
                    <th>IP</th>
                    <th>Status</th>
                    <th>Origin</th>
                    <th>Reason</th>
                    <th>Blocked at</th>
                    <th>Expires</th>
                    <th>Denied</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="mono-cell">{item.ipAddress}</td>
                      <td>
                        <span className={`status-chip ${String(item.status).toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        {item.automatic ? "Automatic" : "Manual"}
                        <div style={{ opacity: 0.6, fontSize: 10 }}>{item.blockedBy}</div>
                      </td>
                      <td>{item.reason}</td>
                      <td>{formatDateTime(item.blockedAt)}</td>
                      <td>{item.expiresAt ? formatDateTime(item.expiresAt) : "Permanent"}</td>
                      <td>{item.hits}</td>
                      <td>
                        {item.status === "ACTIVE" && (
                          <button
                            className="secondary-button"
                            onClick={() => unblock(item)}
                            disabled={busy}
                          >
                            <Unlock size={13} />
                            Unblock
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default BlockedIps;