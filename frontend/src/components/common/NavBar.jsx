import { useCallback, useRef, useState } from "react";
import { Link } from "react-router";
import { FiBell, FiPlus, FiSearch, FiVolume2 } from "react-icons/fi";
import { TbGridDots } from "react-icons/tb";
import { SiTrello } from "react-icons/si";
import { useAuth } from "../../context/useAuth";
import useClickOutside from "../../hooks/useClickOutside";
import CreateMenu from "../board/CreateMenu";
import CreateBoardForm from "../board/CreateBoardForm";
import "./NavBar.css";

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

function Navbar({ onBoardCreated }) {
  const { user, logout } = useAuth();
  // null | "create-menu" | "create-board" | "account"
  const [activePopup, setActivePopup] = useState(null);
  const createRef = useRef(null);
  const accountRef = useRef(null);
  const name = user.fullName;

  const closePopup = useCallback(() => setActivePopup(null), []);
  const isCreateOpen = activePopup === "create-menu" || activePopup === "create-board";

  useClickOutside(createRef, closePopup, isCreateOpen);
  useClickOutside(accountRef, closePopup, activePopup === "account");

  function handleCreateClick() {
    setActivePopup(isCreateOpen ? null : "create-menu");
  }

  function handleAccountClick() {
    setActivePopup(activePopup === "account" ? null : "account");
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button type="button" className="navbar-icon" aria-label="Apps">
          <TbGridDots />
        </button>
        <Link to="/boards" className="navbar-brand">
          <SiTrello className="navbar-logo" aria-hidden="true" />
          <span>Trello</span>
        </Link>
        <Link to="/boards" className="navbar-link">
          Boards
        </Link>
      </div>

      <div className="navbar-center">
        <label className="navbar-search">
          <FiSearch aria-hidden="true" />
          <input type="search" placeholder="Search" aria-label="Search" />
        </label>

        <div className="navbar-create-wrapper" ref={createRef}>
          <button
            type="button"
            className="navbar-create"
            aria-haspopup="menu"
            aria-expanded={isCreateOpen}
            onClick={handleCreateClick}
          >
            <FiPlus aria-hidden="true" />
            Create
          </button>

          {activePopup === "create-menu" && (
            <CreateMenu onSelectCreateBoard={() => setActivePopup("create-board")} />
          )}

          {activePopup === "create-board" && (
            <CreateBoardForm
              onBack={() => setActivePopup("create-menu")}
              onClose={closePopup}
              onCreated={onBoardCreated}
            />
          )}
        </div>
      </div>

      <div className="navbar-right">
        <button type="button" className="navbar-icon" aria-label="Feedback">
          <FiVolume2 />
        </button>
        <button type="button" className="navbar-icon" aria-label="Notifications">
          <FiBell />
        </button>

        <div className="navbar-account" ref={accountRef}>
          <button
            type="button"
            className="navbar-avatar"
            aria-label="Account menu"
            aria-expanded={activePopup === "account"}
            onClick={handleAccountClick}
          >
            {getInitials(name)}
          </button>

          {activePopup === "account" && (
            <div className="navbar-menu">
              <strong>{name}</strong>
              <span>{user.email}</span>
              <Link to="/profile" onClick={closePopup}>
                Profile
              </Link>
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