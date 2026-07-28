import React, { forwardRef } from "react";
import {
  Navbar as BsNavbar,
  Container,
  Form,
  Button,
  Dropdown,
} from "react-bootstrap";
import {
  FiSearch,
  FiPlus,
  FiBell,
  FiUser,
  FiFileText,
  FiMessageSquare,
  FiUsers,
  FiBookmark,
  FiSettings,
  FiLogOut,
  FiLogIn,
  FiUserPlus
} from "react-icons/fi";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

const CustomToggle = forwardRef(({ onClick, user }, ref) => (
  <button
    ref={ref}
    className="circle-btn d-flex align-items-center justify-content-center p-1"
    onClick={(e) => {
      e.preventDefault();
      onClick(e);
    }}
  >
    {user && user.avatar ? (
      <img src={user.avatar} alt="avatar" style={{ width: "24px", height: "24px", borderRadius: "50%" }} />
    ) : (
      <FiUser size={20} />
    )}
  </button>
));

const Navbar = ({ openCreateModal }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <BsNavbar sticky="top" className="top-navbar">
      <Container fluid>
        {/* Logo */}
        <BsNavbar.Brand
          className="brand d-flex align-items-center gap-2 cursor-pointer"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          <HiOutlineChatBubbleLeftRight size={26} color="#ff4500" />
          <span className="fw-bold">OpenCircle</span>
        </BsNavbar.Brand>

        {/* Search */}
        <Form className="search-bar mx-4 flex-grow-1" onSubmit={(e) => e.preventDefault()}>
          <FiSearch />
          <input
            type="text"
            placeholder="Search communities and posts..."
          />
        </Form>

        {/* Right Side Actions */}
        <div className="actions d-flex align-items-center gap-2">

          {/* Create Button */}
          <Button
            className="create-btn d-flex align-items-center gap-1"
            onClick={() => {
              if (!user) {
                navigate("/login");
              } else {
                openCreateModal();
              }
            }}
          >
            <FiPlus />
            <span>Create</span>
          </Button>

          {user ? (
            <>
              {/* Notifications */}
              <Button variant="light" className="circle-btn">
                <FiBell />
              </Button>

              {/* User Karma Info Badge */}
              <div className="d-none d-md-flex flex-column text-end small me-1">
                <span className="fw-bold lh-1">{user.username}</span>
                <span className="text-muted small fs-7">{user.karma || 1} Karma</span>
              </div>

              {/* User Dropdown */}
              <Dropdown align="end">
                <Dropdown.Toggle as={CustomToggle} user={user} />

                <Dropdown.Menu className="profile-dropdown shadow border-0 mt-2">
                  <Dropdown.Header className="fw-bold text-dark">
                    u/{user.username}
                  </Dropdown.Header>
                  <Dropdown.Item onClick={() => navigate("/profile")}>
                    <FiUser className="me-2" />
                    Profile
                  </Dropdown.Item>

                  <Dropdown.Item onClick={() => navigate("/saved")}>
                    <FiBookmark className="me-2" />
                    Saved Posts
                  </Dropdown.Item>

                  <Dropdown.Item onClick={() => navigate("/communities")}>
                    <FiUsers className="me-2" />
                    Communities
                  </Dropdown.Item>

                  <Dropdown.Divider />

                  <Dropdown.Item
                    className="text-danger fw-semibold"
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    <FiLogOut className="me-2" />
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </>
          ) : (
            <div className="d-flex gap-2">
              <Button
                variant="outline-secondary"
                size="sm"
                className="rounded-pill px-3 fw-bold"
                onClick={() => navigate("/login")}
              >
                <FiLogIn className="me-1" /> Log In
              </Button>
              <Button
                variant="warning"
                size="sm"
                className="rounded-pill px-3 fw-bold text-white"
                style={{ backgroundColor: "#ff4500", borderColor: "#ff4500" }}
                onClick={() => navigate("/register")}
              >
                <FiUserPlus className="me-1" /> Sign Up
              </Button>
            </div>
          )}

        </div>
      </Container>
    </BsNavbar>
  );
};

export default Navbar;