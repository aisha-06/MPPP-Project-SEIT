import React, { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState("");
  const [role, setRole] = useState("Faculty");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncProfile = async () => {
      try {
        const response = await api.get("/api/auth/me");
        const currentUser = response.data.user || {};
        setName(currentUser.name || user?.name || "");
        setRole(currentUser.role || user?.role || "Faculty");
        setEmail(currentUser.email || user?.email || "");
      } catch (err) {
        const storedUser = user || {};
        setName(storedUser.name || "");
        setRole(storedUser.role || "Faculty");
        setEmail(storedUser.email || storedUser.institutional_email || "");
      } finally {
        setLoading(false);
      }
    };

    syncProfile();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      await api.put("/api/auth/me", { name });
      const storedUser = user || {};
      const nextUser = {
        ...storedUser,
        name,
        role,
        email,
      };
      updateUser(nextUser);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error("Failed to update profile.");
    }
  };

  if (loading) {
    return (
      <DashboardLayout active="profile">
        <div className="app-loading">Loading profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout active="profile">
      <Toaster position="top-right" />

      <div className="app-card" style={{ width: "100%", maxWidth: 780, margin: "0 auto" }}>
        <div style={{ fontWeight: 950, fontSize: 20, marginBottom: 8 }}>Edit Profile</div>
        <div
          style={{ color: "var(--text-secondary)", fontWeight: 800, fontSize: 12, marginBottom: 18 }}
        >
          Update your faculty profile details.
        </div>

        <form
          className="profile-grid"
          onSubmit={handleSave}
        >
          <div className="app-card">
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Full Name</div>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="app-card">
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Role</div>
            <input className="form-control" value={role} readOnly />
          </div>

          <div className="app-card" style={{ gridColumn: "span 2" }}>
            <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 8 }}>Email</div>
            <input className="form-control" value={email} readOnly />
          </div>

          <div
            className="app-card"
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
