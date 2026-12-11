import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

function MentorSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  const navItems = [
    { label: "🏠 Dashboard", path: "/mentor-dashboard" },
  ];

  return (
    <div style={{
      width: "230px",
      minHeight: "100vh",
      backgroundColor: "#ffffff",
      borderRight: "2px solid #198754",
      display: "flex",
      flexDirection: "column",
      padding: "24px 16px",
      position: "fixed",
      top: 0,
      left: 0,
      zIndex: 100,
      boxShadow: "2px 0 8px rgba(0,0,0,0.06)",
    }}>

      {/* Logo */}
      <div style={{ marginBottom: "32px", textAlign: "center" }}>
        <div style={{ fontSize: "32px" }}>👨‍🏫</div>
        <div style={{
          color: "#198754",
          fontWeight: "700",
          fontSize: "13px",
          marginTop: "8px",
          lineHeight: "1.5",
        }}>
          AI Virtual<br />Internship Hub
        </div>
        <div style={{
          backgroundColor: "#d1e7dd",
          color: "#198754",
          fontSize: "11px",
          fontWeight: "600",
          borderRadius: "20px",
          padding: "3px 10px",
          marginTop: "8px",
          display: "inline-block",
        }}>
          MENTOR
        </div>
        {user && (
          <div style={{
            color: "#6c757d",
            fontSize: "12px",
            marginTop: "8px",
            backgroundColor: "#f0fff4",
            borderRadius: "20px",
            padding: "4px 12px",
            border: "1px solid #b7dfc8",
          }}>
            👤 {user.username}
          </div>
        )}
      </div>

      <hr style={{ borderColor: "#d1e7dd", margin: "0 0 16px 0" }} />

      {/* Nav Items */}
      <div style={{ flex: 1 }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "11px 16px",
                marginBottom: "6px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                backgroundColor: isActive ? "#198754" : "transparent",
                color: isActive ? "#ffffff" : "#495057",
                fontWeight: isActive ? "600" : "400",
                fontSize: "14px",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = "#d1e7dd";
                  e.target.style.color = "#198754";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = "transparent";
                  e.target.style.color = "#495057";
                }
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <hr style={{ borderColor: "#d1e7dd", margin: "16px 0" }} />

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          width: "100%",
          padding: "11px 16px",
          borderRadius: "8px",
          border: "1px solid #dc3545",
          cursor: "pointer",
          backgroundColor: "transparent",
          color: "#dc3545",
          fontWeight: "600",
          fontSize: "14px",
          transition: "all 0.15s",
          textAlign: "left",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#dc3545";
          e.currentTarget.style.color = "#ffffff";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.color = "#dc3545";
        }}
      >
        🚪 Logout
      </button>
    </div>
  );
}

export default MentorSidebar;