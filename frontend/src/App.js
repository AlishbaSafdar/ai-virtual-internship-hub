import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Assessment from "./pages/Assessment";
import Result from "./pages/Result";
import SubmitTask from "./pages/SubmitTask";
import Dashboard from "./pages/Dashboard";
import SubmissionHistory from "./pages/SubmissionHistory";
import Tasks from "./pages/Tasks";
import MentorDashboard from "./pages/MentorDashboard";
import Analytics from "./pages/Analytics";
import Portfolio from "./pages/Portfolio";
import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}

function MainApp() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // All pages that use a sidebar — hide top navbar on these
  const sidebarPages = [
    "/dashboard", "/tasks", "/history",
    "/result", "/submit-task", "/mentor-dashboard",
    "/analytics", "/portfolio", "/admin-dashboard",
  ];
  const isSidebarPage = sidebarPages.some((p) =>
    window.location.pathname.startsWith(p)
  );

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  // ✅ Student only route
  const StudentRoute = ({ children }) => {
    const u = JSON.parse(localStorage.getItem("user"));
    if (!u) return <Navigate to="/login" />;
    if (u.role !== "student") return <Navigate to="/login" />;
    return children;
  };

  // ✅ Mentor only route
  const MentorRoute = ({ children }) => {
    const u = JSON.parse(localStorage.getItem("user"));
    if (!u) return <Navigate to="/login" />;
    if (u.role !== "mentor") return <Navigate to="/login" />;
    return children;
  };
  
  // ✅ Add this route guard after MentorRoute
  const AdminRoute = ({ children }) => {
    const u = JSON.parse(localStorage.getItem("user"));
    if (!u) return <Navigate to="/login" />;
    if (u.role !== "admin") return <Navigate to="/login" />;
    return children;
  };

  return (
    <>
      {/* Top Navbar — only on public pages */}
      {!isSidebarPage && (
        <Navbar bg="dark" variant="dark" expand="lg" className="shadow">
          <Container>
            <Navbar.Brand as={Link} to="/">
              AI Virtual Internship Hub
            </Navbar.Brand>
            <Nav className="ms-auto">
              {user ? (
                <>
                  <Nav.Link disabled className="text-info">
                    Role: {user.role}
                  </Nav.Link>
                  <Button variant="outline-light" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">Login</Nav.Link>
                  <Nav.Link as={Link} to="/register">Register</Nav.Link>
                </>
              )}
            </Nav>
          </Container>
        </Navbar>
      )}

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Protected Routes */}
        <Route path="/dashboard" element={
          <StudentRoute><Dashboard /></StudentRoute>
        } />
        <Route path="/tasks" element={
          <StudentRoute><Tasks /></StudentRoute>
        } />
        <Route path="/history" element={
          <StudentRoute><SubmissionHistory /></StudentRoute>
        } />
        <Route path="/assessment" element={
          <StudentRoute><Assessment /></StudentRoute>
        } />
        <Route path="/result" element={
          <StudentRoute><Result /></StudentRoute>
        } />
        <Route path="/submit-task" element={
          <StudentRoute><SubmitTask /></StudentRoute>
        } />
        <Route path="/analytics" element={
          <StudentRoute><Analytics /></StudentRoute>
        } />
        <Route path="/portfolio" element={
          <StudentRoute><Portfolio /></StudentRoute>
        } />

        {/* Mentor Protected Routes */}
        <Route path="/mentor-dashboard" element={
          <MentorRoute><MentorDashboard /></MentorRoute>
        } />

        {/* Add this route with other protected routes */}
        <Route path="/admin-dashboard" element={
          <AdminRoute><AdminDashboard /></AdminRoute>
        } />

        {/* Default */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>

      {/* Footer — only on public pages */}
      {!isSidebarPage && (
        <footer className="bg-dark text-light text-center p-3 mt-5">
          © 2026 AI Virtual Internship Hub | Final Year Project
        </footer>
      )}
    </>
  );
}

export default App;