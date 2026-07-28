import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiMessageSquare, FiTrendingUp, FiShield, FiArrowRight } from "react-icons/fi";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <div
        className="py-5 text-center text-white"
        style={{
          background: "linear-gradient(135deg, #0e1113 0%, #1a1e23 100%)",
          borderBottom: "4px solid #5b5fee",
        }}
      >
        <Container className="py-5">
          <div className="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 mb-4">
            <HiOutlineChatBubbleLeftRight size={54} color="#5b5fee" />
          </div>
          <h1 className="display-4 fw-extrabold mb-3">
            Dive into Anything on <span style={{ color: "#5b5fee" }}>OpenCircle</span>
          </h1>
          <p className="lead text-light opacity-75 max-w-2xl mx-auto mb-4" style={{ maxWidth: "650px" }}>
            The community-driven platform where passionate people join sub-circles, discuss trending topics, share ideas, and vote on great content.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Button
              size="lg"
              className="btn-brand-primary fw-bold px-5 py-3 rounded-pill shadow"
              onClick={() => navigate("/register")}
            >
              Get Started Free <FiArrowRight className="ms-2" />
            </Button>

            <Button
              size="lg"
              variant="outline-light"
              className="fw-bold px-4 py-3 rounded-pill"
              onClick={() => navigate("/login")}
            >
              Log In to Account
            </Button>
          </div>
        </Container>
      </div>

      {/* Feature Cards */}
      <Container className="py-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold" style={{ color: "#111827" }}>Explore OpenCircle Communities</h2>
          <p className="text-muted">Discover thousands of circles tailored to your interests</p>
        </div>

        <Row className="g-4">
          <Col md={3}>
            <Card className="h-100 border-0 shadow-sm rounded-4 text-center p-3">
              <Card.Body>
                <div className="fs-1 mb-3" style={{ color: "#5b5fee" }}>
                  <FiUsers />
                </div>
                <h5 className="fw-bold" style={{ color: "#111827" }}>Sub-Communities</h5>
                <p className="text-muted small">
                  Join programming, gaming, tech, or world news circles to stay updated.
                </p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="h-100 border-0 shadow-sm rounded-4 text-center p-3">
              <Card.Body>
                <div className="fs-1 mb-3" style={{ color: "#5b5fee" }}>
                  <FiTrendingUp />
                </div>
                <h5 className="fw-bold" style={{ color: "#111827" }}>Vote & Rank</h5>
                <p className="text-muted small">
                  Upvote quality content and downvote spam to surface top posts to the main feed.
                </p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="h-100 border-0 shadow-sm rounded-4 text-center p-3">
              <Card.Body>
                <div className="fs-1 mb-3" style={{ color: "#5b5fee" }}>
                  <FiMessageSquare />
                </div>
                <h5 className="fw-bold" style={{ color: "#111827" }}>Discussions</h5>
                <p className="text-muted small">
                  Engage in deep, nested conversations and share knowledge with fellow members.
                </p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3}>
            <Card className="h-100 border-0 shadow-sm rounded-4 text-center p-3">
              <Card.Body>
                <div className="fs-1 mb-3" style={{ color: "#5b5fee" }}>
                  <FiShield />
                </div>
                <h5 className="fw-bold" style={{ color: "#111827" }}>User Karma</h5>
                <p className="text-muted small">
                  Build reputation, earn karma points, and customize your user profile.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Call-to-action Banner */}
        <div className="mt-5 p-5 bg-white rounded-4 shadow-sm text-center border">
          <h3 className="fw-bold mb-2" style={{ color: "#111827" }}>Ready to join your first circle?</h3>
          <p className="text-muted mb-4">Sign up in seconds with email OTP verification & captcha protection.</p>
          <Button
            size="lg"
            className="btn-brand-primary fw-bold px-5 py-2 rounded-pill"
            onClick={() => navigate("/register")}
          >
            Create Your Account
          </Button>
        </div>
      </Container>
    </div>
  );
}
