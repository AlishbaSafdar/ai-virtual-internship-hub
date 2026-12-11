import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import {
  getAssessmentResult,
  getSubmissionHistory,
  downloadPortfolio,
} from "../services/api";
import Chatbot from "../components/Chatbot";

function Portfolio() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [result, setResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState("");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user) { navigate("/login"); return; }

    Promise.all([
      getAssessmentResult(),
      getSubmissionHistory(),
    ])
      .then(([resultRes, historyRes]) => {
        setResult(resultRes.data);
        setSubmissions(historyRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadMsg("");

    try {
      const response = await downloadPortfolio();

      // ✅ Create a download link and click it
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `portfolio_${user.username}_${new Date().toISOString().slice(0, 10)}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setDownloadMsg("Portfolio downloaded successfully!");
    } catch {
      setDownloadMsg("Download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const scoreStyle = (score) => {
    if (score >= 8) return { color: "#198754", bg: "#d1e7dd" };
    if (score >= 5) return { color: "#fd7e14", bg: "#ffe5d0" };
    return { color: "#dc3545", bg: "#f8d7da" };
  };

  const mentorStatusLabel = (status) => {
    if (status === "approved") return { label: "✅ Approved", color: "#198754" };
    if (status === "needs_improvement") return { label: "⚠️ Needs Improvement", color: "#dc3545" };
    return { label: "⏳ Pending Review", color: "#fd7e14" };
  };

  const avgScore = submissions.length > 0
    ? Math.round(
        submissions.reduce((sum, s) => sum + (s.score || 0), 0) /
        submissions.length * 10
      ) / 10
    : 0;

  const approvedCount = submissions.filter(
    (s) => s.mentor_status === "approved"
  ).length;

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
            <p style={{ marginTop: "12px" }}>Loading portfolio...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        {/* Header */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "flex-start", marginBottom: "24px",
        }}>
          <div>
            <h4 style={{
              color: "#212529", fontWeight: "700", marginBottom: "4px",
            }}>
              📄 My Portfolio
            </h4>
            <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
              Your complete internship portfolio — ready to download
            </p>
          </div>

          {/* Download Button */}
          <div style={{ textAlign: "right" }}>
            <button
              onClick={handleDownload}
              disabled={downloading || submissions.length === 0}
              style={{
                padding: "12px 28px",
                backgroundColor:
                  submissions.length === 0 ? "#6c757d" :
                  downloading ? "#6c757d" : "#0d6efd",
                color: "#fff", border: "none",
                borderRadius: "8px",
                cursor: submissions.length === 0 || downloading
                  ? "not-allowed" : "pointer",
                fontWeight: "600", fontSize: "14px",
                boxShadow: "0 2px 8px rgba(13,110,253,0.3)",
              }}
            >
              {downloading ? "⏳ Generating PDF..." : "⬇️ Download PDF Portfolio"}
            </button>

            {submissions.length === 0 && (
              <p style={{
                color: "#dc3545", fontSize: "12px",
                marginTop: "6px",
              }}>
                Submit tasks first to enable download
              </p>
            )}

            {downloadMsg && (
              <p style={{
                color: downloadMsg.includes("failed") ? "#dc3545" : "#198754",
                fontSize: "12px", marginTop: "6px", fontWeight: "600",
              }}>
                {downloadMsg}
              </p>
            )}
          </div>
        </div>

        {/* Portfolio Preview */}
        <div style={{
          backgroundColor: "#ffffff", borderRadius: "12px",
          padding: "32px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          border: "1px solid #dee2e6", marginBottom: "20px",
        }}>

          {/* Portfolio Header Preview */}
          <div style={{
            textAlign: "center", marginBottom: "24px",
            paddingBottom: "20px",
            borderBottom: "2px solid #0d6efd",
          }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🎓</div>
            <h3 style={{ color: "#0d6efd", fontWeight: "700", marginBottom: "4px" }}>
              AI Virtual Internship Hub
            </h3>
            <p style={{ color: "#6c757d", fontSize: "14px", margin: 0 }}>
              Student Portfolio — {user?.username}
            </p>
          </div>

          {/* Student Info */}
          <div style={{ marginBottom: "24px" }}>
            <h6 style={{
              fontWeight: "700", color: "#212529",
              marginBottom: "12px", fontSize: "14px",
              borderLeft: "3px solid #0d6efd",
              paddingLeft: "10px",
            }}>
              Student Information
            </h6>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px",
            }}>
              {[
                { label: "Name", value: user?.username },
                { label: "Role", value: "Student" },
                { label: "Domain", value: result?.recommended_domain || "N/A" },
                { label: "Level", value: result?.difficulty || "N/A" },
                {
                  label: "Assessment Score",
                  value: result
                    ? `${result.score} / ${result.total_questions}`
                    : "N/A"
                },
              ].map((item) => (
                <div key={item.label} style={{
                  backgroundColor: "#f8f9fa", borderRadius: "8px",
                  padding: "10px 14px",
                }}>
                  <div style={{
                    fontSize: "11px", fontWeight: "600",
                    color: "#6c757d", marginBottom: "2px",
                  }}>
                    {item.label.toUpperCase()}
                  </div>
                  <div style={{
                    fontSize: "14px", fontWeight: "600", color: "#212529",
                  }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Stats */}
          <div style={{ marginBottom: "24px" }}>
            <h6 style={{
              fontWeight: "700", color: "#212529",
              marginBottom: "12px", fontSize: "14px",
              borderLeft: "3px solid #198754", paddingLeft: "10px",
            }}>
              Performance Summary
            </h6>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
              gap: "10px",
            }}>
              {[
                {
                  label: "Total Submissions",
                  value: submissions.length,
                  color: "#0d6efd", bg: "#cfe2ff",
                },
                {
                  label: "Average Score",
                  value: `${avgScore}/10`,
                  color: "#198754", bg: "#d1e7dd",
                },
                {
                  label: "Mentor Approved",
                  value: approvedCount,
                  color: "#6f42c1", bg: "#e2d9f3",
                },
              ].map((stat) => (
                <div key={stat.label} style={{
                  backgroundColor: stat.bg, borderRadius: "8px",
                  padding: "14px", textAlign: "center",
                }}>
                  <div style={{
                    fontSize: "22px", fontWeight: "700",
                    color: stat.color,
                  }}>
                    {stat.value}
                  </div>
                  <div style={{
                    fontSize: "12px", color: "#6c757d", marginTop: "4px",
                  }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submissions Preview */}
          <div>
            <h6 style={{
              fontWeight: "700", color: "#212529",
              marginBottom: "12px", fontSize: "14px",
              borderLeft: "3px solid #fd7e14", paddingLeft: "10px",
            }}>
              Task Submissions ({submissions.length})
            </h6>

            {submissions.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "40px",
                color: "#6c757d", backgroundColor: "#f8f9fa",
                borderRadius: "8px",
              }}>
                <div style={{ fontSize: "32px" }}>📭</div>
                <p style={{ marginTop: "8px", fontSize: "13px" }}>
                  No submissions yet. Complete tasks to build your portfolio!
                </p>
                <button
                  onClick={() => navigate("/tasks")}
                  style={{
                    marginTop: "10px", padding: "8px 20px",
                    backgroundColor: "#0d6efd", color: "#fff",
                    border: "none", borderRadius: "6px",
                    cursor: "pointer", fontWeight: "600", fontSize: "13px",
                  }}
                >
                  Browse Tasks
                </button>
              </div>
            ) : (
              <div style={{
                display: "flex", flexDirection: "column", gap: "12px",
              }}>
                {submissions.map((sub, index) => {
                  const aiStyle = scoreStyle(sub.score);
                  const mentorInfo = mentorStatusLabel(sub.mentor_status);

                  return (
                    <div key={index} style={{
                      backgroundColor: "#f8f9fa", borderRadius: "8px",
                      padding: "16px", border: "1px solid #dee2e6",
                      borderLeft: `4px solid ${aiStyle.color}`,
                    }}>
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "flex-start", marginBottom: "8px",
                      }}>
                        <div>
                          <div style={{
                            fontWeight: "600", fontSize: "14px",
                            color: "#212529",
                          }}>
                            {sub.task_title}
                          </div>
                          <div style={{
                            fontSize: "12px", color: "#6c757d",
                            marginTop: "2px",
                          }}>
                            {sub.domain} ·{" "}
                            {new Date(sub.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <span style={{
                            backgroundColor: aiStyle.bg,
                            color: aiStyle.color,
                            fontWeight: "700", fontSize: "13px",
                            padding: "4px 12px", borderRadius: "6px",
                          }}>
                            🤖 {sub.score}/10
                          </span>
                          <span style={{
                            color: mentorInfo.color,
                            fontSize: "12px", fontWeight: "600",
                            padding: "4px 8px",
                          }}>
                            {mentorInfo.label}
                          </span>
                        </div>
                      </div>

                      {sub.feedback && (
                        <p style={{
                          fontSize: "12px", color: "#495057",
                          margin: "6px 0 0", lineHeight: "1.5",
                          backgroundColor: "#fff", borderRadius: "6px",
                          padding: "8px 10px",
                          border: "1px solid #dee2e6",
                        }}>
                          💬 {sub.feedback}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ✅ AI Chatbot */}
        <Chatbot />

      </div>
    </div>
  );
}

export default Portfolio;