import { Navbar, Container, Button } from "react-bootstrap";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { FiLogIn, FiUserPlus, FiCompass } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

export default function GuestNavbar() {
  const navigate = useNavigate();

  return (
    <Navbar bg="white" sticky="top" className="shadow-sm py-2">
      <Container>
        {/* Logo */}

        <Navbar.Brand
          className="d-flex align-items-center gap-2 fw-bold"
          style={{
            cursor: "pointer",
          }}
          onClick={() => navigate("/")}
        >
          <HiOutlineChatBubbleLeftRight size={30} color="#5b5fee" />

          <span>OpenCircle</span>
        </Navbar.Brand>

        {/* Right Side */}

        <div className="d-flex align-items-center gap-5">
          {/* Explore */}

          <Button
            variant="light"
            className="rounded-pill px-3 fw-semibold"
            onClick={() => navigate("/communities")}
          >
            <FiCompass className="me-1" />
            Explore
          </Button>

          {/* Login */}

          <Button
            variant="outline-primary"
            className="rounded-pill px-3 fw-semibold"
            onClick={() => navigate("/login")}
          >
            <FiLogIn className="me-1" />
            Login
          </Button>

          {/* Register */}

          <Button
            className="rounded-pill px-3 fw-semibold text-white"
            style={{
              background: "#5b5fee",
              border: "none",
            }}
            onClick={() => navigate("/register")}
          >
            <FiUserPlus className="me-1" />
            Sign Up
          </Button>
        </div>
      </Container>
    </Navbar>
  );
}
