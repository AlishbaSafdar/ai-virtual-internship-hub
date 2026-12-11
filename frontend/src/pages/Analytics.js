import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getStudentAnalytics } from "../services/api";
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
import Chatbot from "../components/Chatbot";

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend
);

function Analytics() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user) { navigate("/login"); return; }

    getStudentAnalytics()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: "top" } },
    scales: {
      y: { beginAtZero: true, max: 10, ticks: { stepSize: 1 } },
    },
  };

  // ✅ Line chart — score history over time
  const scoreHistoryChart = data?.score_history ? {
    labels: data.score_history.map((s) => s.task_title),
    datasets: [{
      label: "Score",
      data: data.score_history.map((s) => s.score),
      borderColor: "#0d6efd",
      backgroundColor: "rgba(13,110,253,0.1)",
      pointBackgroundColor: "#0d6efd",
      pointRadius: 5,
      tension: 0.3,
      fill: true,
    }],
  } : null;

  // ✅ Bar chart — domain averages
  const domainChart = data?.domain_avg ? {
    labels: Object.keys(data.domain_avg),
    datasets: [{
      label: "Average Score by Domain",
      data: Object.values(data.domain_avg),
      backgroundColor: Object.values(data.domain_avg).map((v) =>
        v >= 7 ? "rgba(25,135,84,0.7)" :
        v >= 5 ? "rgba(253,126,20,0.7)" :
        "rgba(220,53,69,0.7)"
      ),
      borderRadius: 6,
    }],
  } : null;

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
            <p style={{ marginTop: "12px" }}>Loading analytics...</p>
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
        <div style={{ marginBottom: "24px" }}>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            📊 My Analytics
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            Track your performance and progress over time
          </p>
        </div>

        {/* No data state */}
        {!data?.has_data ? (
          <div style={{
            textAlign: "center", padding: "60px",
            backgroundColor: "#fff", borderRadius: "12px",
            border: "1px solid #dee2e6", color: "#6c757d",
          }}>
            <div style={{ fontSize: "48px" }}>📊</div>
            <p style={{ marginTop: "16px", fontSize: "15px" }}>
              No data yet. Submit tasks to see your analytics!
            </p>
            <button
              onClick={() => navigate("/tasks")}
              style={{
                marginTop: "12px", padding: "10px 24px",
                backgroundColor: "#0d6efd", color: "#fff",
                border: "none", borderRadius: "6px",
                cursor: "pointer", fontWeight: "600",
              }}
            >
              Browse Tasks
            </button>
          </div>
        ) : (
          <>
            {/* ✅ Stats Cards */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
              gap: "16px", marginBottom: "24px",
            }}>
              {[
                {
                  label: "Total Submissions",
                  value: data.my_stats.total_submissions,
                  color: "#0d6efd", bg: "#cfe2ff", icon: "📋",
                },
                {
                  label: "Average Score",
                  value: `${data.my_stats.avg_score}/10`,
                  color: "#198754", bg: "#d1e7dd", icon: "⭐",
                },
                {
                  label: "Best Score",
                  value: `${data.my_stats.best_score}/10`,
                  color: "#6f42c1", bg: "#e2d9f3", icon: "🏆",
                },
                {
                  label: "Latest Score",
                  value: `${data.my_stats.latest_score}/10`,
                  color: "#fd7e14", bg: "#ffe5d0", icon: "🎯",
                },
              ].map((card) => (
                <div key={card.label} style={{
                  backgroundColor: "#ffffff", borderRadius: "12px",
                  padding: "16px 20px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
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
                      fontSize: "20px", fontWeight: "700",
                      color: card.color, lineHeight: 1,
                    }}>
                      {card.value}
                    </div>
                    <div style={{
                      color: "#6c757d", fontSize: "12px", marginTop: "4px",
                    }}>
                      {card.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ✅ KMeans Cluster Badge */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "20px 24px", marginBottom: "24px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
              display: "flex", alignItems: "center",
              justifyContent: "space-between",
            }}>
              <div>
                <h6 style={{
                  fontWeight: "600", color: "#212529",
                  marginBottom: "4px", fontSize: "14px",
                }}>
                  🤖 AI Performance Classification (KMeans Clustering)
                </h6>
                <p style={{ color: "#6c757d", margin: 0, fontSize: "13px" }}>
                  Based on your scores compared to all students,
                  the AI has classified your performance as:
                </p>
              </div>
              <div style={{
                backgroundColor: data.my_cluster.color + "20",
                color: data.my_cluster.color,
                fontWeight: "700", fontSize: "16px",
                padding: "10px 24px", borderRadius: "20px",
                border: `2px solid ${data.my_cluster.color}`,
                whiteSpace: "nowrap", marginLeft: "20px",
              }}>
                {data.my_cluster.label === "High Performer" ? "🌟" :
                 data.my_cluster.label === "Average Performer" ? "📈" : "📉"}{" "}
                {data.my_cluster.label}
              </div>
            </div>

            {/* ✅ Score Progress Chart */}
            {scoreHistoryChart && (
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
                  📈 Score Progress Over Time
                </h6>
                {data.score_history.length >= 2 ? (
                  <Line data={scoreHistoryChart} options={chartOptions} />
                ) : (
                  <div style={{
                    textAlign: "center", padding: "30px",
                    color: "#6c757d", fontSize: "13px",
                  }}>
                    Submit at least 2 tasks to see your progress trend.
                    <div style={{
                      marginTop: "12px", fontSize: "15px",
                      fontWeight: "600", color: "#0d6efd",
                    }}>
                      Current Score: {data.score_history[0]?.score}/10
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ✅ Domain Performance Chart */}
            {domainChart && (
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
                  📊 Average Score by Domain
                </h6>
                <Bar data={domainChart} options={chartOptions} />
              </div>
            )}

            {/* ✅ All Students Cluster Table */}
            {data.all_students_clusters.length > 0 && (
              <div style={{
                backgroundColor: "#ffffff", borderRadius: "12px",
                padding: "24px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                border: "1px solid #dee2e6",
              }}>
                <h6 style={{
                  fontWeight: "600", color: "#212529",
                  marginBottom: "16px", fontSize: "14px",
                }}>
                  👥 Student Performance Clusters
                  <span style={{
                    fontSize: "11px", fontWeight: "400",
                    color: "#6c757d", marginLeft: "8px",
                  }}>
                    (AI-grouped using KMeans Clustering)
                  </span>
                </h6>

                <div style={{ overflowX: "auto" }}>
                  <table style={{
                    width: "100%", borderCollapse: "collapse",
                    fontSize: "13px",
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f8f9fa" }}>
                        {["Student", "Avg Score", "Submissions", "AI Cluster"].map((h) => (
                          <th key={h} style={{
                            padding: "10px 14px", textAlign: "left",
                            fontWeight: "600", color: "#495057",
                            borderBottom: "2px solid #dee2e6",
                          }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.all_students_clusters.map((student, idx) => (
                        <tr key={idx} style={{
                          backgroundColor: student.is_current_user
                            ? "#f0f4ff" : "transparent",
                          borderBottom: "1px solid #dee2e6",
                        }}>
                          <td style={{ padding: "10px 14px", color: "#212529" }}>
                            {student.is_current_user ? (
                              <strong>👤 {student.student_name} (You)</strong>
                            ) : (
                              student.student_name
                            )}
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              backgroundColor:
                                student.avg_score >= 7 ? "#d1e7dd" :
                                student.avg_score >= 5 ? "#ffe5d0" : "#f8d7da",
                              color:
                                student.avg_score >= 7 ? "#198754" :
                                student.avg_score >= 5 ? "#fd7e14" : "#dc3545",
                              fontWeight: "600", padding: "2px 10px",
                              borderRadius: "20px",
                            }}>
                              {student.avg_score}/10
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px", color: "#6c757d" }}>
                            {student.total_submissions}
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              backgroundColor: student.cluster_color + "20",
                              color: student.cluster_color,
                              fontWeight: "600", padding: "3px 10px",
                              borderRadius: "20px", fontSize: "12px",
                              border: `1px solid ${student.cluster_color}40`,
                            }}>
                              {student.cluster === "High Performer" ? "🌟" :
                               student.cluster === "Average Performer" ? "📈" :
                               "📉"} {student.cluster}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ✅ AI Chatbot */}
        <Chatbot />
        
      </div>
    </div>
  );
}

export default Analytics;