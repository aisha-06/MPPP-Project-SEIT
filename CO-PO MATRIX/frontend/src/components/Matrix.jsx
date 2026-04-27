import "../styles/Matrix.css";
import { useEffect, useState } from "react";
import api from "../utils/api";
import {
  generateLocalMatrix,
} from "../utils/matrix";

const Matrix = ({
  cos = [],
  pos = [],
  subject = "",
  branch = "",
  semester = "",
  initialMatrixData = null,
  skipGeneration = false,
  onMatrixChange,
}) => {
  const [matrix, setMatrix] = useState([]);
  const [detailRows, setDetailRows] = useState([]);
  const [activePos, setActivePos] = useState(pos);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confidence, setConfidence] = useState(0);

  // Undo History
  const [undoStack, setUndoStack] = useState([]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;

    const lastState = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));

    setMatrix(lastState.matrix);
    setDetailRows(lastState.details);
    
    onMatrixChange?.({
      levels: lastState.matrix,
      details: lastState.details,
      model: "hybrid-manual-edit",
      pos: activePos,
      confidence: confidence
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check for Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undoStack, matrix, detailRows]);

  useEffect(() => {
    if (!skipGeneration || !initialMatrixData) {
      return;
    }

    setMatrix(initialMatrixData.levels || []);
    setDetailRows(initialMatrixData.details || []);
    setActivePos(Array.isArray(initialMatrixData.pos) ? initialMatrixData.pos : pos);
    setConfidence(Number(initialMatrixData.confidence || 0));
    setUndoStack([]);
    setError("");
    setLoading(false);
  }, [initialMatrixData, pos, skipGeneration]);

  useEffect(() => {
    let cancelled = false;

    if (skipGeneration) {
      return () => {
        cancelled = true;
      };
    }

    const runMatrixGeneration = async () => {
      setLoading(true);
      setError("");

      try {
        let result;

        try {
          const response = await api.post("/matrix/generate", {
            subject,
            branch,
            semester,
            cos,
          });

          result = {
            levels: response.data.matrix || [],
            details: response.data.details || [],
            pos: response.data.po_codes || pos,
            model: response.data.model || "keyword-db + tfidf + faculty-style rules",
            confidence: response.data.confidence || 0,
          };
        } catch (backendError) {
          result = generateLocalMatrix({
            subject,
            branch,
            semester,
            cos,
          });

          if (!cancelled) {
            setError(
              `Backend generation was unavailable, so a local fallback matrix was used. ${backendError.response?.data?.detail || backendError.message || ""}`.trim()
            );
          }
        }

        if (cancelled) {
          return;
        }

        setMatrix(result.levels || []);
        setDetailRows(result.details || []);
        setActivePos(Array.isArray(result.pos) ? result.pos : pos);
        setConfidence(Number(result.confidence || 0));
        setUndoStack([]); // Clear undo history on new generation

        onMatrixChange?.({
          levels: result.levels || [],
          details: result.details || [],
          model: result.model,
          pos: Array.isArray(result.pos) ? result.pos : pos,
          confidence: Number(result.confidence || 0),
        });

      } catch (err) {
        if (!cancelled) {
          setMatrix([]);
          setDetailRows([]);
          setActivePos(pos);
          setConfidence(0);
          onMatrixChange?.({ levels: [], details: [], model: null, pos, confidence: 0 });
          setError(err.message || "Failed to generate matrix.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (!subject || !branch || !semester || cos.some((item) => item.trim() === "")) {
      setMatrix([]);
      setDetailRows([]);
      setError("");
      setActivePos(pos);
      setConfidence(0);
      onMatrixChange?.({ levels: [], details: [], model: null, pos, confidence: 0 });
      return;
    }

    runMatrixGeneration();

    return () => {
      cancelled = true;
    };
  }, [branch, cos, onMatrixChange, pos, semester, skipGeneration, subject]);

  const handleCellClick = (rowIndex, colIndex) => {
    // Save current state to undo stack
    setUndoStack(prev => [...prev, { matrix: JSON.parse(JSON.stringify(matrix)), details: JSON.parse(JSON.stringify(detailRows)) }]);

    const currentVal = matrix[rowIndex][colIndex];
    const newVal = (currentVal + 1) % 4;
    
    const newMatrix = [...matrix];
    newMatrix[rowIndex] = [...newMatrix[rowIndex]];
    newMatrix[rowIndex][colIndex] = newVal;
    
    setMatrix(newMatrix);

    const newDetails = [...detailRows];
    newDetails[rowIndex] = [...newDetails[rowIndex]];
    if (newDetails[rowIndex][colIndex]) {
        newDetails[rowIndex][colIndex] = {
            ...newDetails[rowIndex][colIndex],
            level: newVal,
            rubric_level: newVal,
            ai_explanation: newVal === 0 
                ? "Manually set to No Correlation." 
                : `Manually adjusted correlation level to ${newVal}.`
        };
    }
    setDetailRows(newDetails);

    onMatrixChange?.({
      levels: newMatrix,
      details: newDetails,
      model: "hybrid-manual-edit",
      pos: activePos,
      confidence: confidence
    });

    if (hoveredCell && hoveredCell.coId === `CO${rowIndex + 1}` && hoveredCell.po === activePos[colIndex]) {
        setHoveredCell(prev => ({ ...prev, value: newVal }));
    }
  };

  const getJustification = (value) => {
    switch (value) {
      case 3:
        return "High correlation - CO strongly satisfies the PO through direct measurable outcomes.";
      case 2:
        return "Moderate correlation - CO partially contributes to achieving the PO.";
      case 1:
        return "Low correlation - CO has indirect relevance to the PO.";
      default:
        return "No correlation - CO does not contribute to this PO.";
    }
  };

  const accuracyPercent =
    confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence);

  return (
    <div className="card soft-card">
      <div
        className="mb-3"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}
      >
        <div>
           <h6 className="fw-semibold mb-0">CO-PO Matrix</h6>
           <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
            Click cells to cycle levels (0-3). 
            <span style={{ marginLeft: 8, color: "var(--accent)", fontWeight: 700 }}>Ctrl+Z to Undo</span>
           </div>
        </div>
        {matrix.length > 0 && !loading ? (
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {undoStack.length > 0 && (
                <button 
                    type="button"
                    className="matrix-undo-btn"
                    onClick={handleUndo}
                    title="Undo last edit (Ctrl+Z)"
                >
                    <i className="bi bi-arrow-counterclockwise" /> Undo
                </button>
            )}
            <div className="text-muted small">
                Estimated Accuracy: <strong>{accuracyPercent}%</strong>
            </div>
          </div>
        ) : null}
      </div>
      {loading ? <div className="text-muted small mb-3">Generating matrix...</div> : null}
      {error ? <div className="alert alert-danger py-2">{error}</div> : null}

      <div className="table-responsive">
        {matrix.length === 0 && !loading ? (
          <div className="text-muted">No matrix generated yet.</div>
        ) : null}

        <table className="table table-bordered text-center align-middle matrix-table">
          <thead>
            <tr>
              <th style={{ minWidth: "100px" }}>CO / PO</th>
              {activePos.map((po) => (
                <th key={po}>{po}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td className="fw-semibold matrix-row-label" title={cos[i]}>
                  {`CO${i + 1}`}
                </td>
                {Array.isArray(row)
                  ? row.map((val, j) => {
                      const cellDetails = detailRows?.[i]?.[j];
                      return (
                        <td
                          key={j}
                          className={`matrix-cell ${hoveredCell?.coId === `CO${i + 1}` && hoveredCell?.po === activePos[j] ? "is-hovered" : ""}`}
                          data-value={val}
                          onClick={() => handleCellClick(i, j)}
                          onMouseEnter={() =>
                            setHoveredCell({
                              coId: `CO${i + 1}`,
                              coText: cos[i],
                              po: activePos[j],
                              value: val,
                              confidence: cellDetails?.confidence ?? 0,
                              rawScore: cellDetails?.raw_score ?? 0,
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          style={{
                            transform:
                              hoveredCell?.coId === `CO${i + 1}` && hoveredCell?.po === activePos[j]
                                ? "scale(1.1)"
                                : "scale(1)",
                            transition: "all 0.2s ease",
                          }}
                          title={`${`CO${i + 1}`}: ${cos[i]}`}
                        >
                          {val}
                        </td>
                      );
                    })
                  : null}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="matrix-legend">
          <div className="matrix-legend-item">
            <span className="matrix-legend-swatch" data-value="3">3</span>
            Strong
          </div>
          <div className="matrix-legend-item">
            <span className="matrix-legend-swatch" data-value="2">2</span>
            Moderate
          </div>
          <div className="matrix-legend-item">
            <span className="matrix-legend-swatch" data-value="1">1</span>
            Low
          </div>
          <div className="matrix-legend-item">
            <span className="matrix-legend-swatch" data-value="0">0</span>
            None
          </div>
        </div>
      </div>

      {hoveredCell ? (
        <div className="matrix-hover-card">
          <strong>{hoveredCell.coId}</strong> to <strong>{hoveredCell.po}</strong>
          <br />
          {hoveredCell.coText}
          <br />
          Correlation Level: {hoveredCell.value}
          <br />
          <small className="text-muted">
            Cell Confidence: {hoveredCell.confidence <= 1 ? Math.round(hoveredCell.confidence * 100) : Math.round(hoveredCell.confidence)}%
          </small>
          <br />
          <small className="text-muted">{getJustification(hoveredCell.value)}</small>
        </div>
      ) : null}
    </div>
  );
};

export default Matrix;
