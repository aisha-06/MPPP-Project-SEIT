// src/pages/MatrixPage.jsx
import React, { useState, useEffect } from "react";
import Matrix from "../components/Matrix";
import Header from "../components/Header";

const MatrixPage = () => {
  // Simulate logged-in user
  const currentUser = { id: "user1", name: "Zubiya Ansari" };

  const [subject, setSubject] = useState("");
  const [cos, setCos] = useState([]);
  const [pos, setPos] = useState([]);
  const [history, setHistory] = useState([]);

  // Load user history on mount
  useEffect(() => {
    const storedHistory = JSON.parse(localStorage.getItem("matrixHistory")) || [];
    const userHistory = storedHistory.filter(h => h.userId === currentUser.id);
    setHistory(userHistory);
  }, []);

  // Save current matrix to history
  const saveMatrix = (matrixData) => {
    if (!subject) return alert("Enter Subject first!");

    const storedHistory = JSON.parse(localStorage.getItem("matrixHistory")) || [];
    const matrixEntry = {
      userId: currentUser.id,
      subject,
      cos,
      pos,
      matrixData,
      timestamp: new Date().toLocaleString()
    };

    // Replace existing subject matrix if exists
    const existingIndex = storedHistory.findIndex(
      (h) => h.userId === currentUser.id && h.subject === subject
    );
    if (existingIndex >= 0) storedHistory[existingIndex] = matrixEntry;
    else storedHistory.unshift(matrixEntry);

    localStorage.setItem("matrixHistory", JSON.stringify(storedHistory));
    setHistory(storedHistory.filter(h => h.userId === currentUser.id));
    alert("Matrix saved to history!");
  };

  // Load matrix from history
  const loadMatrixFromHistory = (matrixEntry) => {
    setSubject(matrixEntry.subject);
    setCos(matrixEntry.cos);
    setPos(matrixEntry.pos);
  };

  return (
    <>
      <Header />
      <div className="container mt-4">
        <div className="mb-3">
          <input
            type="text"
            className="form-control mb-2"
            placeholder="Enter Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <input
            type="text"
            className="form-control mb-2"
            placeholder="Enter COs (comma separated)"
            value={cos.join(",")}
            onChange={(e) => setCos(e.target.value.split(",").map(c => c.trim()))}
          />
          <input
            type="text"
            className="form-control mb-2"
            placeholder="Enter POs (comma separated)"
            value={pos.join(",")}
            onChange={(e) => setPos(e.target.value.split(",").map(p => p.trim()))}
          />
        </div>

        {cos.length > 0 && pos.length > 0 && (
          <Matrix cos={cos} pos={pos} setHistory={saveMatrix} />
        )}

        {/* History Panel */}
        <div className="mt-4">
          <h6>User Matrix History</h6>
          {history.length === 0 ? (
            <p>No history yet.</p>
          ) : (
            <ul className="list-group">
              {history.map((h, index) => (
                <li
                  key={index}
                  className="list-group-item list-group-item-action"
                  style={{ cursor: "pointer" }}
                  onClick={() => loadMatrixFromHistory(h)}
                >
                  {h.subject} - {h.timestamp}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default MatrixPage;