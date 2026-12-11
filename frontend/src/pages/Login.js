import { useState } from "react";
import API from "../services/api";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();

  const registerSuccessMessage = location.state?.message;

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [loginSuccessMessage, setLoginSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoginSuccessMessage("");

    try {
      const res = await API.post("users/login/", credentials);
      const userData = res.data;

      // ✅ Save to context (which saves to localStorage)
      loginUser(userData);

      // ✅ New code — mentor gets redirected properly
    if (userData.role === "student") {
      if (userData.has_taken_assessment) {
        navigate("/dashboard");
      } else {
        navigate("/assessment");
      }
    } else if (userData.role === "mentor") {
      navigate("/mentor-dashboard");
    } else if (userData.role === "admin") {
      navigate("/admin-dashboard");
    } else {
      setLoginSuccessMessage(
        `Login Successful! Logged in as ${userData.role}.`
      );
    } 
    } catch (error) {
      setErrorMessage("Invalid username or password.");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card className="p-4 shadow" style={{ width: "400px" }}>
        <h3 className="text-center text-primary mb-4">
          Login to AI Virtual Internship Hub
        </h3>

        {registerSuccessMessage && (
          <Alert variant="success" className="text-center">
            {registerSuccessMessage}
          </Alert>
        )}
        {loginSuccessMessage && (
          <Alert variant="success" className="text-center">
            {loginSuccessMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert variant="danger" className="text-center">
            {errorMessage}
          </Alert>
        )}

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control
              name="username"
              placeholder="Enter username"
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <div className="position-relative">
              <Form.Control
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                onChange={handleChange}
                required
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100">
            Login
          </Button>
        </Form>
      </Card>
    </Container>
  );
}

export default Login;