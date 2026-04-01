import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import brandLogo from "../assets/brand-logo.png";
import image3 from "../assets/image3.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 700));
      toast.success("Reset link sent (mock). Check your inbox.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <Toaster position="top-right" />

      <section className="auth-hero auth-hero--purple">
        <div className="auth-brand">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <div> <h3>MatrixHub</h3></div>
        </div>

        <h1>
          Secure recovery for <br /> deep <span className="accent">insights.</span>
        </h1>
        <p>
          Your data remains protected by our neural-layered security protocols while you regain
          access to your matrix.
        </p>
        <img src={image3} alt="Security Visual" className="auth-hero-image" />

        <div className="" aria-hidden="true" />

        <div className="auth-hero-metric">
          <div style={{ fontWeight: 900 }}>E2E</div>
          <div>
            <strong>Encryption</strong>
            <div>
              <span>End-to-end security</span>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2 className="auth-title">Forgot Password?</h2>
          <p className="auth-subtitle">
            Enter the email address associated with your account and we’ll send a secure link to reset
            your password.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>Email Address</label>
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

            <button className="auth-primary" type="submit" disabled={loading}>
              {loading ? "Sending…" : "Send Reset Link →"}
            </button>

            <div className="auth-divider">OR</div>
            <div className="auth-footer">
              ← <Link className="auth-link" to="/login">Back to Login</Link>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
