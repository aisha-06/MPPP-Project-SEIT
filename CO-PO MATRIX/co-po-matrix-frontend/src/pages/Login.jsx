import React from "react";
import "../styles/auth.css";
import { useNavigate } from "react-router-dom";
const Login = () => {
    const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // 🔐 Later: validate credentials with backend
    navigate("/dashboard"); // ✅ THIS is what redirects
  };
    
  return (
    <div className="auth-container">

      <div className="auth-header">
        <h1>📘 CO–PO Mapping System</h1>
        <p>Outcome Based Education Management Portal</p>

        <div className="auth-badges">
          <span>🔒 Secure Access</span>
          <span>📊 CO–PO Analytics</span>
        </div>
      </div>
{/* 👤 */}
      <div className="auth-card">
        <h2 className="text-center"> System Login</h2>
        <p className="auth-desc text-center">
          Enter your credentials
        </p>

        <label>User ID</label>
        <input type="text" placeholder="Enter Faculty / Student ID" />

        <label>Password</label>
        <input type="password" placeholder="Enter Password" />

        <label>Role</label>
        <select>
          <option>Faculty</option>
          <option>HOD</option>
          <option>Student</option>
        </select>

        <button className="auth-btn" onClick={() => navigate("/dashboard")}>
          Login to Dashboard
        </button>

        <div className="auth-footer">
          Don’t have an account? <a href="/signup">Create Account</a>
        </div>
      </div>

    </div>
  );
};

export default Login;
