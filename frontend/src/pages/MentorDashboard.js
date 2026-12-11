import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../components/MentorSidebar";
import { getMentorSubmissions, saveMentorFeedback, getMentorStudentProgress } from "../services/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

// ✅ Register Chart.js components
ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend
);

function MentorDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [submissions, setSubmissions] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("pending");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // ✅ Active tab — "submissions" or "progress"
  const [activeTab, setActiveTab] = useState("submissions");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user || user.role !== "mentor") {
      navigate("/login");
      return;
    }

    Promise.all([
      getMentorSubmissions(),
      getMentorStudentProgress(),
    ])
      .then(([subsRes, progressRes]) => {
        setSubmissions(subsRes.data || []);
        setProgress(progressRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelectSubmission = (submission) => {
    setSelectedSubmission(submission);
    setComment(submission.mentor_comment || "");
    setStatus(submission.mentor_status || "pending");
    setSuccessMsg("");
  };

  const handleSaveFeedback = () => {
    if (!selectedSubmission) return;
    setSaving(true);

    saveMentorFeedback(selectedSubmission.id, {
      mentor_comment: comment,
      mentor_status: status,
    })
      .then(() => {
        setSuccessMsg("Feedback saved successfully!");
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === selectedSubmission.id
              ? { ...s, mentor_comment: comment, mentor_status: status }
              : s
          )
        );
        setSelectedSubmission((prev) => ({
          ...prev,
          mentor_comment: comment,
          mentor_status: status,
        }));
      })
      .catch(() => setSuccessMsg("Failed to save. Please try again."))
      .finally(() => setSaving(false));
  };

  const statusColor = (s) => {
    if (s === "approved") return { color: "#198754", bg: "#d1e7dd" };
    if (s === "needs_improvement") return { color: "#dc3545", bg: "#f8d7da" };
    return { color: "#fd7e14", bg: "#ffe5d0" };
  };

  const statusLabel = (s) => {
    if (s === "approved") return "✅ Approved";
    if (s === "needs_improvement") return "⚠️ Needs Improvement";
    return "⏳ Pending";
  };

  // ✅ Build chart data for selected student
  const buildChartData = (studentData) => {
    if (!studentData) return null;
    const labels = studentData.score_history.map((s) => s.task_title);
    const scores = studentData.score_history.map((s) => s.score);

    return {
      labels,
      datasets: [
        {
          label: `${studentData.student_name}'s Scores`,
          data: scores,
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13, 110, 253, 0.1)",
          pointBackgroundColor: "#0d6efd",
          pointRadius: 5,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  };

  // ✅ Build bar chart for all students average scores
  const buildAllStudentsChart = () => {
    if (progress.length === 0) return null;
    return {
      labels: progress.map((s) => s.student_name),
      datasets: [
        {
          label: "Average Score",
          data: progress.map((s) => s.avg_score),
          backgroundColor: progress.map((s) =>
            s.avg_score >= 7 ? "rgba(25, 135, 84, 0.7)" :
            s.avg_score >= 5 ? "rgba(253, 126, 20, 0.7)" :
            "rgba(220, 53, 69, 0.7)"
          ),
          borderRadius: 6,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        ticks: { stepSize: 1 },
      },
    },
  };

  if (loading) {
    return (
      <div style={{ display: "flex" }}>
        <MentorSidebar />
        <div style={{
          marginLeft: "230px", flex: 1, display: "flex",
          alignItems: "center", justifyContent: "center",
          minHeight: "100vh", backgroundColor: "#f8f9fa",
        }}>
          <div style={{ textAlign: "center", color: "#6c757d" }}>
            <div style={{ fontSize: "40px" }}>⏳</div>
            <p style={{ marginTop: "12px" }}>Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <MentorSidebar />

      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            👨‍🏫 Mentor Dashboard
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            Welcome {user?.username} — Review submissions and track student progress
          </p>
        </div>

        {/* Stats Bar */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px", marginBottom: "24px",
        }}>
          {[
            {
              label: "Total Submissions", value: submissions.length,
              color: "#0d6efd", bg: "#cfe2ff", icon: "📋",
            },
            {
              label: "Total Students", value: progress.length,
              color: "#6f42c1", bg: "#e2d9f3", icon: "👥",
            },
            {
              label: "Approved",
              value: submissions.filter((s) => s.mentor_status === "approved").length,
              color: "#198754", bg: "#d1e7dd", icon: "✅",
            },
            {
              label: "Needs Improvement",
              value: submissions.filter((s) => s.mentor_status === "needs_improvement").length,
              color: "#dc3545", bg: "#f8d7da", icon: "⚠️",
            },
          ].map((card) => (
            <div key={card.label} style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              borderLeft: `4px solid ${card.color}`,
              display: "flex", alignItems: "center", gap: "12px",
            }}>
              <div style={{
                backgroundColor: card.bg, borderRadius: "10px",
                padding: "8px 10px", fontSize: "20px",
              }}>
                {card.icon}
              </div>
              <div>
                <div style={{
                  fontSize: "22px", fontWeight: "700",
                  color: card.color, lineHeight: 1,
                }}>
                  {card.value}
                </div>
                <div style={{ color: "#6c757d", fontSize: "12px", marginTop: "4px" }}>
                  {card.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: "flex", gap: "4px", marginBottom: "20px",
          backgroundColor: "#fff", borderRadius: "10px",
          padding: "4px", border: "1px solid #dee2e6",
          width: "fit-content",
        }}>
          {[
            { key: "submissions", label: "📋 Submissions" },
            { key: "progress", label: "📊 Student Progress" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "8px 20px", borderRadius: "8px",
                border: "none", cursor: "pointer", fontSize: "13px",
                fontWeight: "600",
                backgroundColor: activeTab === tab.key ? "#198754" : "transparent",
                color: activeTab === tab.key ? "#fff" : "#6c757d",
                transition: "all 0.15s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== TAB 1 — SUBMISSIONS ===== */}
        {activeTab === "submissions" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

            {/* LEFT — Submissions List */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6", maxHeight: "600px", overflowY: "auto",
            }}>
              <h6 style={{
                fontWeight: "600", color: "#212529",
                marginBottom: "16px", fontSize: "14px",
              }}>
                📋 All Student Submissions ({submissions.length})
              </h6>

              {submissions.length === 0 ? (
                <div style={{ textAlign: "center", color: "#6c757d", padding: "40px 0" }}>
                  <div style={{ fontSize: "32px" }}>📭</div>
                  <p style={{ marginTop: "8px", fontSize: "13px" }}>No submissions yet.</p>
                </div>
              ) : (
                submissions.map((sub) => {
                  const style = statusColor(sub.mentor_status);
                  const isSelected = selectedSubmission?.id === sub.id;
                  return (
                    <div
                      key={sub.id}
                      onClick={() => handleSelectSubmission(sub)}
                      style={{
                        padding: "14px", borderRadius: "8px",
                        marginBottom: "10px", cursor: "pointer",
                        border: isSelected ? "2px solid #198754" : "1px solid #dee2e6",
                        backgroundColor: isSelected ? "#f0fff4" : "#f8f9fa",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}>
                        <div>
                          <div style={{
                            fontWeight: "600", fontSize: "13px",
                            color: "#212529", marginBottom: "2px",
                          }}>
                            {sub.task_title}
                          </div>
                          <div style={{ fontSize: "12px", color: "#6c757d" }}>
                            👤 {sub.student_name} · {sub.domain}
                          </div>
                        </div>
                        <span style={{
                          backgroundColor: style.bg, color: style.color,
                          fontSize: "11px", fontWeight: "600",
                          padding: "3px 8px", borderRadius: "20px",
                          whiteSpace: "nowrap",
                        }}>
                          {statusLabel(sub.mentor_status)}
                        </span>
                      </div>
                      <div style={{ marginTop: "6px", fontSize: "12px", color: "#6c757d" }}>
                        AI Score: <strong>{sub.score}/10</strong> ·{" "}
                        {new Date(sub.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* RIGHT — Feedback Panel */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6", maxHeight: "700px", overflowY: "auto",
            }}>
              {!selectedSubmission ? (
                <div style={{ textAlign: "center", color: "#6c757d", padding: "60px 20px" }}>
                  <div style={{ fontSize: "40px" }}>👈</div>
                  <p style={{ marginTop: "12px", fontSize: "13px" }}>
                    Select a submission from the left to review it
                  </p>
                </div>
              ) : (
                <>
                  <h6 style={{
                    fontWeight: "600", color: "#212529",
                    marginBottom: "16px", fontSize: "14px",
                  }}>
                    📝 Review Submission
                  </h6>

                  {/* Student Info */}
                  <div style={{
                    backgroundColor: "#f8f9fa", borderRadius: "8px",
                    padding: "12px", marginBottom: "14px",
                    fontSize: "13px", color: "#495057",
                  }}>
                    <div><strong>Student:</strong> {selectedSubmission.student_name}</div>
                    <div><strong>Task:</strong> {selectedSubmission.task_title}</div>
                    <div><strong>Domain:</strong> {selectedSubmission.domain}</div>
                    <div><strong>AI Score:</strong> {selectedSubmission.score}/10</div>
                  </div>

                  {/* Student Submission Content */}
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{
                      fontSize: "12px", fontWeight: "600",
                      color: "#6c757d", marginBottom: "6px", display: "block",
                    }}>
                      STUDENT SUBMISSION
                    </label>
                    {selectedSubmission.file_url && (
                      <div style={{ marginBottom: "10px" }}>
                        <img
                          src={selectedSubmission.file_url}
                          alt="Design submission"
                          style={{
                            maxWidth: "100%", maxHeight: "180px",
                            borderRadius: "8px", border: "1px solid #dee2e6",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                    )}
                    {selectedSubmission.content &&
                    selectedSubmission.content !== "No text provided" ? (
                      <div style={{
                        backgroundColor: "#f8f9fa", borderRadius: "8px",
                        padding: "12px", fontSize: "13px", color: "#212529",
                        lineHeight: "1.6", maxHeight: "120px", overflowY: "auto",
                        border: "1px solid #dee2e6",
                      }}>
                        {selectedSubmission.content}
                      </div>
                    ) : !selectedSubmission.file_url ? (
                      <div style={{ color: "#6c757d", fontSize: "13px", fontStyle: "italic" }}>
                        No written content submitted.
                      </div>
                    ) : null}
                  </div>

                  {/* Plagiarism Result */}
                  {selectedSubmission.plagiarism_percent !== null &&
                    selectedSubmission.plagiarism_percent !== undefined && (
                    <div style={{ marginBottom: "14px" }}>
                      <label style={{
                        fontSize: "12px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "6px", display: "block",
                      }}>
                        PLAGIARISM CHECK
                      </label>
                      <div style={{
                        padding: "8px 12px", borderRadius: "6px", fontSize: "13px",
                        backgroundColor:
                          selectedSubmission.plagiarism_percent >= 70 ? "#f8d7da" :
                          selectedSubmission.plagiarism_percent >= 40 ? "#ffe5d0" : "#d1e7dd",
                        color:
                          selectedSubmission.plagiarism_percent >= 70 ? "#dc3545" :
                          selectedSubmission.plagiarism_percent >= 40 ? "#fd7e14" : "#198754",
                        fontWeight: "600",
                      }}>
                        {selectedSubmission.plagiarism_percent}% similarity —{" "}
                        {selectedSubmission.plagiarism_percent >= 70 ? "⚠️ High risk" :
                         selectedSubmission.plagiarism_percent >= 40 ? "⚠️ Moderate" :
                         "✅ Original"}
                      </div>
                    </div>
                  )}

                  {/* Design Score */}
                  {selectedSubmission.design_score !== null &&
                    selectedSubmission.design_score !== undefined && (
                    <div style={{ marginBottom: "14px" }}>
                      <label style={{
                        fontSize: "12px", fontWeight: "600",
                        color: "#6c757d", marginBottom: "6px", display: "block",
                      }}>
                        DESIGN SCORE
                      </label>
                      <div style={{
                        padding: "8px 12px", borderRadius: "6px",
                        backgroundColor: "#d1e7dd", color: "#198754",
                        fontWeight: "600", fontSize: "13px",
                      }}>
                        🎨 {selectedSubmission.design_score}/10
                      </div>
                    </div>
                  )}

                  {/* AI Feedback */}
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{
                      fontSize: "12px", fontWeight: "600",
                      color: "#6c757d", marginBottom: "6px", display: "block",
                    }}>
                      AI FEEDBACK
                    </label>
                    <div style={{
                      backgroundColor: "#fff3cd", borderRadius: "8px",
                      padding: "10px 12px", fontSize: "13px",
                      color: "#664d03", border: "1px solid #ffe69c",
                    }}>
                      {selectedSubmission.ai_feedback}
                    </div>
                  </div>

                  {/* Mentor Status */}
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{
                      fontSize: "12px", fontWeight: "600",
                      color: "#6c757d", marginBottom: "6px", display: "block",
                    }}>
                      MARK STATUS
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      style={{
                        width: "100%", padding: "8px 12px",
                        borderRadius: "6px", border: "1px solid #dee2e6",
                        fontSize: "13px", color: "#212529",
                        backgroundColor: "#fff", cursor: "pointer",
                      }}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="approved">✅ Approved</option>
                      <option value="needs_improvement">⚠️ Needs Improvement</option>
                    </select>
                  </div>

                  {/* Mentor Comment */}
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{
                      fontSize: "12px", fontWeight: "600",
                      color: "#6c757d", marginBottom: "6px", display: "block",
                    }}>
                      YOUR COMMENT
                    </label>
                    <textarea
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Write your feedback for the student here..."
                      style={{
                        width: "100%", padding: "10px 12px",
                        borderRadius: "6px", border: "1px solid #dee2e6",
                        fontSize: "13px", color: "#212529",
                        resize: "vertical", fontFamily: "inherit",
                      }}
                    />
                  </div>

                  {successMsg && (
                    <div style={{
                      padding: "8px 12px", borderRadius: "6px",
                      marginBottom: "12px", fontSize: "13px",
                      backgroundColor: successMsg.includes("Failed") ? "#f8d7da" : "#d1e7dd",
                      color: successMsg.includes("Failed") ? "#842029" : "#0a3622",
                    }}>
                      {successMsg}
                    </div>
                  )}

                  <button
                    onClick={handleSaveFeedback}
                    disabled={saving}
                    style={{
                      width: "100%", padding: "10px",
                      backgroundColor: saving ? "#6c757d" : "#198754",
                      color: "#fff", border: "none", borderRadius: "6px",
                      cursor: saving ? "not-allowed" : "pointer",
                      fontWeight: "600", fontSize: "14px",
                    }}
                  >
                    {saving ? "Saving..." : "💾 Save Feedback"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* ===== TAB 2 — STUDENT PROGRESS ===== */}
        {activeTab === "progress" && (
          <div>
            {progress.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "60px",
                backgroundColor: "#fff", borderRadius: "12px",
                border: "1px solid #dee2e6", color: "#6c757d",
              }}>
                <div style={{ fontSize: "40px" }}>📊</div>
                <p style={{ marginTop: "12px" }}>No student progress data yet.</p>
              </div>
            ) : (
              <>
                {/* All Students Average Score Chart */}
                <div style={{
                  backgroundColor: "#ffffff", borderRadius: "12px",
                  padding: "24px", marginBottom: "20px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                  border: "1px solid #dee2e6",
                }}>
                  <h6 style={{
                    fontWeight: "600", color: "#212529",
                    marginBottom: "16px", fontSize: "14px",
                  }}>
                    📊 All Students — Average Score Comparison
                  </h6>
                  {buildAllStudentsChart() && (
                    <Bar data={buildAllStudentsChart()} options={chartOptions} />
                  )}
                </div>

                {/* Student Cards + Individual Charts */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                  gap: "16px", marginBottom: "20px",
                }}>
                  {progress.map((student) => (
                    <div
                      key={student.student_id}
                      onClick={() => setSelectedStudent(
                        selectedStudent?.student_id === student.student_id
                          ? null : student
                      )}
                      style={{
                        backgroundColor: "#ffffff", borderRadius: "12px",
                        padding: "20px", cursor: "pointer",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                        border: selectedStudent?.student_id === student.student_id
                          ? "2px solid #198754" : "1px solid #dee2e6",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "flex-start", marginBottom: "12px",
                      }}>
                        <div>
                          <div style={{
                            fontWeight: "600", fontSize: "14px", color: "#212529",
                          }}>
                            👤 {student.student_name}
                          </div>
                          <div style={{ fontSize: "12px", color: "#6c757d", marginTop: "2px" }}>
                            {student.domain} · {student.difficulty}
                          </div>
                        </div>
                        <div style={{
                          backgroundColor:
                            student.avg_score >= 7 ? "#d1e7dd" :
                            student.avg_score >= 5 ? "#ffe5d0" : "#f8d7da",
                          color:
                            student.avg_score >= 7 ? "#198754" :
                            student.avg_score >= 5 ? "#fd7e14" : "#dc3545",
                          fontWeight: "700", fontSize: "16px",
                          padding: "4px 12px", borderRadius: "8px",
                        }}>
                          {student.avg_score}/10
                        </div>
                      </div>

                      <div style={{
                        display: "flex", gap: "8px", fontSize: "12px", color: "#6c757d",
                      }}>
                        <span>📋 {student.total_submissions} submission{student.total_submissions !== 1 ? "s" : ""}</span>
                        <span>·</span>
                        <span style={{
                          color:
                            student.avg_score >= 7 ? "#198754" :
                            student.avg_score >= 5 ? "#fd7e14" : "#dc3545",
                          fontWeight: "600",
                        }}>
                          {student.avg_score >= 7 ? "🌟 High Performer" :
                           student.avg_score >= 5 ? "📈 Average" : "📉 Needs Help"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Individual Student Score History Chart */}
                {selectedStudent && (
                  <div style={{
                    backgroundColor: "#ffffff", borderRadius: "12px",
                    padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                    border: "1px solid #dee2e6",
                  }}>
                    <h6 style={{
                      fontWeight: "600", color: "#212529",
                      marginBottom: "16px", fontSize: "14px",
                    }}>
                      📈 {selectedStudent.student_name}'s Score History
                    </h6>
                    {selectedStudent.score_history.length > 1 ? (
                      <Line
                        data={buildChartData(selectedStudent)}
                        options={chartOptions}
                      />
                    ) : (
                      <div style={{
                        textAlign: "center", padding: "30px",
                        color: "#6c757d", fontSize: "13px",
                      }}>
                        At least 2 submissions needed to show progress trend.
                        <div style={{ marginTop: "12px" }}>
                          <strong>Current score:</strong>{" "}
                          {selectedStudent.score_history[0]?.score}/10
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default MentorDashboard;