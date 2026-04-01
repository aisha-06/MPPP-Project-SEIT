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
  currentUser,
  onMatrixChange,
}) => {
  const [matrix, setMatrix] = useState([]);
  const [detailRows, setDetailRows] = useState([]);
  const [activePos, setActivePos] = useState(pos);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confidence, setConfidence] = useState(0);

  const getColor = (value) => {
    switch (value) {
      case 3:
        return "#22c55e";
      case 2:
        return "#facc15";
      case 1:
        return "#fb923c";
      default:
        return "#e5e7eb";
    }
  };

  useEffect(() => {
    let cancelled = false;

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
  }, [branch, cos, currentUser, onMatrixChange, pos, semester, subject]);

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
        <h6 className="fw-semibold mb-0">CO-PO Matrix</h6>
        {matrix.length > 0 && !loading ? (
          <div className="text-muted small">
            Estimated Accuracy: <strong>{accuracyPercent}%</strong>
          </div>
        ) : null}
      </div>
      {loading ? <div className="text-muted small mb-3">Generating matrix...</div> : null}
      {error ? <div className="alert alert-danger py-2">{error}</div> : null}

      <div className="table-responsive">
        {matrix.length === 0 && !loading ? (
          <div className="text-muted">No matrix generated yet.</div>
        ) : null}

        <table className="table table-bordered text-center align-middle">
          <thead className="table-light">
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
                <td className="fw-semibold" title={cos[i]}>
                  {`CO${i + 1}`}
                </td>
                {Array.isArray(row)
                  ? row.map((val, j) => {
                      const cellDetails = detailRows?.[i]?.[j];
                      return (
                        <td
                          key={j}
                          data-value={val}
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
                            cursor: "pointer",
                            backgroundColor: getColor(val),
                            color: val > 1 ? "#fff" : "#000",
                            fontWeight: "bold",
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

        <div style={{ marginTop: 10, fontSize: 12 }}>
          <span style={{ background: "#22c55e", padding: "4px 8px", marginRight: 6 }}>3</span>
          Strong
          <span style={{ background: "#facc15", padding: "4px 8px", margin: "0 6px" }}>2</span>
          Moderate
          <span style={{ background: "#fb923c", padding: "4px 8px", margin: "0 6px" }}>1</span>
          Low
          <span style={{ background: "#e5e7eb", padding: "4px 8px", marginLeft: 6 }}>0</span>
          None
        </div>
      </div>

      {hoveredCell ? (
        <div className="alert alert-light mt-3 border">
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
