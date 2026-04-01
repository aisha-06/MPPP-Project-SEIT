import React, { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const storedUser = user || {};
    setName(storedUser.name || "");
    setRole(storedUser.role || "");
    setEmail(storedUser.email || storedUser.institutional_email || "");
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    const storedUser = user || {};
    const nextUser = {
      ...storedUser,
      name,
      role,
      email,
    };
    updateUser(nextUser);
    toast.success("Profile updated.");
  };

  return (
    <DashboardLayout active="profile">
      <Toaster position="top-right" />

      <div className="app-card" style={{ width: "100%", maxWidth: 780, margin: "0 auto" }}>
        <div style={{ fontWeight: 950, fontSize: 20, marginBottom: 8 }}>Edit Profile</div>
        <div
          style={{ color: "rgba(17,24,39,0.6)", fontWeight: 800, fontSize: 12, marginBottom: 18 }}
        >
          Update your faculty profile details.
        </div>

        <form
          className="landing-grid"
          style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}
          onSubmit={handleSave}
        >
          <div className="landing-card">
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Full Name</div>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="landing-card">
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Role</div>
            <input className="form-control" value={role} onChange={(e) => setRole(e.target.value)} />
          </div>

          <div className="landing-card" style={{ gridColumn: "span 2" }}>
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Email</div>
            <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div
            className="landing-card"
            style={{ gridColumn: "span 2", display: "flex", justifyContent: "flex-end", gap: 12 }}
          >
            <button className="auth-secondary" type="button" onClick={() => window.location.reload()}>
              Cancel
            </button>
            <button className="auth-primary" type="submit">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
