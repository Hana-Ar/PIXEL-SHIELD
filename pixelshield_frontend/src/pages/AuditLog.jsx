import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ScrollText } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      api.get("/audit")
        .then((res) => setLogs(res.data))
        .catch(() => setError("Unable to load audit log."))
        .finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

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
            <div className="page-title">Audit Log</div>
            <div className="page-description">
              Trace of sensitive actions performed on Pixel Shield.
            </div>
          </div>
        </div>

        {error && <div className="dashboard-error">{error}</div>}

        <div className="panel">
          {loading ? (
            <div className="loading-container">
              <span className="loading-spinner"></span>
              Loading audit log...
            </div>
          ) : logs.length === 0 ? (
            <div className="empty-state">
              <ScrollText size={25} />
              <strong>No audit entries yet</strong>
            </div>
          ) : (
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((entry) => (
                    <tr key={entry.id}>
                      <td className="timestamp">{new Date(entry.timestamp).toLocaleString("fr-FR")}</td>
                      <td>{entry.username}</td>
                      <td><span className="badge badge-info">{entry.action}</span></td>
                      <td>{entry.details}</td>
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

export default AuditLog;