import { useCallback, useEffect, useRef, useState } from "react";
import getInitials from "../../utils/getInitials";
import { Link , useNavigate, useSearchParams } from "react-router";
import { FiBell, FiPlus, FiSearch, FiVolume2 } from "react-icons/fi";
import { TbGridDots } from "react-icons/tb";
import { SiTrello } from "react-icons/si";
import { useAuth } from "../../context/useAuth";
import useClickOutside from "../../hooks/useClickOutside";
import {
  acceptInvitation,
  getMyInvitations,
  rejectInvitation,
} from "../../services/api";
import CreateMenu from "../board/CreateMenu";
import CreateBoardForm from "../board/CreateBoardForm";
import FormMessage from "../common/FormMessage";
import "./NavBar.css";

const SUPPORT_EMAIL = "trello_clone_support@gmail.com";
// Opens a ready-to-send Gmail compose window (To and Subject already filled)
const SUPPORT_LINK = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${encodeURIComponent("Trello Clone Support")}`;

function Navbar({ onBoardCreated, onInvitationAccepted }) {
  const { user, logout } = useAuth();
  // null | "create-menu" | "create-board" | "invitations" | "support" | "account"
  const [activePopup, setActivePopup] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [invitationsError, setInvitationsError] = useState("");
  const [isInvitationsLoading, setIsInvitationsLoading] = useState(false);
  const [busyInvitationId, setBusyInvitationId] = useState("");
  const createRef = useRef(null);
  const invitationsRef = useRef(null);
  const supportRef = useRef(null);
  const accountRef = useRef(null);
  const name = user.fullName;


  // Navigation and search
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  function handleSearch(e) {
    const value = e.target.value;
    navigate(value.trim() ? `/boards?search=${encodeURIComponent(value)}` : "/boards", {
      replace: true,
    });
  }




  const closePopup = useCallback(() => setActivePopup(null), []);
  const isCreateOpen = activePopup === "create-menu" || activePopup === "create-board";

  useClickOutside(createRef, closePopup, isCreateOpen);
  useClickOutside(
    invitationsRef,
    closePopup,
    activePopup === "invitations",
  );
  useClickOutside(supportRef, closePopup, activePopup === "support");
  useClickOutside(accountRef, closePopup, activePopup === "account");

  useEffect(() => {
    if (activePopup !== "invitations") return;

    let ignore = false;

    async function loadInvitations() {
      setIsInvitationsLoading(true);
      setInvitationsError("");

      try {
        const data = await getMyInvitations({ limit: 100 });
        if (!ignore) setInvitations(data.invitations);
      } catch (err) {
        if (!ignore) setInvitationsError(err.message);
      } finally {
        if (!ignore) setIsInvitationsLoading(false);
      }
    }

    loadInvitations();

    return () => {
      ignore = true;
    };
  }, [activePopup]);

  function handleCreateClick() {
    setActivePopup(isCreateOpen ? null : "create-menu");
  }

  function handleSupportClick() {
    setActivePopup(activePopup === "support" ? null : "support");
  }

  function handleAccountClick() {
    setActivePopup(activePopup === "account" ? null : "account");
  }

  async function handleInvitationResponse(invitationId, action) {
    setBusyInvitationId(invitationId);
    setInvitationsError("");

    try {
      if (action === "accept") {
        await acceptInvitation(invitationId);
        onInvitationAccepted?.();
      } else {
        await rejectInvitation(invitationId);
      }

      setInvitations((current) =>
        current.filter((invitation) => invitation._id !== invitationId),
      );
    } catch (err) {
      setInvitationsError(err.message);
    } finally {
      setBusyInvitationId("");
    }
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
          <input type="search" placeholder="Search" aria-label="Search" value={search} onChange={handleSearch} />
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

        <div className="navbar-invitations" ref={invitationsRef}>
          <button
            type="button"
            className="navbar-icon"
            aria-label="Invitations"
            aria-haspopup="menu"
            aria-expanded={activePopup === "invitations"}
            onClick={() =>
              setActivePopup(
                activePopup === "invitations" ? null : "invitations",
              )
            }
          >
            <FiBell />
          </button>

          {activePopup === "invitations" && (
            <div className="navbar-menu navbar-invitations-menu">
              <strong>Board invitations</strong>
              {isInvitationsLoading ? (
                <span className="navbar-invitations-empty">
                  Loading invitations...
                </span>
              ) : invitations.length === 0 ? (
                <span className="navbar-invitations-empty">
                  No pending invitations
                </span>
              ) : (
                <ul className="navbar-invitations-list">
                  {invitations.map((invitation) => (
                    <li key={invitation._id}>
                      <span>
                        <strong>{invitation.boardId?.title || "Board"}</strong>
                        <small>
                          Invited by{" "}
                          {invitation.invitedBy?.fullName ||
                            invitation.invitedBy?.username ||
                            invitation.invitedBy?.email ||
                            "a board owner"}
                        </small>
                      </span>
                      <span className="navbar-invitations-actions">
                        <button
                          type="button"
                          disabled={busyInvitationId === invitation._id}
                          onClick={() =>
                            handleInvitationResponse(invitation._id, "accept")
                          }
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyInvitationId === invitation._id}
                          onClick={() =>
                            handleInvitationResponse(invitation._id, "reject")
                          }
                        >
                          Reject
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <FormMessage>{invitationsError}</FormMessage>
            </div>
          )}
        </div>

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