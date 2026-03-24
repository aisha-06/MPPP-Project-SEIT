import { useState, useEffect } from "react";
import Header from "../components/Header";
import COList from "../components/COList";
import Matrix from "../components/Matrix";
import ExplanationPanel from "../components/ExplanationPanel";

const Dashboard = () => {
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [cos, setCos] = useState(Array.from({ length: 6 }, () => ""));
  const pos = Array.from({ length: 13 }, (_, i) => `PO${i + 1}`);
  const [selectedCO, setSelectedCO] = useState(null);
  const [showMatrix, setShowMatrix] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user"));

  const isCourseSelected =
    branch !== "" &&
    semester !== "" &&
    subject !== "" &&
    cos.every((co) => co.trim() !== "");

  // ✅ Auto Load Matrix from History
  useEffect(() => {
    const selectedMatrix = JSON.parse(localStorage.getItem("selectedMatrix"));

    if (selectedMatrix) {
      setSubject(selectedMatrix.subject);
      setBranch(selectedMatrix.branch);
      setSemester(selectedMatrix.semester);
      setCos(selectedMatrix.cos);

      localStorage.removeItem("selectedMatrix");
    }
  }, []);

  useEffect(() => {
    setShowMatrix(false);
  }, [branch, semester, subject, cos]);

  return (
    <>
      <Header />

      <div className="container-fluid mt-3">

        {/* Course Details */}
        <div className="card soft-card mb-3">
          <h6 className="fw-semibold mb-3">Course Details</h6>
          <div className="row g-3">

            <div className="col-md-4">
              <label className="form-label">Branch</label>
              <select
                className="form-select"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              >
                <option value="">Select Branch</option>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="ME">ME</option>
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label">Semester</label>
              <select
                className="form-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label">Subject</label>
              <select
                className="form-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">Select Subject</option>
                <option value="DSA">DSA</option>
                <option value="DBMS">DBMS</option>
                <option value="OS">Operating System</option>
                <option value="CN">Computer Networks</option>
              </select>
            </div>

          </div>
        </div>

        {/* CO Input */}
        <div className="card soft-card mb-3">
          <h6 className="fw-semibold mb-3">CO Details</h6>
          <div className="row g-2">
            {cos.map((co, i) => (
              <div key={i} className="col-lg-2 col-md-4 col-6">
                <input
                  className="form-control form-control-sm"
                  value={co}
                  placeholder={`Enter CO${i + 1}`}
                  onChange={(e) => {
                    const updated = [...cos];
                    updated[i] = e.target.value;
                    setCos(updated);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Main Layout */}
        <div className="row g-3">

          {/* LEFT */}
          <div className="col-lg-2 col-md-3">
            <COList setSelectedCO={setSelectedCO} />
          </div>

          {/* CENTER */}
          <div className="col-lg-7 col-md-6">
            {!isCourseSelected && (
              <div className="card soft-card text-center p-4">
                <h6 className="text-muted">
                  Please fill Branch, Semester, Subject and all CO statements to view the CO–PO Matrix
                </h6>
              </div>
            )}

            {isCourseSelected && (
              <>
                <button
                  type="button"
                  className="btn btn-primary mb-3"
                  onClick={() => setShowMatrix(true)}
                >
                  Generate Matrix
                </button>

                {showMatrix && (
                  <Matrix
                    cos={cos}
                    pos={pos}
                    subject={subject}
                    branch={branch}
                    semester={semester}
                    currentUser={currentUser}
                  />
                )}
              </>
            )}
          </div>

          {/* RIGHT */}
          <div className="col-lg-3 col-md-3">
            {isCourseSelected && (
              <ExplanationPanel selectedCO={selectedCO} />
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default Dashboard;
