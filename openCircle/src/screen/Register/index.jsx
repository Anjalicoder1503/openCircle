import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Card, Button, Alert } from "react-bootstrap";

import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const [step, setStep] = useState(1);

  const [username, setUsername] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [otp, setOtp] = useState("");

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);

  const [timer, setTimer] = useState(0);

  // ==========================
  // OTP TIMER
  // ==========================

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // ==========================
  // SEND OTP
  // ==========================

  const sendOTP = async () => {
    try {
      setLoading(true);

      setError("");

      setMessage("");

      await api.sendRegisterOTP(email);

      setMessage("OTP sent successfully to your email");

      setStep(2);

      setTimer(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // RESEND OTP
  // ==========================

  const resendOTP = async () => {
    try {
      setLoading(true);

      setError("");

      setMessage("");

      await api.resendRegisterOTP(email);

      setMessage("New OTP sent successfully");

      setTimer(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // CREATE ACCOUNT
  // ==========================

  const createAccount = async () => {
    try {
      setLoading(true);

      setError("");

      await register(username, email, password, otp);

      navigate("/");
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
          maxWidth: "430px",
          width: "100%",
          borderRadius: "18px",
        }}
      >
        <div className="text-center mb-4">
          <h3 className="fw-bold">Create Account</h3>

          <p className="text-muted small">Join OpenCircle community</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {message && <Alert variant="success">{message}</Alert>}

        {step === 1 && (
          <>
            <label className="small fw-bold">Username</label>

            <input
              className="form-control rounded-3 mb-3"
              placeholder="u/username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <label className="small fw-bold">Email</label>

            <input
              type="email"
              className="form-control rounded-3 mb-3"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label className="small fw-bold">Password</label>

            <input
              type="password"
              className="form-control rounded-3 mb-4"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              className="w-100 rounded-pill fw-bold border-0"
              style={{
                background: "#5b5fee",
              }}
              disabled={loading}
              onClick={sendOTP}
            >
              {loading ? "Sending OTP..." : "Verify Email"}
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-center mb-3">
              <p className="text-muted">
                OTP sent to
                <br />
                <b>{email}</b>
              </p>
            </div>

            <input
              className="form-control text-center fs-3 fw-bold rounded-3 mb-3"
              style={{
                letterSpacing: "8px",
              }}
              maxLength="6"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />

            <Button
              className="w-100 rounded-pill fw-bold border-0"
              style={{
                background: "#5b5fee",
              }}
              disabled={loading}
              onClick={createAccount}
            >
              {loading ? "Creating..." : "Create Account"}
            </Button>

            <div className="text-center mt-3">
              {timer > 0 ? (
                <small className="text-muted">Resend OTP in {timer}s</small>
              ) : (
                <Button variant="link" disabled={loading} onClick={resendOTP}>
                  Resend OTP
                </Button>
              )}
            </div>

            <Button
              variant="link"
              className="w-100 mt-2"
              onClick={() => {
                setStep(1);
                setTimer(0);
              }}
            >
              Edit Details
            </Button>
          </>
        )}

        <div className="text-center mt-4 small">
          Already have account?
          <Link
            to="/login"
            className="ms-1 fw-bold text-decoration-none"
            style={{
              color: "#5b5fee",
            }}
          >
            Login
          </Link>
        </div>
      </Card>
    </Container>
  );
}
