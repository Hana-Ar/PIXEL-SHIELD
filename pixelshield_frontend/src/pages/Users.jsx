import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Users as UsersIcon,
  RefreshCw,
  Shield,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);

  const loadUsers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/users");

      setUsers(response.data);
      setError("");
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load users. This section is available to administrators."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadUsers();
    }, 0);

    return () => clearTimeout(timeoutId);
}, []);

  const updateRole = async (userId, newRole) => {
    try {
      setUpdating(userId);

      await api.put(`/users/${userId}/role`, { role: newRole });
      await loadUsers();
    } catch (err) {
      console.error(err);
      setError(
        "Unable to update user role. You must be an ADMIN.");
    } finally {
      setUpdating(null);
    }
  };
  const toggleStatus = async (userId, currentEnabled) => {
  try {
    setUpdating(userId);
    await api.put(`/users/${userId}/status`, { enabled: !currentEnabled });
    await loadUsers();
  } catch (err) {
    console.error(err);
    setError("Unable to update user status. You must be an ADMIN.");
  } finally {
    setUpdating(null);
  }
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
              User Management
            </div>

            <div className="page-description">
              Manage Pixel Shield users and their security roles.
            </div>

          </div>


          <button
            className="secondary-button"
            onClick={loadUsers}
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


        <div className="panel">

          {loading ? (

            <div className="loading-container">
              <span className="loading-spinner"></span>
              Loading users...
            </div>

          ) : (

            <div className="users-table-wrapper">

              <table className="users-table">

                <thead>

                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>

                </thead>

                <tbody>

                  {users.map((user) => (

                    <tr key={user.id}>

                      <td>

                        <div className="user-table-name">

                          <div className="user-table-avatar">
                            <UsersIcon size={14} />
                          </div>

                          <div>
                            <strong>
                              {user.username}
                            </strong>

                            <span>
                              ID #{user.id}
                            </span>
                          </div>

                        </div>

                      </td>


                      <td>
                        {user.email || "-"}
                      </td>


                      <td>

                        <span className="role-badge">
                          <Shield size={12} />
                          {user.role}
                        </span>

                      </td>


                      <td>

                        {user.enabled ? (
                          <span className="user-active">
                            <span className="status-dot"></span>
                            Active
                          </span>
                        ) : (
                          <span className="user-disabled">
                            Disabled
                          </span>
                        )}

                      </td>


                      <td>

                        <select
                          className="role-select"
                          value={user.role}
                          disabled={updating === user.id}
                          onChange={(e) =>
                            updateRole(
                              user.id,
                              e.target.value
                            )
                          }
                        >

                          <option value="USER">
                            USER
                          </option>

                          <option value="ANALYST">
                            ANALYST
                          </option>

                          <option value="ADMIN">
                            ADMIN
                          </option>

                        </select>
                        <button className="secondary-button" disabled={updating === user.id} onClick={() => toggleStatus(user.id, user.enabled)}>
                          {user.enabled ? "Disable" : "Enable"}
                        </button>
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

export default Users;