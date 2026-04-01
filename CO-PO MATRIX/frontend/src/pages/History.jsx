import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import { fetchMatrixHistoryFromAPI } from "../utils/matrix";

export default function History() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const [accuracy, setAccuracy] = useState("any");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const data = await fetchMatrixHistoryFromAPI();
        setHistory(data);
      } catch (err) {
        toast.error("Failed to load history from server.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [user?.id]);

  const handleReload = (item) => {
    localStorage.setItem(
      "selectedMatrix",
      JSON.stringify({
        subject: item.subject,
        branch: item.branch,
        semester: item.semester,
        cos: item.cos,
        matrixData: {
          levels: item.matrixData,
          details: item.matrixDetails,
          model: item.model,
          pos: item.pos,
          confidence: item.accuracy,
        },
      })
    );
    navigate("/matrix-builder");
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const filtered = history
    .filter((item) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        (item.subject || "").toLowerCase().includes(q) ||
        (item.branch || "").toLowerCase().includes(q) ||
        String(item.semester || "").toLowerCase().includes(q)
      );
    })
    .filter((item) => {
      if (dateRange === "all") return true;
      const days = Number(dateRange);
      if (!Number.isFinite(days)) return true;
      const created = new Date(item.created_at).getTime();
      return created >= Date.now() - days * 24 * 60 * 60 * 1000;
    })
    .filter((item) => {
      if (accuracy === "any") return true;
      const value = Number(item.accuracy ?? 0);
      if (accuracy === "90") return value >= 0.9 || value >= 90;
      if (accuracy === "80") return value >= 0.8 || value >= 80;
      return true;
    });

  return (
    <DashboardLayout active="history">
      <Toaster position="top-right" />

      <div className="app-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontWeight: 950, fontSize: 18 }}>History</div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="form-control"
              style={{ width: 220 }}
              placeholder="Search by subject or branch..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 160 }}
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="30">Last 30 Days</option>
              <option value="7">Last 7 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="all">All time</option>
            </select>
            <select
              className="form-select"
              style={{ width: 160 }}
              value={accuracy}
              onChange={(e) => setAccuracy(e.target.value)}
            >
              <option value="any">Any Accuracy</option>
              <option value="90">90%+</option>
              <option value="80">80%+</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: 14, overflowX: "auto" }}>
          {loading ? (
            <div style={{ padding: 18, color: "rgba(17,24,39,0.6)", fontWeight: 800 }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 28, textAlign: "center" }}>
              <div style={{ fontWeight: 950 }}>No matrices found</div>
              <div
                style={{ marginTop: 8, color: "rgba(17,24,39,0.55)", fontWeight: 800, fontSize: 12 }}
              >
                Generate a matrix and it will appear here automatically.
              </div>
              <button
                className="auth-primary"
                style={{ marginTop: 14, height: 42, padding: "0 16px" }}
                type="button"
                onClick={() => navigate("/matrix-builder")}
              >
                + New Analysis
              </button>
            </div>
          ) : (
            <table className="app-table">
              <thead>
                <tr>
                  <th>Matrix Preview</th>
                  <th>Subject & Title</th>
                  <th>Analysis Type</th>
                  <th>Accuracy</th>
                  <th>Status</th>
                  <th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const acc = item.accuracy ?? 0.92;
                  const pct = acc <= 1 ? Math.round(acc * 100) : Math.round(acc);
                  const status = item.status || "Completed";
                  return (
                    <tr key={item.id}>
                      <td>
                        <span className="app-pill">#</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 950, color: "rgba(17,24,39,0.85)" }}>
                          {item.subject}
                        </div>
                        <div
                          style={{ marginTop: 4, color: "rgba(17,24,39,0.55)", fontWeight: 800, fontSize: 12 }}
                        >
                          {item.branch} - Sem {item.semester} - {formatDate(item.created_at)}
                        </div>
                      </td>
                      <td>
                        <span className="app-pill">Academic Review</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="app-progress" style={{ width: 120 }}>
                            <div style={{ width: `${pct}%` }} />
                          </div>
                          <div style={{ fontWeight: 950 }}>{pct}%</div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`app-pill ${
                            status === "Completed" ? "app-pill--ok" : "app-pill--prog"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="auth-secondary"
                          type="button"
                          style={{ height: 36, padding: "0 12px" }}
                          onClick={() => handleReload(item)}
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
