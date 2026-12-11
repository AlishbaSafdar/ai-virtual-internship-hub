import React, { useState } from "react";
import API from "../services/api";
import { Container, Card, Button, Form, Alert, Badge } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function SubmitTask() {
  const location = useLocation();
  const navigate = useNavigate();

  const taskTitle = location.state?.task_title || "No Task Selected";
  const domain = location.state?.domain || "Unknown Domain";

  const isGraphicDesign = domain === "Graphic Designing";

  const [content, setContent] = useState("");
  const [designFile, setDesignFile] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp'];
      if (!validTypes.includes(file.type)) {
        setError("Please upload a valid image file (JPEG, PNG, GIF, BMP).");
        setDesignFile(null);
        return;
      }
      setError("");
      setDesignFile(file);
    }
  };

  const handleSubmit = () => {
    setError("");

    // Validation
    if (!content && !designFile) {
      setError("Please write something or upload a design file.");
      return;
    }

    if (isGraphicDesign && !designFile) {
      setError(
        "Graphic Designing submissions require an image upload. " +
        "You can also add a written explanation."
      );
      return;
    }

    setSubmitting(true);

    // Use FormData to handle both text and file
    const formData = new FormData();
    formData.append("content", content);
    formData.append("task_title", taskTitle);
    formData.append("domain", domain);
    if (designFile) {
      formData.append("design_file", designFile);
    }

    API.post("assessment/submit-task/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
      .then((res) => {
        setResult(res.data);
        setSubmitting(false);
      })
      .catch(() => {
        setError("Submission failed. Please try again.");
        setSubmitting(false);
      });
  };

  const plagiarismColor = (percent) => {
    if (percent >= 70) return "danger";
    if (percent >= 40) return "warning";
    return "success";
  };

  return (
    <div style={{ display: "flex", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "none", border: "1px solid #dee2e6",
              borderRadius: "6px", padding: "6px 14px",
              cursor: "pointer", color: "#6c757d",
              fontSize: "13px", marginBottom: "16px",
            }}
          >
            ← Go Back
          </button>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            📝 Submit Your Task
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            {taskTitle} &nbsp;|&nbsp;
            <span style={{
              backgroundColor: "#cfe2ff", color: "#0d6efd",
              padding: "2px 10px", borderRadius: "20px", fontSize: "12px",
            }}>
              {domain}
            </span>
          </p>
        </div>

        <div style={{
          backgroundColor: "#ffffff", borderRadius: "12px",
          padding: "28px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          border: "1px solid #dee2e6",
        }}>

          {error && (
            <Alert variant="danger" style={{ fontSize: "13px" }}>
              {error}
            </Alert>
          )}

          {/* Written Explanation — all domains */}
          <Form.Group className="mb-4">
            <Form.Label style={{ fontWeight: "600", fontSize: "14px", color: "#212529" }}>
              {isGraphicDesign
                ? "Written Explanation (describe your design)"
                : "Your Submission"}
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              placeholder={
                isGraphicDesign
                  ? "Describe your design — colors used, layout decisions, brand message..."
                  : "Write your work here in detail..."
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ fontSize: "14px", borderRadius: "8px" }}
            />
          </Form.Group>

          {/* Image Upload — Graphic Designing only */}
          {isGraphicDesign && (
            <Form.Group className="mb-4">
              <Form.Label style={{
                fontWeight: "600", fontSize: "14px", color: "#212529"
              }}>
                Upload Your Design File
                <span style={{
                  backgroundColor: "#f8d7da", color: "#dc3545",
                  fontSize: "11px", fontWeight: "600",
                  padding: "2px 8px", borderRadius: "20px", marginLeft: "8px",
                }}>
                  Required
                </span>
              </Form.Label>

              <div style={{
                border: "2px dashed #dee2e6", borderRadius: "8px",
                padding: "24px", textAlign: "center",
                backgroundColor: "#f8f9fa", cursor: "pointer",
              }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>🖼️</div>
                <p style={{ color: "#6c757d", fontSize: "13px", margin: "0 0 12px" }}>
                  Upload your design image (JPEG, PNG, GIF, BMP)
                </p>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ maxWidth: "300px", margin: "0 auto", fontSize: "13px" }}
                />
                {designFile && (
                  <p style={{
                    color: "#198754", fontSize: "13px",
                    marginTop: "10px", fontWeight: "600",
                  }}>
                    ✅ {designFile.name} selected
                  </p>
                )}
              </div>
            </Form.Group>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              width: "100%", padding: "12px",
              backgroundColor: submitting ? "#6c757d" : "#0d6efd",
              color: "#fff", border: "none", borderRadius: "8px",
              cursor: submitting ? "not-allowed" : "pointer",
              fontWeight: "600", fontSize: "15px",
            }}
          >
            {submitting ? "⏳ Submitting..." : "Submit Task"}
          </button>

          {/* Result Section */}
          {result && (
            <div style={{
              marginTop: "24px", borderRadius: "10px",
              border: "1px solid #dee2e6", overflow: "hidden",
            }}>
              {/* Score Header */}
              <div style={{
                backgroundColor: "#0d6efd", padding: "16px 20px",
                color: "#fff", display: "flex",
                justifyContent: "space-between", alignItems: "center",
              }}>
                <span style={{ fontWeight: "600", fontSize: "15px" }}>
                  🤖 AI Evaluation Result
                </span>
                <span style={{
                  backgroundColor: "#fff", color: "#0d6efd",
                  fontWeight: "700", fontSize: "18px",
                  padding: "4px 16px", borderRadius: "20px",
                }}>
                  {result.score}/10
                </span>
              </div>

              <div style={{ padding: "16px 20px" }}>

                {/* AI Feedback */}
                <div style={{
                  backgroundColor: "#f8f9fa", borderRadius: "8px",
                  padding: "12px", marginBottom: "14px",
                  fontSize: "13px", color: "#212529",
                  borderLeft: "3px solid #0d6efd",
                }}>
                  <strong style={{ fontSize: "12px", color: "#6c757d" }}>
                    AI FEEDBACK
                  </strong>
                  <p style={{ margin: "6px 0 0" }}>{result.feedback}</p>
                </div>

                {/* Plagiarism Result */}
                {result.plagiarism_percent !== undefined &&
                  result.plagiarism_percent !== null && (
                  <div style={{
                    backgroundColor: "#f8f9fa", borderRadius: "8px",
                    padding: "12px", marginBottom: "14px",
                    fontSize: "13px",
                    borderLeft: `3px solid ${
                      result.plagiarism_percent >= 70 ? "#dc3545" :
                      result.plagiarism_percent >= 40 ? "#fd7e14" : "#198754"
                    }`,
                  }}>
                    <strong style={{ fontSize: "12px", color: "#6c757d" }}>
                      PLAGIARISM CHECK
                    </strong>
                    <p style={{ margin: "6px 0 0" }}>
                      Similarity:{" "}
                      <Badge bg={plagiarismColor(result.plagiarism_percent)}>
                        {result.plagiarism_percent}%
                      </Badge>
                      {result.plagiarism_percent < 40 && (
                        <span style={{ color: "#198754", marginLeft: "8px" }}>
                          ✅ Original work
                        </span>
                      )}
                      {result.plagiarism_percent >= 70 && (
                        <span style={{ color: "#dc3545", marginLeft: "8px" }}>
                          ⚠️ High similarity detected
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {/* Design Score — Graphic Designing only */}
                {result.design_score !== null &&
                  result.design_score !== undefined && (
                  <div style={{
                    backgroundColor: "#f0fff4", borderRadius: "8px",
                    padding: "12px", fontSize: "13px",
                    borderLeft: "3px solid #198754",
                  }}>
                    <strong style={{ fontSize: "12px", color: "#6c757d" }}>
                      DESIGN EVALUATION
                    </strong>
                    <p style={{ margin: "6px 0 0" }}>
                      Design Score:{" "}
                      <Badge bg="success">{result.design_score}/10</Badge>
                    </p>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmitTask;