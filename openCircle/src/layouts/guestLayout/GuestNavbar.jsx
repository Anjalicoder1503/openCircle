import { Navbar as BsNavbar, Container, Button } from "react-bootstrap";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { FiLogIn, FiUserPlus } from "react-icons/fi";
import { useNavigate, Link } from "react-router-dom";

export default function GuestNavbar() {
  const navigate = useNavigate();

  return (
    <BsNavbar bg="white" expand="lg" className="py-3 shadow-sm sticky-top border-bottom">
      <Container>
        {/* Brand Logo */}
        <BsNavbar.Brand
          as={Link}
          to="/"
          className="fw-bold d-flex align-items-center gap-2 text-decoration-none"
          style={{ fontSize: "1.4rem", color: "#111827" }}
        >
          <HiOutlineChatBubbleLeftRight size={30} color="#5b5fee" />
          <span>OpenCircle</span>
        </BsNavbar.Brand>

        {/* Right Action Buttons */}
        <div className="d-flex align-items-center gap-3 ms-auto">
          <Button
            variant="outline-secondary"
            className="rounded-pill px-4 fw-bold border-2"
            onClick={() => navigate("/login")}
          >
            <FiLogIn className="me-1" /> Log In
          </Button>

          <Button
            className="btn-brand-primary rounded-pill px-4 fw-bold shadow-sm"
            onClick={() => navigate("/register")}
          >
            <FiUserPlus className="me-1" /> Sign Up
          </Button>
        </div>
      </Container>
    </BsNavbar>
  );
}
