import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import COList from "../components/COList";
import Matrix from "../components/Matrix";
import ExplanationPanel from "../components/ExplanationPanel";
import { DEFAULT_PO_CODES } from "../utils/matrix";

export default function MatrixBuilder() {
  const navigate = useNavigate();
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [cos, setCos] = useState(Array.from({ length: 6 }, () => ""));
  const pos = useMemo(() => DEFAULT_PO_CODES, []);
  const [selectedCO, setSelectedCO] = useState(null);
  const [showMatrix, setShowMatrix] = useState(false);
  const [skipGeneration, setSkipGeneration] = useState(false);
  const [matrixData, setMatrixData] = useState({ levels: [], details: [], model: null, confidence: 0 });

  const courseOutcomes = cos
    .map((text, index) => ({ id: `CO${index + 1}`, text: text.trim() }))
    .filter((co) => co.text !== "");

  const isCourseSelected =
    branch !== "" && semester !== "" && subject !== "" && cos.every((co) => co.trim() !== "");

  const clearGeneratedState = () => {
    setShowMatrix(false);
    setSkipGeneration(false);
    setSelectedCO(null);
    setMatrixData({ levels: [], details: [], model: null, confidence: 0 });
  };

  useEffect(() => {
    try {
      const selectedMatrix = JSON.parse(localStorage.getItem("selectedMatrix"));
      if (selectedMatrix) {
        setSubject(selectedMatrix.subject || "");
        setBranch(selectedMatrix.branch || "");
        setSemester(selectedMatrix.semester || "");
        setCos(
          Array.isArray(selectedMatrix.cos)
            ? selectedMatrix.cos
            : Array.from({ length: 6 }, () => "")
        );
        if (selectedMatrix.matrixData) {
          setMatrixData(selectedMatrix.matrixData);
          setSkipGeneration(true);
          setShowMatrix(true);
        }
        localStorage.removeItem("selectedMatrix");
      }
    } catch {
      localStorage.removeItem("selectedMatrix");
    }
  }, []);

  return (
    <DashboardLayout active="matrix">
      <div className="app-card">
        <div
          style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 14 }}
        >
          <div>
            <div style={{ fontWeight: 950, fontSize: 18 }}>Matrix Creation</div>
            <div
              style={{
                color: "var(--text-secondary)",
                fontSize: 12,
                fontWeight: 800,
                marginTop: 4,
              }}
            >
              Configure course outcomes and generate the CO-PO matrix with local UI reasoning.
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              type="button"
              className="auth-primary"
              disabled={!isCourseSelected}
              onClick={() => {
                setSkipGeneration(false);
                setShowMatrix(true);
              }}
              title={!isCourseSelected ? "Fill all details first" : "Generate Matrix"}
              style={{ height: 42, padding: "0 16px" }}
            >
              Generate Matrix
            </button>
            <button
              type="button"
              className="auth-secondary"
              onClick={() => {
                setBranch("");
                setSemester("");
                setSubject("");
                setCos(Array.from({ length: 6 }, () => ""));
                clearGeneratedState();
              }}
              style={{ height: 42, padding: "0 16px" }}
            >
              Reset
            </button>
          </div>
        </div>

        <div style={{ marginTop: 14 }} className="row g-3">
          <div className="col-md-4">
            <label className="form-label fw-semibold">Branch</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Branch"
              value={branch}
              onChange={(e) => {
                clearGeneratedState();
                setBranch(e.target.value);
              }}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold">Semester</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Semester"
              value={semester}
              onChange={(e) => {
                clearGeneratedState();
                setSemester(e.target.value);
              }}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold">Subject</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Subject"
              value={subject}
              onChange={(e) => {
                clearGeneratedState();
                setSubject(e.target.value);
              }}
            />
          </div>
        </div>

        <div style={{ marginTop: 14 }} className="card soft-card">
          <div style={{ fontWeight: 950, marginBottom: 10 }}>Input Outcomes</div>
          <div className="row g-2">
            {cos.map((co, i) => (
              <div key={i} className="col-lg-4 col-md-6">
                <input
                  className="form-control"
                  value={co}
                  placeholder={`CO-${i + 1}: Paste Course Outcome text here...`}
                  onChange={(e) => {
                    clearGeneratedState();
                    const updated = [...cos];
                    updated[i] = e.target.value;
                    setCos(updated);
                  }}
                />
              </div>
            ))}
          </div>
          {!isCourseSelected && (
            <div
              style={{ marginTop: 10, color: "var(--text-secondary)", fontSize: 12, fontWeight: 800 }}
            >
              Fill Branch, Semester, Subject and all CO statements to generate the matrix.
            </div>
          )}
        </div>

        <div className="row g-3" style={{ marginTop: 2 }}>
          <div className="col-lg-3">
            <COList cos={courseOutcomes} setSelectedCO={setSelectedCO} />
          </div>

          <div className="col-lg-9">
            {showMatrix && isCourseSelected ? (
              <div style={{ overflowX: "auto", width: "100%" }}>
                <Matrix
                  cos={cos}
                  pos={pos}
                  subject={subject}
                  branch={branch}
                  semester={semester}
                  initialMatrixData={matrixData}
                  skipGeneration={skipGeneration}
                  onMatrixChange={setMatrixData}
                />
              </div>
            ) : (
              <div className="app-card" style={{ textAlign: "center", padding: 26 }}>
                <div style={{ fontWeight: 950 }}>Ready when you are</div>
                <div
                  style={{ marginTop: 8, color: "var(--text-secondary)", fontWeight: 800, fontSize: 12 }}
                >
                  Use the form above and click "Generate Matrix".
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          {showMatrix && isCourseSelected ? (
            <ExplanationPanel selectedCO={selectedCO} pos={pos} matrixData={matrixData} />
          ) : (
            <div className="app-card">
              <div style={{ fontWeight: 950, marginBottom: 8 }}>Mapping Justification</div>
              <div
                style={{
                  color: "var(--text-secondary)",
                  fontWeight: 800,
                  fontSize: 12,
                  lineHeight: 1.5,
                }}
              >
                Hover or select a CO to view the justification panel after generation.
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: 16, paddingBottom: 10, display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            className="auth-primary"
            onClick={() => navigate("/reports")}
            style={{ height: 46, padding: "0 18px" }}
          >
            Export to Reports
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
