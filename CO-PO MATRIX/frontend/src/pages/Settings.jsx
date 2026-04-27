import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";

export default function Settings() {
  const { user, updateUser, theme, setTheme } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    department: "",
  });

  const [preferences, setPreferences] = useState({
    defaultModel: "hybrid",
    emailNotifs: true,
    autoSave: true,
    darkMode: theme === "dark",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/api/auth/me");
        setProfile({
          name: response.data.user.name || user?.name || "",
          email: response.data.user.email || user?.email || "",
          department: response.data.settings.department || "",
        });
        setPreferences({
          defaultModel: response.data.settings.defaultModel || "hybrid",
          emailNotifs: response.data.settings.emailNotifs ?? true,
          autoSave: response.data.settings.autoSave ?? true,
          darkMode: response.data.settings.darkMode ?? (theme === "dark"),
        });
        setTheme(response.data.settings.darkMode ? "dark" : "light");
      } catch (err) {
        console.error("Failed to load settings:", err);
        setProfile({
          name: user?.name || "",
          email: user?.email || "",
          department: "",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [user?.id]);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePrefChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    const key = e.target.name;
    setPreferences({ ...preferences, [key]: value });
    if (key === "darkMode") {
      setTheme(value ? "dark" : "light");
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault?.();
    try {
      const payload = {
        name: profile.name,
        department: profile.department,
        default_model: preferences.defaultModel,
        email_notifs: preferences.emailNotifs,
        auto_save: preferences.autoSave,
        dark_mode: preferences.darkMode
      };
      await api.put("/api/auth/me", payload);
      
      // Update global context user
      if (user) {
        updateUser({ ...user, name: profile.name, email: profile.email, role: user.role || "Faculty" });
      }
      
      toast.success("Settings saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save settings.");
    }
  };

  if (loading) {
    return (
      <DashboardLayout active="settings">
        <div className="app-loading">Loading settings...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout active="settings">
      <Toaster position="top-right" />
      <div className="row g-4">
        {/* Profile Settings */}
        <div className="col-lg-6">
          <div className="app-card h-100">
            <h6 style={{ fontWeight: 950, marginBottom: 16 }}>Profile Information</h6>
            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  name="email"
                  value={profile.email}
                  readOnly
                  title="Email cannot be changed"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Department</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="department"
                  value={profile.department}
                  onChange={handleProfileChange}
                />
              </div>
              <button className="auth-primary mt-2" type="submit" style={{ padding: "8px 24px" }}>
                Save Profile
              </button>
            </form>
          </div>
        </div>

        {/* System Preferences */}
        <div className="col-lg-6">
          <div className="app-card h-100">
            <h6 style={{ fontWeight: 950, marginBottom: 16 }}>Preferences</h6>
            <div className="mb-4">
              <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Default AI Model</label>
              <select className="form-select" name="defaultModel" value={preferences.defaultModel} onChange={handlePrefChange}>
                <option value="hybrid">Hybrid Keyword + Rule-based (Fastest)</option>
                <option value="deep">Deep Semantics (High Accuracy)</option>
              </select>
              <div className="app-switch-note" style={{ fontSize: 11, marginTop: 4 }}>
                The model used to generate CO-PO mapping relationships.
              </div>
            </div>

            <div className="form-check form-switch mb-3">
              <input className="form-check-input" type="checkbox" role="switch" id="emailNotifs" name="emailNotifs" checked={preferences.emailNotifs} onChange={handlePrefChange} />
              <label className="form-check-label fw-semibold" htmlFor="emailNotifs" style={{ fontSize: 14 }}>Email Notifications</label>
              <div className="app-switch-note" style={{ fontSize: 11 }}>Receive emails for generated reports and system alerts.</div>
            </div>

            <div className="form-check form-switch mb-3">
              <input className="form-check-input" type="checkbox" role="switch" id="autoSave" name="autoSave" checked={preferences.autoSave} onChange={handlePrefChange} />
              <label className="form-check-label fw-semibold" htmlFor="autoSave" style={{ fontSize: 14 }}>Auto-save Drafts</label>
              <div className="app-switch-note" style={{ fontSize: 11 }}>Automatically save matrix configurations while editing.</div>
            </div>

            <div className="form-check form-switch mb-4">
              <input className="form-check-input" type="checkbox" role="switch" id="darkMode" name="darkMode" checked={preferences.darkMode} onChange={handlePrefChange} />
              <label className="form-check-label fw-semibold" htmlFor="darkMode" style={{ fontSize: 14 }}>Dark Mode</label>
              <div className="app-switch-note" style={{ fontSize: 11 }}>Turn the full workspace dark theme on or off.</div>
            </div>
            
            <button className="auth-secondary" type="button" onClick={handleSave} style={{ padding: "8px 24px" }}>
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
