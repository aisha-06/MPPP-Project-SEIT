import { useState } from "react";
import "../styles/dashboard.css";

const COList = ({ cos = [], setSelectedCO }) => {
  const [activeCO, setActiveCO] = useState(null);

  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-3">Course Outcomes</h6>

      {cos.map((co) => (
        <button
          key={co.id}
          type="button"
          onClick={() => {
            setActiveCO(co.id);
            setSelectedCO(co);
          }}
          className={`co-btn ${
            activeCO === co.id ? "co-btn-active" : ""
          }`}
        >
          <div className="fw-semibold">{co.id}</div>
          <div className="co-text">{co.text}</div>
        </button>
      ))}
    </div>
  );
};

export default COList;
