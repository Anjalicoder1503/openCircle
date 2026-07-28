import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Container, Card, Button, Alert } from "react-bootstrap";
import { FiRefreshCw, FiLock } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const registerSchema = Yup.object().shape({
  username: Yup.string().min(3, "Username must be at least 3 chars").required("Username is required"),
  email: Yup.string().email("Invalid email address").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  captchaInput: Yup.string().required("Please enter the captcha code"),
});

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Auth Steps: "credentials" -> "otp"
  const [step, setStep] = useState("credentials");
  const [formData, setFormData] = useState(null);

  // Captcha State
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaError, setCaptchaError] = useState("");

  // OTP State
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpNotice, setDemoOtpNotice] = useState("");
  const [apiError, setApiError] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Generate random 5-char alphanumeric Captcha
  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  // Step 1: Submit Registration Form & Captcha -> Send OTP
  const handleCredentialSubmit = async (values, { setSubmitting }) => {
    setApiError("");
    setCaptchaError("");

    // Validate Captcha
    if (values.captchaInput.toUpperCase() !== captchaCode) {
      setCaptchaError("Incorrect captcha code. Please try again.");
      generateCaptcha();
      setSubmitting(false);
      return;
    }

    try {
      const otpRes = await api.sendOtp(values.email);
      setFormData(values);
      if (otpRes.demoOtp) {
        setDemoOtpNotice(otpRes.demoOtp);
      }
      setStep("otp");
    } catch (err) {
      setApiError(err.message || "Failed to send OTP code");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Submit OTP & Complete Registration
  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!otpCode || otpCode.trim().length !== 6) {
      setApiError("Please enter the 6-digit OTP code");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      // Verify OTP via API
      await api.verifyOtp(formData.email, otpCode.trim());

      // Perform actual Registration
      await register(formData.username, formData.email, formData.password);
      navigate("/");
    } catch (err) {
      setApiError(err.message || "OTP verification failed");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center py-5">
      <Card
        style={{ maxWidth: "440px", width: "100%", borderRadius: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
        className="border-0 p-4 bg-white"
      >
        <div className="text-center mb-4">
          <div className="fs-1 mb-2">⭕</div>
          <h3 className="fw-bold">Create an Account</h3>
          <p className="text-muted small">
            {step === "credentials"
              ? "Join OpenCircle with Captcha & Email OTP Verification"
              : `Enter the 6-digit OTP sent to ${formData?.email}`}
          </p>
        </div>

        {apiError && <Alert variant="danger" className="py-2 small">{apiError}</Alert>}

        {step === "credentials" ? (
          <Formik
            initialValues={{ username: "", email: "", password: "", captchaInput: "" }}
            validationSchema={registerSchema}
            onSubmit={handleCredentialSubmit}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Username</label>
                  <Field type="text" name="username" className="form-control rounded-3" placeholder="u/username" />
                  <ErrorMessage name="username" component="div" className="text-danger small mt-1" />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email Address</label>
                  <Field type="email" name="email" className="form-control rounded-3" placeholder="user@example.com" />
                  <ErrorMessage name="email" component="div" className="text-danger small mt-1" />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <Field type="password" name="password" className="form-control rounded-3" placeholder="••••••••" />
                  <ErrorMessage name="password" component="div" className="text-danger small mt-1" />
                </div>

                {/* Security Captcha Challenge */}
                <div className="mb-3 p-3 bg-light rounded-3 border">
                  <label className="form-label small fw-semibold d-flex justify-content-between align-items-center">
                    <span>Security Captcha</span>
                    <Button variant="link" size="sm" className="p-0 text-decoration-none text-muted" onClick={generateCaptcha}>
                      <FiRefreshCw className="me-1" /> Refresh
                    </Button>
                  </label>

                  <div className="d-flex align-items-center gap-3 mb-2">
                    <div
                      className="px-3 py-2 fw-bold text-center border rounded-3 bg-white text-dark tracking-widest fs-5 select-none"
                      style={{
                        letterSpacing: "5px",
                        fontFamily: "monospace",
                        background: "linear-gradient(45deg, #f3f3f3, #e0e0e0)",
                        userSelect: "none",
                      }}
                    >
                      {captchaCode}
                    </div>

                    <Field
                      type="text"
                      name="captchaInput"
                      className="form-control rounded-3 text-uppercase fw-bold"
                      placeholder="Enter Code"
                      maxLength={5}
                    />
                  </div>
                  {captchaError && <div className="text-danger small mt-1">{captchaError}</div>}
                  <ErrorMessage name="captchaInput" component="div" className="text-danger small mt-1" />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-100 fw-bold text-white py-2 rounded-3 border-0 mt-2"
                  style={{ backgroundColor: "#ff4500" }}
                >
                  {isSubmitting ? "Sending OTP..." : "Continue to OTP Verification"}
                </Button>
              </Form>
            )}
          </Formik>
        ) : (
          /* Step 2: OTP Verification Form */
          <form onSubmit={handleOtpVerify}>
            {demoOtpNotice && (
              <Alert variant="warning" className="py-2 small text-center">
                <FiLock className="me-1" /> Demo OTP Code: <strong>{demoOtpNotice}</strong>
              </Alert>
            )}

            <div className="mb-4 text-center">
              <label className="form-label small fw-semibold mb-2">Enter 6-Digit Email OTP</label>
              <input
                type="text"
                className="form-control rounded-3 text-center fs-3 fw-bold tracking-wider py-2"
                style={{ letterSpacing: "8px" }}
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="123456"
                autoFocus
              />
              <span className="text-muted small mt-2 d-block">
                Check server console or top banner for code
              </span>
            </div>

            <Button
              type="submit"
              disabled={isVerifyingOtp}
              className="w-100 fw-bold text-white py-2 rounded-3 border-0"
              style={{ backgroundColor: "#ff4500" }}
            >
              {isVerifyingOtp ? "Verifying OTP..." : "Verify & Complete Registration"}
            </Button>

            <Button
              variant="link"
              className="w-100 text-muted small mt-2 text-decoration-none"
              onClick={() => setStep("credentials")}
            >
              ← Back to Registration Details
            </Button>
          </form>
        )}

        <div className="text-center mt-4 small">
          Already have an account?{" "}
          <Link to="/login" className="fw-bold text-decoration-none" style={{ color: "#ff4500" }}>
            Log In
          </Link>
        </div>
      </Card>
    </Container>
  );
}
