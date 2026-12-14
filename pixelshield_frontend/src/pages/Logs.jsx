import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  FileText,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Logs() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLogs = async () => {
    try {
      setLoading(true);

      const response = await api.get("/logs");

      setLogs(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchLogs = async () => {
      try {
        const response = await api.get("/logs");

        if (!cancelled) {
          setLogs(response.data);
          setError("");
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Unable to load logs.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchLogs();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLogs = useMemo(() => {
    const term = search.toLowerCase().trim();

    return logs.filter((log) => {
      const matchesLevel =
        level === "ALL" || log.level === level;

      const matchesSearch =
        !term ||
        log.message?.toLowerCase().includes(term) ||
        log.source?.toLowerCase().includes(term) ||
        log.ipAddress?.toLowerCase().includes(term);

      return matchesLevel && matchesSearch;
    });
  }, [logs, search, level]);

  const badgeClass = (value) => {
    if (value === "CRITICAL") {
      return "badge badge-critical";
    }

    if (value === "ERROR") {
      return "badge badge-high";
    }

    if (value === "WARNING") {
      return "badge badge-warning";
    }

    if (value === "INFO") {
      return "badge badge-info";
    }

    return "badge badge-default";
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
            <div className="page-title">
              Security Logs
            </div>

            <div className="page-description">
              Search and analyze security events collected by
              Pixel Shield.
            </div>
          </div>

          <button
            className="secondary-button"
            onClick={loadLogs}
          >
            <RefreshCw size={14} />
            Refresh
          </button>

        </div>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        <div className="filter-panel">

          <div className="search-box">

            <Search size={16} />

            <input
              type="text"
              placeholder="Search message, source or IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="filter-select">

            <Filter size={14} />

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="ALL">
                All levels
              </option>

              <option value="INFO">
                INFO
              </option>

              <option value="WARNING">
                WARNING
              </option>

              <option value="ERROR">
                ERROR
              </option>

              <option value="CRITICAL">
                CRITICAL
              </option>
            </select>

          </div>

        </div>

        <div className="results-info">

          <span>
            {filteredLogs.length} result
            {filteredLogs.length !== 1 ? "s" : ""}
          </span>

          {(search || level !== "ALL") && (
            <button
              className="clear-filter"
              onClick={() => {
                setSearch("");
                setLevel("ALL");
              }}
            >
              Clear filters
            </button>
          )}

        </div>

        <div className="panel logs-panel">

          {loading ? (

            <div className="loading-container">
              <span className="loading-spinner"></span>
              Loading logs...
            </div>

          ) : filteredLogs.length === 0 ? (

            <div className="empty-state">
              <FileText size={25} />
              <div>No logs match your filters.</div>
            </div>

          ) : (

            <table className="logs-table">

              <thead>
                <tr>
                  <th>Level</th>
                  <th>Message</th>
                  <th>Source</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>

                {filteredLogs.map((log) => (
                  <tr key={log.id}>

                    <td>
                      <span
                        className={badgeClass(
                          log.level
                        )}
                      >
                        {log.level}
                      </span>
                    </td>

                    <td>
                      <div className="log-message">
                        {log.message}
                      </div>
                    </td>

                    <td>
                      {log.source || "-"}
                    </td>

                    <td>
                      <span className="ip-cell">
                        {log.ipAddress || "-"}
                      </span>
                    </td>

                    <td>
                      <span className="timestamp">
                        {formatDate(log.timestamp)}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          )}

        </div>

      </div>
    </DashboardLayout>
  );
}

export default Logs;