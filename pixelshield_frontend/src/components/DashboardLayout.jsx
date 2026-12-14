import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Shield,
  LayoutDashboard,
  FileText,
  Bell,
  Users,
  LogOut,
  Menu,
  ChevronLeft,
  BarChart3,
  ScrollText,
  Ban,
  Sun,
  Moon,
  ChevronDown,
  UserCog,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "../account.css";

function DashboardLayout({ children }) {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 900);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Ferme le menu au clic à l'extérieur ou avec la touche Échap
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const allNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "ANALYST", "USER"] },
    { to: "/logs", label: "Logs", icon: FileText, roles: ["ADMIN", "ANALYST"] },
    { to: "/alerts", label: "Alerts", icon: Bell, roles: ["ADMIN", "ANALYST"] },
    { to: "/blocked-ips", label: "Blocked IPs", icon: Ban, roles: ["ADMIN", "ANALYST"] },
    { to: "/reports", label: "Reports", icon: BarChart3, roles: ["ADMIN", "ANALYST", "USER"] },
    { to: "/users", label: "Users", icon: Users, roles: ["ADMIN"] },
    { to: "/audit", label: "Audit Log", icon: ScrollText, roles: ["ADMIN"] },
  ];
  const navItems = allNavItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <div className={`dashboard-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Shield size={20} />
          </div>

          <div className="brand-text">
            <div className="brand-name">PIXEL SHIELD</div>
            <div className="brand-subtitle">Security Platform</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Overview</div>

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                <Icon className="nav-icon" size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={logout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <button
              className="sidebar-toggle"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
            >
              {collapsed ? <Menu size={17} /> : <ChevronLeft size={17} />}
            </button>

            <div className="header-page-content">
              <div className="header-title">Pixel Shield</div>
              <div className="header-subtitle">Security monitoring platform</div>
            </div>
          </div>

          <div className="header-right">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div className="acc-menu" ref={menuRef}>
              <button
                type="button"
                className="acc-trigger"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-label="Account menu"
              >
                <span className="user-chip">
                  <span className="user-chip-name">{user?.username || "User"}</span>
                  <span className="user-chip-role">{user?.role || ""}</span>
                </span>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div className="acc-dropdown">
                  <Link className="acc-item" to="/account" onClick={() => setMenuOpen(false)}>
                    <UserCog size={15} />
                    My account
                  </Link>
                  <button type="button" className="acc-item" onClick={logout}>
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;