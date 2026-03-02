import React, { useState } from "react";
import "../styles/auth.css";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const userData = {
      name: userId
    };

    localStorage.setItem("user", JSON.stringify(userData));
    navigate("/dashboard");
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <h1>📘 CO–PO Mapping System</h1>
        <p>Outcome Based Education Management Portal</p>
      </div>

      <div className="auth-card">
        <h2 className="text-center">System Login</h2>

        <form onSubmit={handleLogin}>
          <label>User ID</label>
          <input
            type="text"
            placeholder="Enter User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter Password"
            required
          />

          <button type="submit" className="auth-btn">
            Login to Dashboard
          </button>
  
          <p className="text-center mt-3">Don't have an account? <span className="text-primary" style={{ cursor: "pointer" }} onClick={() => alert("Contact admin to create an account!")}>Sign Up</span></p>
        </form>
      </div>
    </div>
  );
};

export default Login;