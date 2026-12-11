import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getAssessmentResult, getRecommendedTasks, getSubmissionHistory } from "../services/api";
import Chatbot from "../components/Chatbot";

function Tasks() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [tasks, setTasks] = useState([]);
  const [domain, setDomain] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [submittedTitles, setSubmittedTitles] = useState([]);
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
        setDomain(resultRes.data.recommended_domain || "");
        setDifficulty(tasksRes.data.difficulty_level || "");
        setTasks(tasksRes.data.tasks || []);

        // ✅ Build a list of task titles already submitted by this student
        const titles = (historyRes.data || []).map((s) => s.task_title);
        setSubmittedTitles(titles);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const difficultyColor = {
    Beginner: "#2ec4b6",
    Intermediate: "#f77f00",
    Advanced: "#e94560",
  };

  if (loading) {
    return (
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{
          marginLeft: "240px", flex: 1, display: "flex",
          alignItems: "center", justifyContent: "center", minHeight: "100vh",
        }}>
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#f0f4f8", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ marginLeft: "240px", flex: 1, padding: "32px" }}>

        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <h2 style={{ color: "#1a1a2e", fontWeight: "700", marginBottom: "4px" }}>
            📋 Your Recommended Tasks
          </h2>
          <p style={{ color: "#718096", margin: 0 }}>
            Domain: <strong>{domain}</strong> &nbsp;|&nbsp; Level:{" "}
            <span style={{
              backgroundColor: difficultyColor[difficulty] || "#ccc",
              color: "#fff",
              padding: "2px 10px",
              borderRadius: "20px",
              fontSize: "13px",
            }}>
              {difficulty}
            </span>
          </p>
        </div>

        {/* Tasks Grid */}
        {tasks.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px",
            backgroundColor: "#fff", borderRadius: "16px",
            color: "#718096",
          }}>
            <div style={{ fontSize: "48px" }}>📭</div>
            <p style={{ marginTop: "16px" }}>No tasks available for your level yet.</p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}>
            {tasks.map((task, index) => {
              // ✅ Check if this specific task has already been submitted
              const isSubmitted = submittedTitles.includes(task.title);

              return (
                <div key={index} style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  padding: "24px",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  borderTop: `4px solid ${
                    isSubmitted ? "#198754" : (difficultyColor[task.difficulty] || "#4361ee")
                  }`,
                  opacity: isSubmitted ? 0.85 : 1,
                }}>
                  <div>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "flex-start", gap: "8px",
                    }}>
                      <h5 style={{ color: "#1a1a2e", fontWeight: "600", marginBottom: "10px" }}>
                        {task.title}
                      </h5>
                      {isSubmitted && (
                        <span style={{
                          backgroundColor: "#d1e7dd",
                          color: "#198754",
                          padding: "3px 10px",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: "700",
                          whiteSpace: "nowrap",
                        }}>
                          ✅ Submitted
                        </span>
                      )}
                    </div>
                    <p style={{ color: "#718096", fontSize: "14px", lineHeight: "1.6" }}>
                      {task.description}
                    </p>
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{
                      backgroundColor: `${difficultyColor[task.difficulty]}20`,
                      color: difficultyColor[task.difficulty] || "#4361ee",
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}>
                      {task.difficulty}
                    </span>

                    {isSubmitted ? (
                      <button
                        onClick={() => navigate("/history")}
                        style={{
                          padding: "8px 20px",
                          backgroundColor: "#198754",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600",
                          fontSize: "13px",
                        }}
                      >
                        View Submission
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate("/submit-task", {
                          state: { task_title: task.title, domain: domain },
                        })}
                        style={{
                          padding: "8px 20px",
                          backgroundColor: "#4361ee",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600",
                          fontSize: "13px",
                        }}
                      >
                        Submit →
                      </button>
                    )}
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

export default Tasks;