import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import { getAdminStats } from "../services/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend
);

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }

    getAdminStats()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (status) => {
    if (status === "approved") return { color: "#198754", bg: "#d1e7dd" };
    if (status === "needs_improvement") return { color: "#dc3545", bg: "#f8d7da" };
    return { color: "#fd7e14", bg: "#ffe5d0" };
  };

  const statusLabel = (status) => {
    if (status === "approved") return "✅ Approved";
    if (status === "needs_improvement") return "⚠️ Needs Improvement";
    return "⏳ Pending";
  };

  const roleColor = (role) => {
    if (role === "student") return { color: "#0d6efd", bg: "#cfe2ff" };
    if (role === "mentor") return { color: "#198754", bg: "#d1e7dd" };
    return { color: "#6f42c1", bg: "#e2d9f3" };
  };

  // ✅ Doughnut chart — submission status
  const submissionChart = stats ? {
    labels: ["Approved", "Pending", "Needs Improvement"],
    datasets: [{
      data: [
        stats.submission_stats.approved,
        stats.submission_stats.pending,
        stats.submission_stats.needs_improvement,
      ],
      backgroundColor: [
        "rgba(25,135,84,0.8)",
        "rgba(253,126,20,0.8)",
        "rgba(220,53,69,0.8)",
      ],
      borderWidth: 0,
    }],
  } : null;

  // ✅ Bar chart — students per domain
  const domainChart = stats ? {
    labels: stats.domain_stats.map((d) => d.domain),
    datasets: [{
      label: "Students",
      data: stats.domain_stats.map((d) => d.students),
      backgroundColor: "rgba(111,66,193,0.7)",
      borderRadius: 6,
    }],
  } : null;

  if (loading) {
    return (
      <div style={{ display: "flex" }}>
        <AdminSidebar />
        <div style={{
          marginLeft: "230px", flex: 1, display: "flex",
          alignItems: "center", justifyContent: "center",
          minHeight: "100vh", backgroundColor: "#f8f9fa",
        }}>
          <div style={{ textAlign: "center", color: "#6c757d" }}>
            <div style={{ fontSize: "40px" }}>⏳</div>
            <p style={{ marginTop: "12px" }}>Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <AdminSidebar />

      <div style={{ marginLeft: "230px", flex: 1, padding: "32px" }}>

        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <h4 style={{ color: "#212529", fontWeight: "700", marginBottom: "4px" }}>
            ⚙️ Admin Dashboard
          </h4>
          <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
            Welcome {user?.username} — System overview and management
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px", marginBottom: "24px",
        }}>
          {[
            {
              label: "Total Users", value: stats.user_stats.total,
              color: "#6f42c1", bg: "#e2d9f3", icon: "👥",
            },
            {
              label: "Students", value: stats.user_stats.students,
              color: "#0d6efd", bg: "#cfe2ff", icon: "🎓",
            },
            {
              label: "Total Submissions", value: stats.submission_stats.total,
              color: "#198754", bg: "#d1e7dd", icon: "📋",
            },
            {
              label: "Assessments Taken", value: stats.assessment_stats.total,
              color: "#fd7e14", bg: "#ffe5d0", icon: "📝",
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
                  fontSize: "22px", fontWeight: "700",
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

        {/* Tab Navigation */}
        <div style={{
          display: "flex", gap: "4px", marginBottom: "20px",
          backgroundColor: "#fff", borderRadius: "10px",
          padding: "4px", border: "1px solid #dee2e6",
          width: "fit-content",
        }}>
          {[
            { key: "overview", label: "📊 Overview" },
            { key: "users", label: "👥 Users" },
            { key: "submissions", label: "📋 Submissions" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "8px 20px", borderRadius: "8px",
                border: "none", cursor: "pointer", fontSize: "13px",
                fontWeight: "600",
                backgroundColor: activeTab === tab.key ? "#6f42c1" : "transparent",
                color: activeTab === tab.key ? "#fff" : "#6c757d",
                transition: "all 0.15s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== TAB 1 — OVERVIEW ===== */}
        {activeTab === "overview" && (
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr",
            gap: "20px",
          }}>

            {/* Submission Status Chart */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
            }}>
              <h6 style={{
                fontWeight: "600", color: "#212529",
                marginBottom: "16px", fontSize: "14px",
              }}>
                📊 Submission Status Breakdown
              </h6>
              {submissionChart && stats.submission_stats.total > 0 ? (
                <div style={{ maxWidth: "280px", margin: "0 auto" }}>
                  <Doughnut
                    data={submissionChart}
                    options={{
                      responsive: true,
                      plugins: { legend: { position: "bottom" } },
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  textAlign: "center", color: "#6c757d",
                  padding: "40px", fontSize: "13px",
                }}>
                  No submissions yet
                </div>
              )}
            </div>

            {/* Domain Distribution Chart */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
            }}>
              <h6 style={{
                fontWeight: "600", color: "#212529",
                marginBottom: "16px", fontSize: "14px",
              }}>
                🎯 Students Per Domain
              </h6>
              {domainChart ? (
                <Bar
                  data={domainChart}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, ticks: { stepSize: 1 } },
                    },
                  }}
                />
              ) : (
                <div style={{
                  textAlign: "center", color: "#6c757d",
                  padding: "40px", fontSize: "13px",
                }}>
                  No data yet
                </div>
              )}
            </div>

            {/* User Role Breakdown */}
            <div style={{
              backgroundColor: "#ffffff", borderRadius: "12px",
              padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              border: "1px solid #dee2e6",
              gridColumn: "1 / -1",
            }}>
              <h6 style={{
                fontWeight: "600", color: "#212529",
                marginBottom: "16px", fontSize: "14px",
              }}>
                👥 User Role Summary
              </h6>
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
                gap: "16px",
              }}>
                {[
                  {
                    label: "Students", value: stats.user_stats.students,
                    color: "#0d6efd", bg: "#cfe2ff", icon: "🎓",
                  },
                  {
                    label: "Mentors", value: stats.user_stats.mentors,
                    color: "#198754", bg: "#d1e7dd", icon: "👨‍🏫",
                  },
                  {
                    label: "Admins", value: stats.user_stats.admins,
                    color: "#6f42c1", bg: "#e2d9f3", icon: "⚙️",
                  },
                ].map((item) => (
                  <div key={item.label} style={{
                    backgroundColor: item.bg, borderRadius: "10px",
                    padding: "20px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: "28px" }}>{item.icon}</div>
                    <div style={{
                      fontSize: "24px", fontWeight: "700",
                      color: item.color, marginTop: "8px",
                    }}>
                      {item.value}
                    </div>
                    <div style={{
                      fontSize: "13px", color: "#6c757d", marginTop: "4px",
                    }}>
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== TAB 2 — USERS ===== */}
        {activeTab === "users" && (
          <div style={{
            backgroundColor: "#ffffff", borderRadius: "12px",
            padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            border: "1px solid #dee2e6",
          }}>
            <h6 style={{
              fontWeight: "600", color: "#212529",
              marginBottom: "16px", fontSize: "14px",
            }}>
              👥 All Users ({stats.all_users.length})
            </h6>

            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%", borderCollapse: "collapse", fontSize: "13px",
              }}>
                <thead>
                  <tr style={{ backgroundColor: "#f8f9fa" }}>
                    {["ID", "Username", "Email", "Role",
                      "Domain", "Submissions", "Joined"].map((h) => (
                      <th key={h} style={{
                        padding: "10px 14px", textAlign: "left",
                        fontWeight: "600", color: "#495057",
                        borderBottom: "2px solid #dee2e6",
                        whiteSpace: "nowrap",
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.all_users.map((u, idx) => {
                    const rc = roleColor(u.role);
                    return (
                      <tr key={idx} style={{
                        borderBottom: "1px solid #dee2e6",
                      }}>
                        <td style={{
                          padding: "10px 14px", color: "#6c757d",
                        }}>
                          {u.id}
                        </td>
                        <td style={{
                          padding: "10px 14px", fontWeight: "600",
                          color: "#212529",
                        }}>
                          {u.username}
                        </td>
                        <td style={{
                          padding: "10px 14px", color: "#6c757d",
                        }}>
                          {u.email || "N/A"}
                        </td>
                        <td style={{ padding: "10px 14px" }}>
                          <span style={{
                            backgroundColor: rc.bg, color: rc.color,
                            fontWeight: "600", padding: "3px 10px",
                            borderRadius: "20px", fontSize: "12px",
                          }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{
                          padding: "10px 14px", color: "#495057",
                        }}>
                          {u.domain}
                        </td>
                        <td style={{
                          padding: "10px 14px", color: "#495057",
                          textAlign: "center",
                        }}>
                          {u.submissions}
                        </td>
                        <td style={{
                          padding: "10px 14px", color: "#6c757d",
                          whiteSpace: "nowrap",
                        }}>
                          {u.date_joined}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== TAB 3 — SUBMISSIONS ===== */}
        {activeTab === "submissions" && (
          <div style={{
            backgroundColor: "#ffffff", borderRadius: "12px",
            padding: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            border: "1px solid #dee2e6",
          }}>
            <h6 style={{
              fontWeight: "600", color: "#212529",
              marginBottom: "16px", fontSize: "14px",
            }}>
              📋 Recent Submissions (Last 10)
            </h6>

            {stats.recent_submissions.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "40px",
                color: "#6c757d", fontSize: "13px",
              }}>
                No submissions yet.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{
                  width: "100%", borderCollapse: "collapse",
                  fontSize: "13px",
                }}>
                  <thead>
                    <tr style={{ backgroundColor: "#f8f9fa" }}>
                      {["Student", "Task", "Domain",
                        "Score", "Status", "Date"].map((h) => (
                        <th key={h} style={{
                          padding: "10px 14px", textAlign: "left",
                          fontWeight: "600", color: "#495057",
                          borderBottom: "2px solid #dee2e6",
                          whiteSpace: "nowrap",
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_submissions.map((sub, idx) => {
                      const sc = statusColor(sub.mentor_status);
                      return (
                        <tr key={idx} style={{
                          borderBottom: "1px solid #dee2e6",
                        }}>
                          <td style={{
                            padding: "10px 14px", fontWeight: "600",
                            color: "#212529",
                          }}>
                            {sub.student}
                          </td>
                          <td style={{
                            padding: "10px 14px", color: "#495057",
                          }}>
                            {sub.task_title}
                          </td>
                          <td style={{
                            padding: "10px 14px", color: "#6c757d",
                          }}>
                            {sub.domain}
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              backgroundColor:
                                sub.score >= 7 ? "#d1e7dd" :
                                sub.score >= 5 ? "#ffe5d0" : "#f8d7da",
                              color:
                                sub.score >= 7 ? "#198754" :
                                sub.score >= 5 ? "#fd7e14" : "#dc3545",
                              fontWeight: "600", padding: "2px 10px",
                              borderRadius: "20px",
                            }}>
                              {sub.score}/10
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              backgroundColor: sc.bg, color: sc.color,
                              fontSize: "11px", fontWeight: "600",
                              padding: "3px 8px", borderRadius: "20px",
                            }}>
                              {statusLabel(sub.mentor_status)}
                            </span>
                          </td>
                          <td style={{
                            padding: "10px 14px", color: "#6c757d",
                            whiteSpace: "nowrap",
                          }}>
                            {sub.created_at}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;