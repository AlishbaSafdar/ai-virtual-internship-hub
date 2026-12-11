import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  const navItems = [
    { label: "🏠 Dashboard", path: "/admin-dashboard" },
  ];

  return (
    <div style={{
      width: "230px",
      minHeight: "100vh",
      backgroundColor: "#ffffff",
      borderRight: "2px solid #6f42c1",
      display: "flex",
      flexDirection: "column",
      padding: "24px 16px",
      position: "fixed",
      top: 0,
      left: 0,
      zIndex: 100,
      boxShadow: "2px 0 8px rgba(0,0,0,0.06)",
    }}>
    <div>
      <div style={{ marginBottom: "32px", textAlign: "center" }}>
        <div style={{ fontSize: "32px" }}>⚙️</div>
        <div style={{
          color: "#6f42c1",
          fontWeight: "700",
          fontSize: "13px",
          marginTop: "8px",
          lineHeight: "1.5",
        }}>
          AI Virtual<br />Internship Hub
        </div>
        <div style={{
          backgroundColor: "#e2d9f3",
          color: "#6f42c1",
          fontSize: "11px",
          fontWeight: "600",
          borderRadius: "20px",
          padding: "3px 10px",
          marginTop: "8px",
          display: "inline-block",
        }}>
          ADMIN
        </div>
        {user && (
          <div style={{
            color: "#6c757d",
            fontSize: "12px",
            marginTop: "8px",
            backgroundColor: "#f5f0ff",
            borderRadius: "20px",
            padding: "4px 12px",
            border: "1px solid #d8c9f0",
          }}>
            👤 {user.username}
          </div>
        )}
      </div>

      <hr style={{ borderColor: "#e2d9f3", margin: "0 0 16px 0" }} />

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
                backgroundColor: isActive ? "#6f42c1" : "transparent",
                color: isActive ? "#ffffff" : "#495057",
                fontWeight: isActive ? "600" : "400",
                fontSize: "14px",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = "#e2d9f3";
                  e.target.style.color = "#6f42c1";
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

        <a
          href="http://127.0.0.1:8000/admin"
          target="_blank"
          rel="noreferrer"
          style={{
            display: "block",
            width: "100%",
            textAlign: "left",
            padding: "11px 16px",
            marginBottom: "6px",
            borderRadius: "8px",
            border: "1px solid #e2d9f3",
            cursor: "pointer",
            backgroundColor: "transparent",
            color: "#6f42c1",
            fontWeight: "400",
            fontSize: "14px",
            textDecoration: "none",
            transition: "all 0.15s",
            boxSizing: "border-box",
          }}
        >
          🔧 Django Admin Panel
        </a>
      </div>

      <hr style={{ borderColor: "#e2d9f3", margin: "16px 0" }} />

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
   </div>
  );
}

export default AdminSidebar;