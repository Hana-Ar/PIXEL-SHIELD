import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';

function RoleGuard({ allowedRoles, children }) {
  const { user, loadingUser } = useAuth();

  if (loadingUser) {
    return (
      <DashboardLayout>
        <div className="dashboard-content">
          <div className="loading-container">
            <span className="loading-spinner"></span>
            Loading...
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <DashboardLayout>
        <div className="dashboard-content">
          <div className="empty-state" style={{ minHeight: 300 }}>
            <ShieldAlert size={32} />
            <strong>Access restricted</strong>
            <span>
              Your role ({user?.role || "unknown"}) does not have permission to view this page.
            </span>
            <Link to="/dashboard" className="secondary-button" style={{ marginTop: 14 }}>
              Back to Dashboard
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return children;
}

export default RoleGuard;