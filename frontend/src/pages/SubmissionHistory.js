import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getSubmissionHistory } from "../services/api";
import Chatbot from "../components/Chatbot";

function SubmissionHistory() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    getSubmissionHistory()
      .then((res) => setHistory(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const scoreStyle = (score) => {
    if (score >= 8) return { color: "#198754", bg: "#d1e7dd" };
    if (score >= 5) return { color: "#fd7e14", bg: "#ffe5d0" };
    return { color: "#dc3545", bg: "#f8d7da" };
  };

  const plagiarismStyle = (percent) => {
    if (!percent && percent !== 0) return null;
    if (percent >= 70) return { color: "#dc3545", bg: "#f8d7da", label: "High" };
    if (percent >= 40) return { color: "#fd7e14", bg: "#ffe5d0", label: "Moderate" };
    return { color: "#198754", bg: "#d1e7dd", label: "Low" };
  };

  const mentorStatusStyle = (status) => {
    if (status === "approved") return {
      color: "#198754", bg: "#d1e7dd", label: "✅ Approved",
    };
    if (status === "needs_improvement") return {
      color: "#dc3545", bg: "#f8d7da", label: "⚠️ Needs Improvement",
    };
    return { color: "#fd7e14", bg: "#ffe5d0", label: "⏳ Pending Review" };
  };

  if (loading) {
    return (
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{
          marginLeft: "230px", flex: 1, display: "flex",
          alignItems: "center", justifyContent: "center",
          minHeight: "100vh", backgroundColor: "#f8f9fa",
        }}>
          <div style={{ textAlign: "center", color: "#6c757d" }}>
            <div style={{ fontSize: "40px" }}>⏳</div>
            <p style={{ marginTop: "12px" }}>Loading submissions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        <div style={{ marginBottom: "24px" }}>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            📂 Submission History
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            {history.length} submission{history.length !== 1 ? "s" : ""} total
          </p>
        </div>

        {history.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px",
            backgroundColor: "#fff", borderRadius: "12px",
            border: "1px solid #dee2e6", color: "#6c757d",
          }}>
            <div style={{ fontSize: "40px" }}>📭</div>
            <p style={{ marginTop: "12px" }}>No submissions yet.</p>
            <button
              onClick={() => navigate("/tasks")}
              style={{
                marginTop: "8px", padding: "8px 20px",
                backgroundColor: "#0d6efd", color: "#fff",
                border: "none", borderRadius: "6px",
                cursor: "pointer", fontWeight: "600", fontSize: "13px",
              }}
            >
              Browse Tasks
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {history.map((item, index) => {
              const aiStyle = scoreStyle(item.score);
              const mentorStyle = mentorStatusStyle(item.mentor_status);
              const plagStyle = plagiarismStyle(item.plagiarism_percent);

              return (
                <div key={index} style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  padding: "24px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                  border: "1px solid #dee2e6",
                  borderLeft: `4px solid ${aiStyle.color}`,
                }}>

                  {/* Top Row */}
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", marginBottom: "16px",
                  }}>
                    <div>
                      <h6 style={{
                        color: "#212529", fontWeight: "600",
                        marginBottom: "2px", fontSize: "15px",
                      }}>
                        {item.task_title}
                      </h6>
                      <span style={{ color: "#6c757d", fontSize: "13px" }}>
                        Domain: {item.domain}
                      </span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{
                        backgroundColor: aiStyle.bg, color: aiStyle.color,
                        fontWeight: "700", fontSize: "15px",
                        padding: "6px 14px", borderRadius: "8px",
                        marginBottom: "4px",
                      }}>
                        🤖 {item.score}/10
                      </div>
                      <div style={{ fontSize: "11px", color: "#6c757d" }}>
                        AI Score
                      </div>
                    </div>
                  </div>

                  {/* Uploaded Design Image */}
                  {item.file_url && (
                    <div style={{ marginBottom: "14px" }}>
                      <div style={{
                        fontSize: "11px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "8px",
                      }}>
                        SUBMITTED DESIGN
                      </div>
                      <img
                        src={item.file_url}
                        alt="Design submission"
                        style={{
                          maxWidth: "300px", maxHeight: "200px",
                          borderRadius: "8px", border: "1px solid #dee2e6",
                          objectFit: "contain",
                        }}
                      />
                    </div>
                  )}

                  {/* Written Content */}
                  {item.content && item.content !== "No text provided" && (
                    <div style={{
                      backgroundColor: "#f8f9fa", borderRadius: "8px",
                      padding: "10px 14px", marginBottom: "14px",
                      fontSize: "13px", color: "#495057",
                      borderLeft: "3px solid #6c757d",
                    }}>
                      <div style={{
                        fontSize: "11px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "4px",
                      }}>
                        YOUR SUBMISSION
                      </div>
                      {item.content}
                    </div>
                  )}

                  {/* AI Feedback */}
                  <div style={{
                    backgroundColor: "#f8f9fa", borderRadius: "8px",
                    padding: "10px 14px", marginBottom: "14px",
                    fontSize: "13px", color: "#495057",
                    borderLeft: "3px solid #0d6efd",
                  }}>
                    <div style={{
                      fontSize: "11px", fontWeight: "600",
                      color: "#6c757d", marginBottom: "4px",
                    }}>
                      AI FEEDBACK
                    </div>
                    {item.feedback}
                  </div>

                  {/* Plagiarism Result */}
                  {plagStyle && (
                    <div style={{
                      backgroundColor: plagStyle.bg, borderRadius: "8px",
                      padding: "10px 14px", marginBottom: "14px",
                      fontSize: "13px",
                      borderLeft: `3px solid ${plagStyle.color}`,
                    }}>
                      <div style={{
                        fontSize: "11px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "4px",
                      }}>
                        PLAGIARISM CHECK
                      </div>
                      <span style={{ color: plagStyle.color, fontWeight: "600" }}>
                        {item.plagiarism_percent}% similarity —{" "}
                        {plagStyle.label} risk
                      </span>
                      {item.plagiarism_percent < 40 && (
                        <span style={{ color: "#198754", marginLeft: "8px" }}>
                          ✅ Original work
                        </span>
                      )}
                    </div>
                  )}

                  {/* Design Score */}
                  {item.design_score !== null &&
                    item.design_score !== undefined && (
                    <div style={{
                      backgroundColor: "#f0fff4", borderRadius: "8px",
                      padding: "10px 14px", marginBottom: "14px",
                      fontSize: "13px",
                      borderLeft: "3px solid #198754",
                    }}>
                      <div style={{
                        fontSize: "11px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "4px",
                      }}>
                        DESIGN EVALUATION
                      </div>
                      <span style={{ color: "#198754", fontWeight: "600" }}>
                        Design Score: {item.design_score}/10
                      </span>
                    </div>
                  )}

                  {/* Mentor Review */}
                  <div style={{
                    backgroundColor: `${mentorStyle.bg}60`,
                    borderRadius: "8px", padding: "12px 14px",
                    border: `1px solid ${mentorStyle.color}40`,
                  }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: item.mentor_comment ? "10px" : "0",
                    }}>
                      <div style={{
                        fontSize: "11px", fontWeight: "600", color: "#6c757d",
                      }}>
                        MENTOR REVIEW
                      </div>
                      <span style={{
                        backgroundColor: mentorStyle.bg,
                        color: mentorStyle.color,
                        fontSize: "12px", fontWeight: "600",
                        padding: "3px 10px", borderRadius: "20px",
                      }}>
                        {mentorStyle.label}
                      </span>
                    </div>
                    {item.mentor_comment ? (
                      <div style={{
                        fontSize: "13px", color: "#212529", lineHeight: "1.6",
                      }}>
                        💬 {item.mentor_comment}
                      </div>
                    ) : (
                      <div style={{
                        fontSize: "12px", color: "#6c757d", fontStyle: "italic",
                      }}>
                        No mentor comment yet.
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div style={{ marginTop: "10px", fontSize: "12px", color: "#adb5bd" }}>
                    🕐 {new Date(item.created_at).toLocaleString()}
                  </div>

                </div>
              );
            })}
          </div>
        )}
        
        {/* ✅ AI Chatbot */}
        <Chatbot />
        
      </div>
    </div>
  );
}

export default SubmissionHistory;