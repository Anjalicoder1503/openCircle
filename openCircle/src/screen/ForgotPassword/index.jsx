import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Card, Button, Alert } from "react-bootstrap";

import { api } from "../../services/api";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");

  const [otp, setOtp] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [timer, setTimer] = useState(0);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // ==========================
  // TIMER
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

      await api.sendForgotOTP(email);

      setMessage("OTP sent successfully");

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

      await api.resendForgotOTP(email);

      setMessage("New OTP sent");

      setTimer(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // VERIFY OTP
  // ==========================

  const verifyOTP = async () => {
    try {
      setLoading(true);

      setError("");

      await api.verifyForgotOTP(email, otp);

      setMessage("OTP verified");

      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // RESET PASSWORD
  // ==========================

  const resetPassword = async () => {
    try {
      if (password !== confirmPassword) {
        setError("Passwords do not match");

        return;
      }

      setLoading(true);

      setError("");

      await api.resetPassword(email, password);

      setMessage("Password updated successfully");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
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
          <h3 className="fw-bold">Forgot Password</h3>

          <p className="text-muted small">Reset your OpenCircle account</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {message && <Alert variant="success">{message}</Alert>}

        {step === 1 && (
          <>
            <label className="small fw-bold">Email</label>

            <input
              type="email"
              className="form-control rounded-3 mb-4"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Button
              className="w-100 rounded-pill fw-bold border-0"
              style={{
                background: "#5b5fee",
              }}
              disabled={loading}
              onClick={sendOTP}
            >
              {loading ? "Sending..." : "Send OTP"}
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-center text-muted">
              OTP sent to
              <br />
              <b>{email}</b>
            </p>

            <input
              className="form-control text-center fs-3 fw-bold mb-3"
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
              onClick={verifyOTP}
            >
              Verify OTP
            </Button>

            <div className="text-center mt-3">
              {timer > 0 ? (
                <small className="text-muted">Resend OTP in {timer}s</small>
              ) : (
                <Button variant="link" onClick={resendOTP}>
                  Resend OTP
                </Button>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <label className="small fw-bold">New Password</label>

            <input
              type="password"
              className="form-control mb-3"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <label className="small fw-bold">Confirm Password</label>

            <input
              type="password"
              className="form-control mb-4"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button
              className="w-100 rounded-pill fw-bold border-0"
              style={{
                background: "#5b5fee",
              }}
              disabled={loading}
              onClick={resetPassword}
            >
              Reset Password
            </Button>
          </>
        )}

        <div className="text-center mt-4">
          <Link to="/login" className="text-decoration-none">
            Back to Login
          </Link>
        </div>
      </Card>
    </Container>
  );
}
