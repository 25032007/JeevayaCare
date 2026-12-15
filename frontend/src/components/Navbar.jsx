import { NavLink, useNavigate } from "react-router-dom";
import { request } from "../api";
import Icon from "./Icon";

function Navbar({ user }) {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await request("/api/auth/logout", { method: "POST" });
    } finally {
      navigate("/login");
    }
  }

  return (
    <header className="navbar">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="navbar-inner">
        <NavLink to="/dashboard" className="navbar-brand">
          <span className="brand-mark">
            <Icon name="heart" size={20} />
          </span>
          Healzy
        </NavLink>

        <nav className="navbar-links" aria-label="Main">
          <NavLink to="/dashboard" className="nav-link">
            <Icon name="dashboard" size={18} />
            <span>Dashboard</span>
          </NavLink>
        </nav>

        <div className="navbar-user">
          <span className="navbar-welcome">Welcome {user.fullName}</span>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={handleLogout}
          >
            <Icon name="logout" size={18} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
