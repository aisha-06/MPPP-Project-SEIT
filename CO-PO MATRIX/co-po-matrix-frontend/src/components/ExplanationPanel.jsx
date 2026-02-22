export default function ExplanationPanel({ selectedCO }) {
  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-2">Explanation</h6>

      {selectedCO ? (
        <>
          <p>{selectedCO.text}</p>
          <p className="small">
            Mapping Level: <b>3</b><br />
            Confidence: <b>82%</b>
          </p>
        </>
      ) : (
        <p className="text-muted small">
          Click or drag on a CO to see explanation
        </p>
      )}
    </div>
  );
}
