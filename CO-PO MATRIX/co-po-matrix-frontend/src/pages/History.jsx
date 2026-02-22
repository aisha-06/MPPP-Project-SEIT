import { useEffect } from "react";
import Header from "../components/Header";

const History = () => {

  useEffect(() => {
    // Dummy history data (only if empty)
    const existingHistory = JSON.parse(localStorage.getItem("history"));

    if (!existingHistory || existingHistory.length === 0) {
      const dummyHistory = [
        "Logged in successfully",
        "Viewed CO1 – Understand basic engineering concepts",
        "Viewed CO2 – Apply problem-solving techniques",
        "Updated CO–PO Matrix",
        "Exported CO–PO Report (PDF)",
        "Changed language to Hindi",
        "Printed CO–PO Mapping Report"
      ];

      localStorage.setItem("history", JSON.stringify(dummyHistory));
    }
  }, []);

  const history = JSON.parse(localStorage.getItem("history")) || [];

  return (
    <>
      <Header />

      <div className="container mt-4">
        <h5 className="fw-semibold mb-3">User Activity History</h5>

        {history.length === 0 ? (
          <p className="text-muted">No activity recorded</p>
        ) : (
          <ul className="list-group">
            {history.map((item, index) => (
              <li key={index} className="list-group-item">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default History;
