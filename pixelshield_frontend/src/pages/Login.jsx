import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  LockKeyhole,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../App.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(username, password);

      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
          "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* BACKGROUND */}
      <div className="auth-background">
        <div className="grid-overlay"></div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="auth-layout">

        {/* =====================================
            LEFT SIDE - PRESENTATION
            ===================================== */}
        <div className="auth-promo">

          {/* BRAND */}
          <div className="promo-brand">

            <div className="promo-logo">
              <Shield size={27} strokeWidth={1.8} />
            </div>

            <div>
              <h1>PIXEL SHIELD</h1>
              <p>SECURITY PLATFORM</p>
            </div>

          </div>

          {/* PROMO CONTENT */}
          <div className="promo-content">

            <span className="promo-label">
              SECURITY OPERATIONS
            </span>

            <h2>
              Secure your
              <span> digital world.</span>
            </h2>

            <div className="promo-line"></div>

            <p>
              Monitor your infrastructure, detect threats,
              and protect your digital assets from a single
              security platform.
            </p>

            {/* FEATURES */}
            <div className="promo-features">

              <div>
                <span>01</span>
                <p>Monitor</p>
              </div>

              <div>
                <span>02</span>
                <p>Detect</p>
              </div>

              <div>
                <span>03</span>
                <p>Protect</p>
              </div>

            </div>

          </div>

          {/* PROMO FOOTER */}
          <div className="promo-footer">
            <span>PIXEL SHIELD</span>
            <span>SECURITY PLATFORM</span>
          </div>

        </div>

        {/* =====================================
            RIGHT SIDE - LOGIN
            ===================================== */}
        <div className="auth-card">

          {/* BRAND */}
          <div className="auth-brand">

            <div className="auth-logo">
              <Shield size={25} strokeWidth={1.8} />
            </div>

            <div className="auth-brand-text">

              <h1>
                PIXEL SHIELD
              </h1>

              <p>
                Security Platform
              </p>

            </div>

          </div>

          {/* HEADING */}
          <div className="auth-heading">

            <h2>
              Welcome back
            </h2>

            <p>
              Sign in to access your security dashboard.
            </p>

          </div>

          {/* ERROR */}
          {error && (
            <div className="auth-error">

              <AlertCircle size={16} />

              <span>
                {error}
              </span>

            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit}>

            {/* USERNAME */}
            <div className="form-group">

              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />

            </div>

            {/* PASSWORD */}
            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />

            </div>

            {/* BUTTON */}
            <button
              className="auth-button"
              type="submit"
              disabled={loading}
            >

              {loading ? (
                <>
                  <span className="auth-button-spinner"></span>
                  AUTHENTICATING...
                </>
              ) : (
                <>
                  SIGN IN
                  <ArrowRight size={16} />
                </>
              )}

            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="auth-footer">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">
              Create one
              <ArrowRight size={13} />
            </Link>

          </div>

          {/* SECURITY NOTE */}
          <div className="security-note">

            <LockKeyhole size={14} />

            <span>
              Protected by Pixel Shield Security
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;