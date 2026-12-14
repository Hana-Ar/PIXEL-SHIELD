import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  Bell,
  CheckCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  // Les liens du dashboard (?severity=CRITICAL, ?ip=1.2.3.4, ?status=PENDING) préremplissent les filtres
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("ip") || "");
  const [severity, setSeverity] = useState(
    (searchParams.get("severity") || "ALL").toUpperCase()
  );
  const [status, setStatus] = useState(
    (searchParams.get("status") || "ALL").toUpperCase()
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAlerts = async () => {
    try {
      setLoading(true);

      const response = await api.get("/alerts");

      setAlerts(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchAlerts = async () => {
      try {
        const response = await api.get("/alerts");

        if (!cancelled) {
          setAlerts(response.data);
          setError("");
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Unable to load alerts.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchAlerts();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAlerts = useMemo(() => {
    const term = search.toLowerCase().trim();

    return alerts.filter((alert) => {
      const matchesSeverity =
        severity === "ALL" ||
        alert.severity === severity;

      const matchesStatus =
        status === "ALL" ||
        (status === "RESOLVED" && alert.resolved) ||
        (status === "PENDING" && !alert.resolved);

      const matchesSearch =
        !term ||
        alert.title?.toLowerCase().includes(term) ||
        alert.description?.toLowerCase().includes(term) ||
        alert.sourceIp?.toLowerCase().includes(term);

      return (
        matchesSeverity &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [alerts, search, severity, status]);

  const badgeClass = (value) => {
    if (value === "CRITICAL") {
      return "badge badge-critical";
    }

    if (value === "HIGH") {
      return "badge badge-high";
    }

    if (value === "WARNING") {
      return "badge badge-warning";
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
              Security Alerts
            </div>

            <div className="page-description">
              Review detected security incidents and resolve
              handled alerts.
            </div>
          </div>

          <button
            className="secondary-button"
            onClick={loadAlerts}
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
              placeholder="Search title, description or IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="filter-select">

            <Filter size={14} />

            <select
              value={severity}
              onChange={(e) =>
                setSeverity(e.target.value)
              }
            >
              <option value="ALL">
                All severities
              </option>

              <option value="CRITICAL">
                CRITICAL
              </option>

              <option value="HIGH">
                HIGH
              </option>

              <option value="WARNING">
                WARNING
              </option>
            </select>

          </div>

          <div className="filter-select">

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
              <option value="ALL">
                All statuses
              </option>

              <option value="PENDING">
                Pending
              </option>

              <option value="RESOLVED">
                Resolved
              </option>
            </select>

          </div>

        </div>

        <div className="results-info">

          <span>
            {filteredAlerts.length} alert
            {filteredAlerts.length !== 1 ? "s" : ""}
          </span>

          {(search ||
            severity !== "ALL" ||
            status !== "ALL") && (
            <button
              className="clear-filter"
              onClick={() => {
                setSearch("");
                setSeverity("ALL");
                setStatus("ALL");
              }}
            >
              Clear filters
            </button>
          )}

        </div>

        <div className="alerts-page-grid">

          {loading ? (

            <div className="panel">
              <div className="loading-container">
                <span className="loading-spinner"></span>
                Loading alerts...
              </div>
            </div>

          ) : filteredAlerts.length === 0 ? (

            <div className="panel">

              <div className="empty-state">
                <CheckCircle size={28} />

                <div>
                  No alerts match your filters.
                </div>
              </div>

            </div>

          ) : (

            filteredAlerts.map((alert) => (
              <div
                className="alert-card"
                key={alert.id}
              >

                <div className="alert-card-top">

                  <span
                    className={badgeClass(
                      alert.severity
                    )}
                  >
                    {alert.severity}
                  </span>

                  <span
                    className={
                      alert.resolved
                        ? "resolved"
                        : "pending"
                    }
                  >
                    {alert.resolved
                      ? "RESOLVED"
                      : "PENDING"}
                  </span>

                </div>

                <div className="alert-card-icon">
                  <Bell size={18} />
                </div>

                <div className="alert-card-title">
                  {alert.title}
                </div>

                <div className="alert-card-description">
                  {alert.description}
                </div>

                <div className="alert-card-meta">

                  <div>
                    <span>Source IP</span>

                    <strong>
                      {alert.sourceIp || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Detected</span>

                    <strong>
                      {formatDate(alert.createdAt)}
                    </strong>
                  </div>

                </div>

                <div className="alert-card-actions">

                  <a
                    href={`/alerts/${alert.id}`}
                    className="secondary-button small"
                  >
                    <ExternalLink size={13} />
                    Details
                  </a>

                  {!alert.resolved && (
                    <a
                      className="resolve-button"
                      href={`/alerts/${alert.id}`}
                      title="Open the incident to close it with a resolution comment"
                    >
                      <CheckCircle size={13} />
                      Resolve…
                    </a>
                  )}

                </div>

              </div>
            ))

          )}

        </div>

      </div>
    </DashboardLayout>
  );
}

export default Alerts;