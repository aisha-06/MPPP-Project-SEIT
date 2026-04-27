/**
 * Login.jsx — Two-tab login page.
 *
 * Tab 1 (Email): Email + Password → POST /api/auth/login → JWT → /dashboard
 * Tab 2 (Phone OTP): Phone → Send OTP → Enter OTP → POST /api/auth/login-otp/verify → JWT → /dashboard
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import brandLogo from "../assets/brand-logo.png";
import image1 from "../assets/image1.png";

const OTP_TOAST_MS = 20000;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // "email" | "phone"
  const [tab, setTab] = useState("email");

  // Email tab state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Phone OTP tab state
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState("");

  const [loading, setLoading] = useState(false);

  /* ── Email login ──────────────────────────────────────────────────────────── */
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      setTimeout(() => navigate("/dashboard"), 600);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Phone OTP: send ──────────────────────────────────────────────────────── */
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!/^\+\d{7,15}$/.test(phone)) {
      toast.error("Enter phone in E.164 format, e.g. +91XXXXXXXXXX");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login-otp/send", { phone });
      toast.success("OTP sent! Check your phone (or FastAPI console in mock mode).", {
        duration: OTP_TOAST_MS,
      });
      if (res.data?.otp_debug) {
        setDebugOtp(res.data.otp_debug);
        toast(`Debug OTP: ${res.data.otp_debug}`, { duration: OTP_TOAST_MS });
      } else {
        setDebugOtp("");
      }
      setOtpSent(true);
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        err.message;
      toast.error(detail || "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Phone OTP: verify ────────────────────────────────────────────────────── */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login-otp/verify", { phone, otp });
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome, ${res.data.user.name}!`);
      setTimeout(() => navigate("/dashboard"), 600);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <Toaster position="top-right" />

      <section className="auth-hero">
        <Link to="/" className="auth-brand" aria-label="Go to MatrixHub landing page">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <div><h3>MatrixHub</h3></div>
        </Link>

        <h1>
          The Future of Academic <span className="accent">Intelligence</span>
        </h1>
        <p>
          Harness the power of matrix-driven analytics to transform your research and learning
          trajectory.
        </p>
        <img src={image1} alt="Matrix Analysis" className="auth-hero-image" />

        {/* <div className="auth-hero-visual" aria-hidden="true" /> */}

        <div className="auth-hero-metric">
          <div style={{ fontWeight: 900 }}>%</div>
          <div>
            <strong>Analysis Accuracy</strong>
            <div><span>Powered by Matrix v4 Engine</span></div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Please enter your credentials to access your academic hub.</p>

          <div className="auth-toggle-row">
            <button
              type="button"
              className={`auth-chip ${tab === "email" ? "is-active" : ""}`}
              onClick={() => setTab("email")}
            >
              Email Login
            </button>
            <button
              type="button"
              className={`auth-chip ${tab === "phone" ? "is-active" : ""}`}
              onClick={() => {
                setTab("phone");
                setOtpSent(false);
                setOtp("");
              }}
            >
              Phone OTP
            </button>
          </div>

          {tab === "email" && (
            <form className="auth-form" onSubmit={handleEmailLogin}>
              <div className="auth-field">
                <label>Academic Email</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">✉️</span>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="name@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label>Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">🔒</span>
                  <input
                    className="auth-input"
                    style={{ paddingRight: 46 }}
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <div className="auth-right-action">
                <Link className="auth-link" to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <button className="auth-primary" type="submit" disabled={loading}>
                {loading ? "Signing in…" : "Sign In →"}
              </button>
            </form>
          )}

          {tab === "phone" && (
            <div className="auth-form" style={{ gap: 12 }}>
              {!otpSent ? (
                <form className="auth-form" onSubmit={handleSendOtp}>
                  <div className="auth-field">
                    <label>Phone Number</label>
                    <div className="auth-input-wrap">
                      <span className="auth-icon">📱</span>
                      <input
                        className="auth-input"
                        type="tel"
                        placeholder="+91XXXXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="auth-hint">Include country code (E.164 format)</div>
                  </div>

                  <button className="auth-primary" type="submit" disabled={loading}>
                    {loading ? "Sending OTP…" : "Login with Phone OTP"}
                  </button>
                </form>
              ) : (
                <form className="auth-form" onSubmit={handleVerifyOtp}>
                  <div className="auth-hint">
                    OTP sent to <strong>{phone}</strong> (mock mode: check FastAPI console).
                  </div>
                  {debugOtp ? (
                    <div className="auth-hint">
                      Latest debug OTP: <strong>{debugOtp}</strong>
                    </div>
                  ) : null}

                  <div className="auth-field">
                    <label>Enter OTP</label>
                    <div className="auth-input-wrap">
                      <span className="auth-icon">🔢</span>
                      <input
                        className="auth-input"
                        style={{ letterSpacing: 8, fontSize: 18, textAlign: "center", paddingLeft: 14 }}
                        type="text"
                        placeholder="• • • • • •"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        required
                      />
                    </div>
                  </div>

                  <button className="auth-primary" type="submit" disabled={loading}>
                    {loading ? "Verifying…" : "Verify & Login ✓"}
                  </button>

                  <button
                    className="auth-secondary"
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                      setDebugOtp("");
                    }}
                  >
                    ← Change phone number
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="auth-divider">Or continue with</div>
          <button className="auth-secondary" type="button" onClick={() => toast("Google login not wired yet.")}>
            <span style={{ fontWeight: 900 }}>G</span> Google Account
          </button>

          <div className="auth-footer">
            Don’t have an account? <Link className="auth-link" to="/signup">Create matrix identity</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
