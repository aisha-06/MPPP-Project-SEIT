// src/pages/History.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const History = () => {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("user"));
    const existingHistory =
      JSON.parse(localStorage.getItem("matrixHistory")) || [];

    // ✅ Show only logged-in user's history
    const userHistory = existingHistory.filter(
      (item) => item.userId === currentUser?.id
    );

    setHistory(userHistory);
  }, []);

  const handleOpenMatrix = (item) => {
    localStorage.setItem("selectedMatrix", JSON.stringify(item));
    navigate("/dashboard", { replace: true });
  };

  const clearHistory = () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));
    const existingHistory =
      JSON.parse(localStorage.getItem("matrixHistory")) || [];

    const updatedHistory = existingHistory.filter(
      (item) => item.userId !== currentUser?.id
    );

    localStorage.setItem("matrixHistory", JSON.stringify(updatedHistory));
    setHistory([]);
  };

  return (
    <div className="container mt-4">
      <div className="border p-4 rounded shadow-sm bg-white">

        {/* 🔥 Header Section */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-semibold mb-0">Matrix History</h5>

          <div>
            <button
              className="btn btn-sm btn-outline-secondary me-2"
              onClick={() => navigate("/dashboard")}
            >
              ← Back to Dashboard
            </button>

            {history.length > 0 && (
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={clearHistory}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <div className="text-center text-muted py-4">
            No history available
          </div>
        ) : (
          <ul className="list-group">
            {history.map((item, index) => (
              <li
                key={index}
                className="list-group-item list-group-item-action"
                style={{ cursor: "pointer" }}
                onClick={() => handleOpenMatrix(item)}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold">
                      {item.subject}
                    </div>
                    <small className="text-muted">
                      {item.branch} • Sem {item.semester}
                    </small>
                  </div>

                  <small className="text-muted">
                    {item.timestamp}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default History;