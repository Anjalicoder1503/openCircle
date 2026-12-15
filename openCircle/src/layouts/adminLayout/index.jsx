import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Container, Button, Badge } from "react-bootstrap";
import { FiShield, FiArrowLeft, FiLogOut } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "./AdminLayout.css";

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="admin-layout-wrapper">
      {/* Dedicated Admin Header */}
      <header className="admin-header">
        <div className="admin-brand">
          <div>
            <h4 className="mb-0">OpenCircle Admin Portal</h4>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          <span className="text-light small d-none d-md-inline">
            Logged in as <strong>u/{user?.username}</strong>
          </span>

          <Button
            variant="outline-light"
            size="sm"
            className="d-flex align-items-center gap-1 fw-semibold"
            onClick={() => navigate("/")}
          >
            <FiArrowLeft /> Back to Main Site
          </Button>

          <Button
            variant="outline-danger"
            size="sm"
            className="d-flex align-items-center gap-1 fw-semibold"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <FiLogOut /> Logout
          </Button>
        </div>
      </header>

      {/* Main Admin Content Container */}
      <main className="admin-body">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
