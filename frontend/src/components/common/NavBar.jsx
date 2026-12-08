import { useState } from "react";
import { Link } from "react-router";
import { FiBell, FiPlus, FiSearch, FiVolume2 } from "react-icons/fi";
import { TbGridDots } from "react-icons/tb";
import { SiTrello } from "react-icons/si";
import { useAuth } from "../../context/useAuth";
import "./Navbar.css";

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

function Navbar() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const name = user.fullName;

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button type="button" className="navbar-icon" aria-label="Apps">
          <TbGridDots />
        </button>
        <Link className="navbar-brand">
          <SiTrello className="navbar-logo" aria-hidden="true" />
          <span>Trello</span>
        </Link>
      </div>

      <div className="navbar-center">
        <label className="navbar-search">
          <FiSearch aria-hidden="true" />
          <input type="search" placeholder="Search" aria-label="Search" />
        </label>
        <button type="button" className="navbar-create">
          <FiPlus aria-hidden="true" />
          Create
        </button>
      </div>

      <div className="navbar-right">
        <button type="button" className="navbar-icon" aria-label="Feedback">
          <FiVolume2 />
        </button>
        <button type="button" className="navbar-icon" aria-label="Notifications">
          <FiBell />
        </button>


        <div className="navbar-account">
          <button
            type="button"
            className="navbar-avatar"
            aria-label="Account menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {getInitials(name)}
          </button>

          {isMenuOpen && (
            <div className="navbar-menu">
              <strong>{name}</strong>
              <span>{user.email}</span>
              <button type="button" onClick={logout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;