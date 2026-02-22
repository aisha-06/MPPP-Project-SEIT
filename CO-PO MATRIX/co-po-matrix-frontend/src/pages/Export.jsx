import { useState } from "react";
import Header from "../components/Header";
import { Button, Form, Card } from "react-bootstrap";

const Export = () => {
  const [title, setTitle] = useState("CO–PO Mapping Report");
  const [format, setFormat] = useState("PDF");

  const [options, setOptions] = useState({
    includeMatrix: true,
    includeCOs: true,
    includeConfidence: true,
    includeLanguage: true
  });

  const handleOptionChange = (e) => {
    const { name, checked } = e.target;
    setOptions({ ...options, [name]: checked });
  };

  const handleExport = () => {
    alert(`Exporting report as ${format}`);
    // Later → backend API call
  };

  return (
    <>
      <Header />

      <div className="container mt-4">
        <h5 className="fw-semibold mb-3">Export Report</h5>

        <div className="row g-4">

          {/* LEFT – EDIT REPORT */}
          <div className="col-md-7">
            <Card className="soft-card">
              <h6 className="fw-semibold mb-3">Edit Report Content</h6>

              <Form.Group className="mb-3">
                <Form.Label>Report Title</Form.Label>
                <Form.Control
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Description / Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={5}
                  placeholder="Add remarks, summary, or faculty notes..."
                />
              </Form.Group>
            </Card>
          </div>

          {/* RIGHT – EXPORT OPTIONS */}
          <div className="col-md-5">
            <Card className="soft-card">
              <h6 className="fw-semibold mb-3">Export Options</h6>

              {/* FORMAT */}
              <Form.Group className="mb-3">
                <Form.Label>File Format</Form.Label>
                <Form.Select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  <option value="PDF">PDF</option>
                  <option value="Word">Word (.docx)</option>
                </Form.Select>
              </Form.Group>

              {/* CHECKBOX OPTIONS */}
              <Form.Check
                type="checkbox"
                label="Include CO–PO Matrix"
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
                label="Include Language Translation"
                name="includeLanguage"
                checked={options.includeLanguage}
                onChange={handleOptionChange}
              />

              {/* ACTION */}
              <div className="mt-4 d-grid">
                <Button variant="dark" onClick={handleExport}>
                  Export as {format}
                </Button>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </>
  );
};

export default Export;
