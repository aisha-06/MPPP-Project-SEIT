/**
 * Signup.jsx — Two-step registration form.
 *
 * Step 1: Name, Email, Phone, Password → POST /api/auth/signup → sends OTP
 * Step 2: Enter OTP → POST /api/auth/verify-otp → account created → success modal
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import brandLogo from "../assets/brand-logo.png";
import image2 from "../assets/image2.png";
import signupLeft from "../assets/signup-left.png";

const OTP_TOAST_MS = 20000;

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Step: "form" | "otp" | "success"
  const [step, setStep] = useState("form");

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const passwordScore = (() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
    return Math.max(1, Math.min(3, score));
  })();

  /* ── Step 1: Submit signup form ─────────────────────────────────────────── */
  const handleSignup = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/^\+\d{7,15}$/.test(phone)) {
      toast.error("Phone must be in E.164 format, e.g. +91XXXXXXXXXX");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/auth/signup", { name, email, phone, password });
      toast.success("OTP sent! Check your phone (or console in mock mode).", {
        duration: OTP_TOAST_MS,
      });
      setStep("otp");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: Verify OTP ─────────────────────────────────────────────────── */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/verify-otp", { phone, otp });
      login(res.data.access_token, res.data.user);
      setStep("success");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Success: go to dashboard ────────────────────────────────────────────── */
  const handleGoToDashboard = () => navigate("/dashboard");

  /* ── Resend OTP ─────────────────────────────────────────────────────────── */
  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await api.post("/api/auth/signup", { name, email, phone, password });
      toast.success("OTP resent!", { duration: OTP_TOAST_MS });
    } catch {
      toast.error("Could not resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <Toaster position="top-right" />

      <section className="auth-hero auth-hero--purple">
        <Link to="/" className="auth-brand" aria-label="Go to MatrixHub landing page">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <div><h3>MatrixHub</h3></div>
        </Link>

        <h1>
          Elevate Your <br /> Academic <span className="accent">Intelligence.</span>
        </h1>
        <p>
          Join the next generation of researchers using multidimensional data matrices to unlock
          breakthrough insights with our cognitive AI engine.
        </p>

        <img src={signupLeft} alt="Mapping Analysis" className="auth-hero-image" />

        <div style={{ fontWeight: 900 }}></div>
        <div className="auth-hero-metric">
          <div>
            <strong>Active Researchers</strong>
            <div><span>and growing daily</span></div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Start your journey into advanced data synthesis.</p>
          <div className="auth-image-box">
            {/* <img src={image2} alt="Collaborative Research" className="auth-inline-image" /> */}
          </div>

          {step === "form" && (
            <form className="auth-form" onSubmit={handleSignup}>
              <div className="auth-field">
                <label>Full Name</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">👤</span>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="Dr. Julian Thorne"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label>Institutional Email</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">✉️</span>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="julian.t@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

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
                <div className="auth-hint">Use E.164 format in backend (e.g. +91XXXXXXXXXX)</div>
              </div>

              <div className="auth-field">
                <label>Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">🔒</span>
                  <input
                    className="auth-input"
                    style={{ paddingRight: 46 }}
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters with at least one symbol"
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
                <div className="auth-strength" data-score={passwordScore} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="auth-field">
                <label>Confirm Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-icon">✅</span>
                  <input
                    className="auth-input"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <div className="auth-error">Passwords must match</div>
                )}
              </div>

              <button className="auth-primary" type="submit" disabled={loading}>
                {loading ? "Creating…" : "Create Account →"}
              </button>

              <div className="auth-footer">
                Already have an account? <Link className="auth-link" to="/login">Login</Link>
              </div>
            </form>
          )}

          {step === "otp" && (
            <form className="auth-form" onSubmit={handleVerifyOtp}>
              <div className="auth-hint">
                Enter the 6-digit OTP sent to <strong>{phone}</strong> (mock mode: check FastAPI
                console).
              </div>

              <div className="auth-field">
                <label>OTP</label>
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
                {loading ? "Verifying…" : "Verify & Create Account ✓"}
              </button>

              <button className="auth-secondary" type="button" onClick={handleResendOtp} disabled={loading}>
                Resend OTP
              </button>

              <button className="auth-secondary" type="button" onClick={() => setStep("form")}>
                ← Back
              </button>
            </form>
          )}

          {step === "success" && (
            <div className="auth-form" style={{ gap: 12 }}>
              <div style={{ fontSize: 34, textAlign: "center" }}>🎉</div>
              <div style={{ fontWeight: 900, fontSize: 18, textAlign: "center" }}>
                Account Created Successfully!
              </div>
              <div className="auth-hint" style={{ textAlign: "center" }}>
                Welcome, <strong>{name}</strong>. A welcome email has been sent to{" "}
                <strong>{email}</strong>.
              </div>
              <button className="auth-primary" type="button" onClick={handleGoToDashboard}>
                Go to Dashboard →
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
