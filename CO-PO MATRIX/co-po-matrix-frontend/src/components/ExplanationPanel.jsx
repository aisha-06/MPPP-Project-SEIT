export default function ExplanationPanel({ selectedCO }) {
  const mappingData = selectedCO
    ? [
        {
          po: "PO1",
          keyword: "Engineering Knowledge",
          explanation: selectedCO.text || "CO explanation",
          correlation: 3,
        },
        {
          po: "PO2",
          keyword: "Problem Analysis",
          explanation:
            "Applies analytical thinking to solve problems",
          correlation: 2,
        },
      ]
    : [];

  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-3">
        CO–PO Mapping Details
      </h6>

      {selectedCO ? (
        <div className="table-responsive">
          <table className="table table-bordered table-sm text-center align-middle">
            <thead className="table-light">
              <tr>
                <th>CO</th>
                <th>PO</th>
                <th>PO-PSO Keyword</th>
                <th>Explanation</th>
                <th>Correlation</th>
              </tr>
            </thead>

            <tbody>
              {mappingData.map((row, index) => (
                <tr key={index}>
                  <td>{selectedCO.id || selectedCO}</td>
                  <td>{row.po}</td>
                  <td>{row.keyword}</td>
                  <td>{row.explanation}</td>
                  <td>{row.correlation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-muted small">
          Click on a CO to view mapping details
        </p>
      )}
    </div>
  );
}