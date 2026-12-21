import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import {
  cancelBoardInvitation,
  createBoardInvitation,
  getBoardInvitations,
  removeBoardMember,
} from "../../services/api";
import getInitials from "../../utils/getInitials";
import FormMessage from "../common/FormMessage";
import "./SharePopup.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function memberName(member) {
  return member.fullName || member.username || member.email;
}

function SharePopup({ board, isOwner, inviteVersion, onClose, onMembersChanged }) {
  const [email, setEmail] = useState("");
  const [invitations, setInvitations] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    let ignore = false;

    async function loadInvitations() {
      try {
        const data = await getBoardInvitations(board._id, { limit: 100 });
        if (!ignore) setInvitations(data.invitations);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadInvitations();

    return () => {
      ignore = true;
    };
  }, [board._id, inviteVersion]);

  useEffect(() => {
  inputRef.current?.focus();
}, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleInvite(event) {
    event.preventDefault();
    const normalizedEmail = email.trim();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError("Enter a valid email address");
      return;
    }

    setError("");
    setBusyId("invite");

    try {
      await createBoardInvitation(board._id, normalizedEmail);
      const data = await getBoardInvitations(board._id, { limit: 100 });
      setInvitations(data.invitations);
      setEmail("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function handleCancel(invitationId) {
    setError("");
    setBusyId(invitationId);

    try {
      await cancelBoardInvitation(board._id, invitationId);
      setInvitations((current) =>
        current.filter((invitation) => invitation._id !== invitationId),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function handleRemove(userId) {
    setError("");
    setBusyId(userId);

    try {
      await removeBoardMember(board._id, userId);
      onMembersChanged(userId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="share-popup-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="share-popup" role="dialog" aria-modal="true" aria-labelledby="share-popup-title">
        <header className="share-popup-header">
          <h2 id="share-popup-title">Share board</h2>
          <button type="button" className="share-popup-close" onClick={onClose} aria-label="Close share popup">
            <FiX aria-hidden="true" />
          </button>
        </header>

        <form className="share-popup-form" onSubmit={handleInvite} noValidate>
          <label htmlFor="share-email">Invite someone to this board</label>
          <div className="share-popup-email-row">
            <input
              ref={inputRef}
              id="share-email"
              type="email"
              value={email}
              placeholder="Email address"
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit" disabled={busyId === "invite"}>
              {busyId === "invite" ? "Sharing..." : "Share"}
            </button>
          </div>
        </form>

        <FormMessage>{error}</FormMessage>

        <div className="share-popup-section">
          <h3>Board members</h3>
          <ul>
            {board.memberIds.map((member) => (
              <li key={member._id}>
                <span className="share-popup-avatar">{getInitials(memberName(member))}</span>
                <span className="share-popup-person">
                  <strong>{memberName(member)}</strong>
                  <small>{member.email}</small>
                </span>
                {isOwner && String(member._id) !== String(board.ownerId) && (
                  <button
                    type="button"
                    disabled={busyId === member._id}
                    onClick={() => handleRemove(member._id)}
                  >
                    {busyId === member._id ? "Removing..." : "Remove"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="share-popup-section">
          <h3>Pending invitations</h3>
          {isLoading ? (
            <p className="share-popup-empty">Loading invitations...</p>
          ) : invitations.length === 0 ? (
            <p className="share-popup-empty">No pending invitations</p>
          ) : (
            <ul>
              {invitations.map((invitation) => {
                const invitedUser = invitation.invitedUserId;
                return (
                  <li key={invitation._id}>
                    <span className="share-popup-avatar">
                      {getInitials(memberName(invitedUser))}
                    </span>
                    <span className="share-popup-person">
                      <strong>{memberName(invitedUser)}</strong>
                      <small>{invitedUser.email}</small>
                    </span>
                    <button
                      type="button"
                      disabled={busyId === invitation._id}
                      onClick={() => handleCancel(invitation._id)}
                    >
                      {busyId === invitation._id ? "Cancelling..." : "Cancel"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default SharePopup;
