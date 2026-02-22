import { useState } from "react";

const Matrix = ({ cos, pos, setHistory }) => {

  // ✅ matrix generated ONCE
  const [matrix] = useState(() =>
    Array.from({ length: 6 }, () =>
      Array.from({ length: 6 }, () => Math.floor(Math.random() * 4))
    )
  );

  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-3">CO–PO Matrix</h6>

      <table className="table table-bordered text-center align-middle">
        <thead>
          <tr>
            <th>CO / PO</th>
            {pos.map(po => (
              <th key={po}>{po}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {cos.map((co, i) => (
            <tr key={co}>
              <td className="fw-semibold">{co}</td>
              {matrix[i].map((val, j) => (
                <td key={j}>{val}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <button
        className="btn btn-dark btn-sm"
        onClick={() =>
          setHistory(h => ["Updated CO–PO Matrix", ...h])
        }
      >
        Save Matrix
      </button>
    </div>
  );
};

export default Matrix;
