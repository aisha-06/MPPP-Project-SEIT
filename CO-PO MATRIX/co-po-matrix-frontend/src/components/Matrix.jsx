import "../styles/Matrix.css";
import { useState, useEffect } from "react";

const Matrix = ({ cos = [], pos = [], subject = "", branch = "", semester = "", currentUser }) => {
  const [matrix, setMatrix] = useState([]);
  const [hoveredCell, setHoveredCell] = useState(null);

  // Auto-generate matrix when COs/POs/subject change
  useEffect(() => {
    if (!subject || !branch || !semester || cos.some((c) => c.trim() === "")) {
      setMatrix([]);
      return;
    }

    // Check if saved matrix exists for this user+subject
    const storedHistory = JSON.parse(localStorage.getItem("matrixHistory")) || [];
    const existing = storedHistory.find(
      (h) =>
        h.userId === currentUser.id &&
        h.subject === subject &&
        h.branch === branch &&
        h.semester === semester
    );

    if (existing && existing.matrixData) {
  setMatrix(existing.matrixData);
  return;
}
    // Generate new matrix
    const generated = Array.from({ length: cos.length }, () =>
      Array.from({ length: pos.length }, () => Math.floor(Math.random() * 3) + 1)
    );
    setMatrix(generated);

    // Save automatically to localStorage (no alert)
const newEntry = {
  userId: currentUser.id,
  subject,
  branch,
  semester,
  cos,
  matrixData: generated,   // ✅ THIS WAS MISSING
  timestamp: new Date().toLocaleString()
};
    localStorage.setItem("matrixHistory", JSON.stringify([newEntry, ...storedHistory]));
  }, [cos, pos, subject, branch, semester, currentUser]);

  const getJustification = (value) => {
    switch (value) {
      case 3:
        return "High correlation – CO strongly satisfies the PO through direct measurable outcomes.";
      case 2:
        return "Moderate correlation – CO partially contributes to achieving the PO.";
      case 1:
        return "Low correlation – CO has indirect relevance to the PO.";
      default:
        return "No correlation – CO does not contribute to this PO.";
    }
  };

  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-3">CO–PO Matrix</h6>

      <div className="table-responsive">
        <table className="table table-bordered text-center align-middle">
          <thead className="table-light">
            <tr>
              <th style={{ minWidth: "100px" }}>CO / PO</th>
              {pos.map((po) => (
                <th key={po}>{po}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.length > 0 &&
              matrix.map((row, i) => (
                <tr key={i}>
                  <td className="fw-semibold">{cos[i]}</td>
                  {row.map((val, j) => (
                    <td
                      key={j}
                      data-value={val}
                      onMouseEnter={() => setHoveredCell({ co: cos[i], po: pos[j], value: val })}
                      onMouseLeave={() => setHoveredCell(null)}
                      style={{ cursor: "pointer" }}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {hoveredCell && (
        <div className="alert alert-light mt-3 border">
          <strong>{hoveredCell.co}</strong> → <strong>{hoveredCell.po}</strong>
          <br />
          Correlation Level: {hoveredCell.value}
          <br />
          <small className="text-muted">{getJustification(hoveredCell.value)}</small>
        </div>
      )}
      <div id="printable-matrix">
  <table className="table table-bordered text-center">
    ...
  </table>
</div>
    </div>
  );
};

export default Matrix;