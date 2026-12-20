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

const SUPPORT_EMAIL = "trello_clone_support@gmail.com";
// Opens a ready-to-send Gmail compose window (To and Subject already filled)
const SUPPORT_LINK = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${encodeURIComponent("Trello Clone Support")}`;

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

function Navbar({ onBoardCreated }) {
  const { user, logout } = useAuth();
  // null | "create-menu" | "create-board" | "support" | "account"
  const [activePopup, setActivePopup] = useState(null);
  const createRef = useRef(null);
  const supportRef = useRef(null);
  const accountRef = useRef(null);
  const name = user.fullName;

  const closePopup = useCallback(() => setActivePopup(null), []);
  const isCreateOpen = activePopup === "create-menu" || activePopup === "create-board";

  useClickOutside(createRef, closePopup, isCreateOpen);
  useClickOutside(supportRef, closePopup, activePopup === "support");
  useClickOutside(accountRef, closePopup, activePopup === "account");

  function handleCreateClick() {
    setActivePopup(isCreateOpen ? null : "create-menu");
  }

  function handleSupportClick() {
    setActivePopup(activePopup === "support" ? null : "support");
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
        <div className="navbar-support" ref={supportRef}>
          <button
            type="button"
            className="navbar-icon"
            aria-label="Contact support"
            aria-haspopup="menu"
            aria-expanded={activePopup === "support"}
            onClick={handleSupportClick}
          >
            <FiVolume2 />
          </button>

          {activePopup === "support" && (
            <div className="navbar-menu navbar-menu-support">
              <strong>Contact support</strong>
              <span>Having a problem? Send us an email.</span>
              <a
                href={SUPPORT_LINK}
                target="_blank"
                rel="noreferrer"
                onClick={closePopup}
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          )}
        </div>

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