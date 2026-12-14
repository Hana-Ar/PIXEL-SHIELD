import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import AuditLog from './pages/AuditLog';
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Logs from "./pages/Logs";
import Alerts from "./pages/Alerts";
import AlertDetails from "./pages/AlertDetails";
import Users from "./pages/Users";
import Reports from './pages/Reports';
import RoleGuard from './components/RoleGuard';
import BlockedIps from './pages/BlockedIps';
import Account from './pages/Account';

// Doit rester en dernier : surcharge/complète App.css (polices, KPI, graphiques SOC...)
import './soc.css';
import './theme.css';
import './dashboard.css';
import { ThemeProvider } from './context/ThemeContext';



function PrivateRoute({ children }) {
  const { token } = useAuth();

  return token
    ? children
    : <Navigate to="/" replace />;
}


function AppRoutes() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/logs"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN", "ANALYST"]}>
              <Logs />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/alerts"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN", "ANALYST"]}>
              <Alerts />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/alerts/:id"
        element={
          <PrivateRoute>
            <AlertDetails />
          </PrivateRoute>
        }
      />

      <Route
        path="/users"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN"]}>
              <Users />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN", "ANALYST", "USER"]}>
              <Reports />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/blocked-ips"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN", "ANALYST"]}>
              <BlockedIps />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/audit"
        element={
          <PrivateRoute>
            <RoleGuard allowedRoles={["ADMIN"]}>
              <AuditLog />
            </RoleGuard>
          </PrivateRoute>
        }
      />

      <Route
        path="/account"
        element={
          <PrivateRoute>
            <Account />
          </PrivateRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}


function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;