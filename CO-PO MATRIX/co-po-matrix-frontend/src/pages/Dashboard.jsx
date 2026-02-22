import { useState } from "react";
import Header from "../components/Header";
import COList from "../components/COList";
import Matrix from "../components/Matrix";
import ExplanationPanel from "../components/ExplanationPanel";

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [selectedCO, setSelectedCO] = useState(null);

  // 🔹 GLOBAL CO & PO state
  const [cos, setCos] = useState(
    Array.from({ length: 6 }, (_, i) => `CO${i + 1}`)
  );
  const [pos, setPos] = useState(
    Array.from({ length: 6 }, (_, i) => `PO${i + 1}`)
  );

  return (
    <>
      <Header />

      <div className="container-fluid mt-3">

        {/* 🔹 INPUT SECTION (ABOVE ALL 3 PANELS) */}
        <div className="card soft-card mb-3">
          <h6 className="fw-semibold mb-3">CO & PO Details</h6>

          {/* CO INPUTS */}
          <div className="mb-3">
            <div className="fw-semibold mb-2">Course Outcomes</div>
            <div className="row g-2">
              {cos.map((co, i) => (
                <div key={i} className="col-lg-2 col-md-4 col-6">
                  <input
                    className="form-control form-control-sm"
                    value={co}
                    onChange={e => {
                      const updated = [...cos];
                      updated[i] = e.target.value;
                      setCos(updated);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* PO INPUTS */}
          <div>
            <div className="fw-semibold mb-2">Program Outcomes</div>
            <div className="row g-2">
              {pos.map((po, i) => (
                <div key={i} className="col-lg-2 col-md-4 col-6">
                  <input
                    className="form-control form-control-sm"
                    value={po}
                    onChange={e => {
                      const updated = [...pos];
                      updated[i] = e.target.value;
                      setPos(updated);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 🔹 MAIN 3-COLUMN LAYOUT */}
        <div className="row g-3">

          {/* LEFT */}
          <div className="col-lg-2 col-md-3">
            <COList
              setHistory={setHistory}
              setSelectedCO={setSelectedCO}
            />
          </div>

          {/* CENTER */}
          <div className="col-lg-7 col-md-6">
            <Matrix
              cos={cos}
              pos={pos}
              setHistory={setHistory}
            />
          </div>

          {/* RIGHT */}
          <div className="col-lg-3 col-md-3">
            <ExplanationPanel selectedCO={selectedCO} />
          </div>

        </div>
      </div>
    </>
  );
};

export default Dashboard;
