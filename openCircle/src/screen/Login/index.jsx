import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Container, Card, Button, Alert } from "react-bootstrap";

import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      setError("");

      await login(email, password);

      if (location.state?.redirect === "create") {
        navigate("/?create=true");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center py-5"
      style={{
        minHeight: "80vh",
      }}
    >
      <Card
        className="border-0 shadow-sm p-4"
        style={{
          width: "100%",

          maxWidth: "430px",

          borderRadius: "18px",
        }}
      >
        <div className="text-center mb-4">
          <h3 className="fw-bold">Welcome Back</h3>

          <p className="text-muted small">Login to your OpenCircle account</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="fw-semibold small">Email Address</label>

            <input
              type="email"
              className="form-control rounded-3"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-2">
            <label className="fw-semibold small">Password</label>

            <input
              type="password"
              className="form-control rounded-3"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="text-end mb-3">
            <Link
              to="/forgot-password"
              className="small text-decoration-none fw-semibold"
              style={{
                color: "#5b5fee",
              }}
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-100 rounded-pill fw-bold py-2 border-0"
            style={{
              background: "#5b5fee",
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="text-center mt-4 small">
          Don't have an account?
          <Link
            to="/register"
            className="ms-1 fw-bold text-decoration-none"
            style={{
              color: "#5b5fee",
            }}
          >
            Create Account
          </Link>
        </div>
      </Card>
    </Container>
  );
}
