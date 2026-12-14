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

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register(
        username,
        email,
        password
      );

      navigate("/dashboard");
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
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
              Protect your
              <span> digital world.</span>
            </h2>

            <div className="promo-line"></div>

            <p>
              Create your account and get access to a
              powerful security platform built to monitor,
              detect, and respond to threats.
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
            RIGHT SIDE - REGISTER
            ===================================== */}
        <div className="auth-card register-card">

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
              Create your account
            </h2>

            <p>
              Create your account to access the security platform.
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
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />

            </div>

            {/* EMAIL */}
            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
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
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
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
                  CREATING ACCOUNT...
                </>
              ) : (
                <>
                  CREATE ACCOUNT
                  <ArrowRight size={16} />
                </>
              )}

            </button>

          </form>

          {/* LOGIN LINK */}
          <div className="auth-footer">

            <span>
              Already have an account?
            </span>

            <Link to="/">
              Sign in
              <ArrowRight size={13} />
            </Link>

          </div>

          {/* SECURITY NOTE */}
          <div className="security-note">

            <LockKeyhole size={14} />

            <span>
              Your security matters
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;