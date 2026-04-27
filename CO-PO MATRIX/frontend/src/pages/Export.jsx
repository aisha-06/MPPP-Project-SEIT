import { useEffect, useMemo, useState } from "react";
import { Button, Card, Form } from "react-bootstrap";
import { Toaster, toast } from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { fetchMatrixHistoryFromAPI } from "../utils/matrix";
import { exportMatrixReport } from "../utils/reportExport";

const Export = () => {
  const { user } = useAuth();
  const [title, setTitle] = useState("CO-PO Mapping Report");
  const [notes, setNotes] = useState("");
  const [format, setFormat] = useState("PDF");
  const [history, setHistory] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState("");
  const [loading, setLoading] = useState(true);

  const [options, setOptions] = useState({
    includeMatrix: true,
    includeCOs: true,
    includeConfidence: true,
    includeExplanations: true,
    includeLanguage: true,
  });

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const data = await fetchMatrixHistoryFromAPI();
        setHistory(data);
        if (data.length > 0) {
          setSelectedReportId(String(data[0].id));
        }
      } catch (err) {
        toast.error("Failed to load matrices from server.");
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [user?.id]);

  const selectedReport = useMemo(
    () => history.find((item) => String(item.id) === String(selectedReportId)) || null,
    [history, selectedReportId]
  );

  const handleOptionChange = (e) => {
    const { name, checked } = e.target;
    setOptions({ ...options, [name]: checked });
  };

  const handleExport = async () => {
    if (!selectedReport) {
      toast.error("Generate a matrix first so there is something to export.");
      return;
    }

    try {
      await exportMatrixReport({
        entry: selectedReport,
        title,
        notes,
        format,
        options,
      });
      toast.success(
        format === "PDF"
          ? "Print dialog opened. Choose Save as PDF in the destination options."
          : "Word report downloaded successfully."
      );
    } catch (error) {
      toast.error(error.message || "Unable to export the report.");
    }
  };

  return (
    <DashboardLayout active="reports">
      <Toaster position="top-right" />

      <div className="app-hero-banner" style={{ minHeight: 120 }}>
        <div>
          <h2 style={{ fontSize: 26 }}>Reports</h2>
          <p>Configure and export CO-PO mapping reports for accreditation and review.</p>
        </div>
      </div>
      <br></br>

      <div className="row g-4">
        <div className="col-md-7">
          <Card className="soft-card">
            <h6 className="fw-semibold mb-3">Edit Report Content</h6>

            <Form.Group className="mb-3">
              <Form.Label>Report Title</Form.Label>
              <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description / Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Add remarks, summary, or faculty notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Form.Group>
          </Card>
        </div>

        <div className="col-md-5">
          <Card className="soft-card">
            <h6 className="fw-semibold mb-3">Export Options</h6>

            <Form.Group className="mb-3">
              <Form.Label>File Format</Form.Label>
              <Form.Select value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="PDF">PDF</option>
                <option value="Word">Word (.doc)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Saved Matrix</Form.Label>
              <Form.Select
                value={selectedReportId}
                onChange={(e) => setSelectedReportId(e.target.value)}
                disabled={history.length === 0}
              >
                {history.length === 0 ? (
                  <option value="">No saved matrices yet</option>
                ) : (
                  history.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.subject} - {item.branch} Sem {item.semester}
                    </option>
                  ))
                )}
              </Form.Select>
            </Form.Group>

            <Form.Check
              type="checkbox"
              label="Include CO-PO Matrix"
              name="includeMatrix"
              checked={options.includeMatrix}
              onChange={handleOptionChange}
            />

            <Form.Check
              type="checkbox"
              label="Include Course Outcomes"
              name="includeCOs"
              checked={options.includeCOs}
              onChange={handleOptionChange}
            />

            <Form.Check
              type="checkbox"
              label="Include Confidence Scores"
              name="includeConfidence"
              checked={options.includeConfidence}
              onChange={handleOptionChange}
            />

            <Form.Check
              type="checkbox"
              label="Include Mapping Explanations"
              name="includeExplanations"
              checked={options.includeExplanations}
              onChange={handleOptionChange}
            />

            {/* <Form.Check
              type="checkbox"
              label="Include Language Translation"
              name="includeLanguage"
              checked={options.includeLanguage}
              onChange={handleOptionChange}
            /> */}

            <div className="mt-4 d-grid">
              <Button variant="none" className="btn-custom-gradient" onClick={handleExport}>
                Export as {format}
              </Button>
            </div>

            {selectedReport ? (
              <div
                style={{ marginTop: 12, fontSize: 12, color: "var(--text-secondary)", fontWeight: 700 }}
              >
                Selected: {selectedReport.subject} ({selectedReport.branch}, Sem {selectedReport.semester})
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Export;
