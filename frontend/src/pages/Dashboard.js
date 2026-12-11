import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import {
  getAssessmentResult,
  getRecommendedTasks,
  getSubmissionHistory,
} from "../services/api";
import Chatbot from "../components/Chatbot";

function StudentDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [result, setResult] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user) { navigate("/login"); return; }

    Promise.all([
      getAssessmentResult(),
      getRecommendedTasks(),
      getSubmissionHistory(),
    ])
      .then(([resultRes, tasksRes, historyRes]) => {
        setResult(resultRes.data);
        setTasks(tasksRes.data.tasks || []);
        setSubmissions(historyRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const completedTasks = submissions.length;
  const totalTasks = tasks.length;
  const pendingTasks = Math.max(0, totalTasks - completedTasks);

  if (loading) {
    return (
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{
          marginLeft: "230px",
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          backgroundColor: "#f8f9fa",
        }}>
          <div style={{ textAlign: "center", color: "#6c757d" }}>
            <div style={{ fontSize: "40px" }}>⏳</div>
            <p style={{ marginTop: "12px" }}>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: "flex",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh",
    }}>
      <Sidebar />

      {/* Main Content */}
      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        {/* Welcome Header */}
        <div style={{ marginBottom: "28px" }}>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            👋 Welcome back, {user?.username}!
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            Here's an overview of your internship progress.
          </p>
        </div>

        {/* Stat Cards Row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          marginBottom: "24px",
        }}>
          {[
            { label: "Total Tasks", value: totalTasks, color: "#0d6efd", bg: "#cfe2ff", icon: "📋" },
            { label: "Completed", value: completedTasks, color: "#198754", bg: "#d1e7dd", icon: "✅" },
            { label: "Pending", value: pendingTasks, color: "#dc3545", bg: "#f8d7da", icon: "⏳" },
          ].map((card) => (
            <div key={card.label} style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "20px 24px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              borderLeft: `4px solid ${card.color}`,
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}>
              <div style={{
                backgroundColor: card.bg,
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "22px",
              }}>
                {card.icon}
              </div>
              <div>
                <div style={{
                  fontSize: "26px",
                  fontWeight: "700",
                  color: card.color,
                  lineHeight: 1,
                }}>
                  {card.value}
                </div>
                <div style={{ color: "#6c757d", fontSize: "13px", marginTop: "4px" }}>
                  {card.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Assessment Result Card */}
        {result && (
          <div style={{
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            marginBottom: "20px",
          }}>
            <h6 style={{
              color: "#212529",
              fontWeight: "600",
              marginBottom: "16px",
              fontSize: "15px",
            }}>
              🎯 Skill Assessment Result
            </h6>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "12px",
              marginBottom: "16px",
            }}>
              {[
                { label: "Domain", value: result.recommended_domain, color: "#0d6efd", bg: "#cfe2ff" },
                { label: "Score", value: `${result.score} / ${result.total_questions}`, color: "#198754", bg: "#d1e7dd" },
                { label: "Level", value: result.difficulty, color: "#fd7e14", bg: "#ffe5d0" },
              ].map((item) => (
                <div key={item.label} style={{
                  textAlign: "center",
                  backgroundColor: item.bg,
                  borderRadius: "10px",
                  padding: "14px",
                }}>
                  <div style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    color: item.color,
                  }}>
                    {item.value}
                  </div>
                  <div style={{
                    color: "#6c757d",
                    fontSize: "12px",
                    marginTop: "4px",
                  }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate("/result")}
              style={{
                padding: "8px 20px",
                backgroundColor: "#0d6efd",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              View Full Result →
            </button>
          </div>
        )}

        {/* Quick Action Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "16px",
        }}>
          <div
            onClick={() => navigate("/tasks")}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "24px",
              cursor: "pointer",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
              transition: "box-shadow 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(13,110,253,0.15)";
              e.currentTarget.style.borderColor = "#0d6efd";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.08)";
              e.currentTarget.style.borderColor = "#dee2e6";
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "10px" }}>📋</div>
            <div style={{ fontWeight: "600", color: "#212529", fontSize: "15px" }}>
              Browse Tasks
            </div>
            <div style={{ fontSize: "13px", color: "#6c757d", marginTop: "4px" }}>
              View and submit your recommended tasks
            </div>
          </div>

          <div
            onClick={() => navigate("/history")}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "24px",
              cursor: "pointer",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
              transition: "box-shadow 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(25,135,84,0.15)";
              e.currentTarget.style.borderColor = "#198754";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.08)";
              e.currentTarget.style.borderColor = "#dee2e6";
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "10px" }}>📂</div>
            <div style={{ fontWeight: "600", color: "#212529", fontSize: "15px" }}>
              My Submissions
            </div>
            <div style={{ fontSize: "13px", color: "#6c757d", marginTop: "4px" }}>
              Review your past task submissions
            </div>
          </div>
        </div>

        {/* ✅ AI Chatbot */}
        <Chatbot />

      </div>
    </div>
  );
}

export default StudentDashboard;