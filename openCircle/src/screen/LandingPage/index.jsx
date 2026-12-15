import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import {
  FiUsers,
  FiMessageSquare,
  FiTrendingUp,
  FiShield,
  FiArrowRight,
  FiGlobe,
  FiZap,
} from "react-icons/fi";

import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FiUsers />,
      title: "Join Communities",
      text: "Create and join circles around technology, gaming, programming, news and everything you love.",
    },

    {
      icon: <FiMessageSquare />,
      title: "Start Discussions",
      text: "Share your thoughts, ask questions and connect with people who share your interests.",
    },

    {
      icon: <FiTrendingUp />,
      title: "Vote & Discover",
      text: "Upvote quality content and help the best discussions reach more people.",
    },

    {
      icon: <FiShield />,
      title: "Build Reputation",
      text: "Earn karma, build your profile and become a trusted member.",
    },
  ];

  return (
    <div>
      {/* HERO */}

      <section
        style={{
          background: "linear-gradient(135deg,#0b0f19,#151b2b)",

          color: "white",

          padding: "90px 0",

          borderBottom: "4px solid #5b5fee",
        }}
      >
        <Container>
          <Row className="align-items-center">
            <Col lg={7}>
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  style={{
                    width: "65px",

                    height: "65px",

                    borderRadius: "20px",

                    background: "#5b5fee",

                    display: "flex",

                    alignItems: "center",

                    justifyContent: "center",
                  }}
                >
                  <HiOutlineChatBubbleLeftRight size={38} />
                </div>

                <h1 className="fw-bold mb-0">OpenCircle</h1>
              </div>

              <h1 className="display-4 fw-bold">
                Your place to
                <span style={{ color: "#5b5fee" }}>
                  &nbsp;connect, share & grow
                </span>
              </h1>

              <p
                className="lead mt-4 text-light opacity-75"
                style={{
                  maxWidth: "600px",
                }}
              >
                A community-driven platform where people create circles, share
                ideas, discuss topics and discover amazing content.
              </p>

              <div className="d-flex gap-3 mt-4">
                <Button
                  size="lg"
                  className="rounded-pill px-4 fw-bold border-0"
                  style={{
                    background: "#5b5fee",
                  }}
                  onClick={() => navigate("/register")}
                >
                  Join OpenCircle
                  <FiArrowRight className="ms-2" />
                </Button>

                <Button
                  size="lg"
                  variant="outline-light"
                  className="rounded-pill px-4 fw-bold"
                  onClick={() => navigate("/communities")}
                >
                  Explore Communities
                </Button>
              </div>
            </Col>

            <Col lg={5} className="mt-5 mt-lg-0">
              <Card
                className="border-0 shadow-lg"
                style={{
                  borderRadius: "25px",

                  background: "#ffffff10",

                  color: "white",

                  backdropFilter: "blur(10px)",
                }}
              >
                <Card.Body className="p-5 text-center">
                  <h2 className="fw-bold">10K+</h2>

                  <p className="opacity-75">Active Community Members</p>

                  <hr />

                  <h2 className="fw-bold">500+</h2>

                  <p className="opacity-75">Growing Communities</p>

                  <hr />

                  <h2 className="fw-bold">24/7</h2>

                  <p className="opacity-75">Discussions & Ideas</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* FEATURES */}

      <section className="py-5 bg-light">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold">Everything you need in a community</h2>

            <p className="text-muted">Discover conversations that matter.</p>
          </div>

          <Row className="g-4">
            {features.map((item, index) => (
              <Col md={6} lg={3} key={index}>
                <Card
                  className="h-100 border-0 shadow-sm"
                  style={{
                    borderRadius: "20px",
                  }}
                >
                  <Card.Body className="text-center p-4">
                    <div
                      style={{
                        fontSize: "40px",

                        color: "#5b5fee",
                      }}
                    >
                      {item.icon}
                    </div>

                    <h5 className="fw-bold mt-3">{item.title}</h5>

                    <p className="text-muted small">{item.text}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* COMMUNITY SECTION */}

      <section className="py-5">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <h2 className="fw-bold">Built for every interest</h2>

              <p className="text-muted">
                Whether you love coding, gaming, technology, movies or world
                news, there is a community waiting for you.
              </p>

              <div className="d-flex gap-3 flex-wrap">
                <span className="badge bg-primary p-3">Programming</span>

                <span className="badge bg-dark p-3">Gaming</span>

                <span className="badge bg-success p-3">Technology</span>

                <span className="badge bg-danger p-3">News</span>
              </div>
            </Col>

            <Col md={6} className="mt-4 mt-md-0">
              <Card
                className="border-0 shadow-sm"
                style={{
                  borderRadius: "25px",
                }}
              >
                <Card.Body className="p-5 text-center">
                  <FiGlobe size={60} color="#5b5fee" />

                  <h4 className="fw-bold mt-3">Explore New Circles</h4>

                  <p className="text-muted">
                    Find people, ideas and discussions from around the world.
                  </p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA */}

      <section
        className="py-5"
        style={{
          background: "#5b5fee",

          color: "white",
        }}
      >
        <Container className="text-center">
          <FiZap size={40} />

          <h2 className="fw-bold mt-3">Ready to join the conversation?</h2>

          <p>Create your account and start exploring communities today.</p>

          <Button
            size="lg"
            variant="light"
            className="rounded-pill px-5 fw-bold"
            onClick={() => navigate("/register")}
          >
            Create Account
          </Button>
        </Container>
      </section>
    </div>
  );
}
