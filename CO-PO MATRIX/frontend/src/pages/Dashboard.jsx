import React from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

import { fetchMatrixHistoryFromAPI } from "../utils/matrix";

export default function Dashboard() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const [recent, setRecent] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadRecent = async () => {
      try {
        const data = await fetchMatrixHistoryFromAPI();
        setRecent(data.slice(0, 3));
      } catch (err) {
        console.error("Dashboard history load failed", err);
      } finally {
        setLoading(false);
      }
    };
    loadRecent();
  }, []);

  return (
    <DashboardLayout active="dashboard">
      <div className="app-hero-banner">
        <div>
          <h2>Welcome back, {currentUser?.name?.split(" ")[0] || "Faculty"}!</h2>
          <p>
            Your academic matrices are being refined with the latest AI cross‑referencing model.
            You have 3 new reports ready for review.
          </p>
        </div>
      </div>

      <div className="app-grid-cards">
        <div className="app-stat">
          <div className="app-stat-top">
            <span>Total Matrices</span>
            <span style={{ color: "rgba(16,185,129,1)" }}>+12%</span>
          </div>
          <div className="app-stat-value">1,284</div>
        </div>
        <div className="app-stat">
          <div className="app-stat-top">
            <span>Saved Reports</span>
            <span style={{ color: "rgba(17,24,39,0.45)" }}>Stable</span>
          </div>
          <div className="app-stat-value">452</div>
        </div>
        <div className="app-stat">
          <div className="app-stat-top">
            <span>Faculty Edits</span>
            <span style={{ color: "rgba(239,68,68,1)" }}>-2%</span>
          </div>
          <div className="app-stat-value">89</div>
        </div>
        <div className="app-stat">
          <div className="app-stat-top" style={{ justifyContent: "space-between" }}>
            <span>Accuracy Score</span>
            <span className="app-kpi-ring">92%</span>
          </div>
          <div style={{ marginTop: 10, color: "rgba(17,24,39,0.55)", fontWeight: 800, fontSize: 12 }}>
            Model confidence
          </div>
        </div>
      </div>

      <div className="app-section-row">
        <div className="app-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div style={{ fontWeight: 950 }}>Recent Analysis Matrices</div>
            <button className="auth-link" type="button" onClick={() => navigate("/history")}>
              View All History
            </button>
          </div>

          <div style={{ marginTop: 10, overflowX: "auto" }}>
            <table className="app-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Analysis Type</th>
                  <th>Status</th>
                  <th style={{ width: 160 }}>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                    <tr><td colSpan="4">Loading recent matrices...</td></tr>
                ) : recent.length === 0 ? (
                    <tr><td colSpan="4">No matrices generated yet.</td></tr>
                ) : (
                  recent.map((r) => (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/history')}>
                      <td style={{ fontWeight: 900, color: "rgba(17,24,39,0.85)" }}>{r.subject}</td>
                      <td>Academic Review</td>
                      <td>
                        <span className={`app-pill ${r.status === "Completed" ? "app-pill--ok" : "app-pill--prog"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <div className="app-progress">
                          <div style={{ width: `${Math.round((r.accuracy || 0.92) * 100)}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="app-card" style={{ background: "linear-gradient(135deg, rgba(15,109,149,0.98), rgba(19,138,185,0.92))", color: "white", border: 0 }}>
          <div className="app-pill" style={{ background: "rgba(255,255,255,0.14)", borderColor: "rgba(255,255,255,0.22)", color: "white" }}>
            ✨ AI Insight
          </div>
          <div style={{ marginTop: 12, fontWeight: 950, fontSize: 18 }}>Multilingual Input Peak</div>
          <div style={{ marginTop: 8, color: "rgba(255,255,255,0.78)", fontSize: 13, lineHeight: 1.5 }}>
            We’ve detected a 60% increase in Mandarin source documents this week. Consider enabling the
            “Contextual Dialect” filter for higher precision.
          </div>
          <button
            type="button"
            className="auth-secondary"
            style={{ marginTop: 16, border: 0, background: "rgba(255,255,255,0.18)", color: "white" }}
            onClick={() => navigate("/reports")}
          >
            Apply Strategy
          </button>

          <button
            type="button"
            className="app-icon-btn"
            style={{ marginTop: 18, borderColor: "rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.12)", color: "white" }}
            onClick={() => navigate("/matrix-builder")}
            title="New Analysis"
          >
            <i className="bi bi-plus-lg" />
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
