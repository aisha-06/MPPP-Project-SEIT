import { useState } from "react";
import "../styles/dashboard.css";

const COList = ({ setHistory, setSelectedCO }) => {
  const [activeCO, setActiveCO] = useState(null);

  const cos = [
    { id: "CO1", text: "Understand basic engineering concepts" },
    { id: "CO2", text: "Apply problem-solving techniques" },
    { id: "CO3", text: "Analyze system requirements" },
    { id: "CO4", text: "Design efficient solutions" },
    { id: "CO5", text: "Demonstrate ethical responsibility" },
{ id: "CO6", text: "Communicate effectively" }
  ];

  return (
    <div className="card soft-card">
      <h6 className="fw-semibold mb-3">Course Outcomes</h6>

      {cos.map(co => (
        <button
          key={co.id}
          type="button"
          onClick={() => {
            setActiveCO(co.id);
            setSelectedCO(co);
            setHistory(h => [`Viewed ${co.id}`, ...h]);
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
