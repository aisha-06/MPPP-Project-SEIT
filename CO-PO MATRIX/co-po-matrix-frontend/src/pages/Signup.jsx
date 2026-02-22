import React from "react";
import "../styles/auth.css";

const Signup = () => {
  return (
    <div className="auth-container">

      <div className="auth-header">
        <h1>📘 CO–PO Mapping System</h1>
        <p>New User Registration</p>
      </div>

      <div className="auth-card">
        <h2>📝 Create Account</h2>
        <p className="auth-desc">
          Register for CO–PO Mapping access
        </p>

        <label>Full Name</label>
        <input type="text" placeholder="Enter Full Name" />

        <label>Email</label>
        <input type="email" placeholder="Enter Email Address" />

        <label>User ID</label>
        <input type="text" placeholder="Faculty / Student ID" />

        <label>Password</label>
        <input type="password" placeholder="Create Password" />

        <label>Role</label>
        <select>
          <option>Faculty</option>
          <option>HOD</option>
          <option>Student</option>
        </select>

        <button className="auth-btn">
          Create Account
        </button>

        <div className="auth-footer">
          Already registered? <a href="/">Login</a>
        </div>
      </div>

    </div>
  );
};

export default Signup;
