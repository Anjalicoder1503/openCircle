import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  FiHome,
  FiTrendingUp,
  FiUsers,
  FiBookmark,
  FiMessageSquare,
} from "react-icons/fi";
import "./sidebar.css";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `side-item ${isActive ? "active" : ""}`
        }
      >
        <FiHome />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/communities"
        className={() =>
          `side-item ${
            location.pathname === "/communities" ||
            location.pathname.startsWith("/community/")
              ? "active"
              : ""
          }`
        }
      >
        <FiUsers />
        <span>Communities</span>
      </NavLink>

      <NavLink
        to="/saved"
        className={({ isActive }) =>
          `side-item ${isActive ? "active" : ""}`
        }
      >
        <FiBookmark />
        <span>Saved</span>
      </NavLink>

      <NavLink
        to="/chat"
        className={({ isActive }) =>
          `side-item ${isActive ? "active" : ""}`
        }
      >
        <FiMessageSquare />
        <span>Chat Room</span>
      </NavLink>

      <div className="community-box mt-3 p-3 bg-light rounded-3">
        <h6 className="fw-bold mb-2">Popular Communities</h6>
        <div className="d-flex flex-column gap-1 small">
          <span
            className="text-primary cursor-pointer text-decoration-hover"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/community/programming")}
          >
            r/programming
          </span>
          <span
            className="text-primary cursor-pointer text-decoration-hover"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/community/gaming")}
          >
            r/gaming
          </span>
          <span
            className="text-primary cursor-pointer text-decoration-hover"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/community/reactjs")}
          >
            r/reactjs
          </span>
          <span
            className="text-primary cursor-pointer text-decoration-hover"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/community/webdev")}
          >
            r/webdev
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;