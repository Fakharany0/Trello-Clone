import { useRef, useState } from "react";
import useClickOutside from "../../hooks/useClickOutside";
import getInitials from "../../utils/getInitials";

export default function AssigneePicker({
  members = [],
  assignedIds = [],
  onToggle,
  disabled,
  error,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const root = useRef(null);

  function close() {
    setOpen(false);
    setSearch("");
  }

  useClickOutside(root, close, open);

  // Search by name, username or email
  const query = search.trim().toLowerCase();

  const visible = members.filter((member) =>
    [member.fullName, member.username, member.email].some((value) =>
      value?.toLowerCase().includes(query)
    )
  );

  return (
    <div className="member-picker" ref={root}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => open ? close() : setOpen(true)}
      >
        Members ({assignedIds.length})
      </button>

      {open && (
        <div className="member-popup">
          <header>
            <strong>Members</strong>

            <button
              type="button"
              aria-label="Close members"
              onClick={close}
            >
              ×
            </button>
          </header>

          <input
            autoFocus
            type="search"
            aria-label="Search members"
            placeholder="Search members..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <strong>Board members</strong>

          {error && <p role="alert">{error}</p>}

          {visible.length === 0 && (
            <p>No members found.</p>
          )}

          {visible.map((member) => {
            const name =
              member.fullName || member.username || member.email;

            // Check if this member is assigned to the card
            const assigned = assignedIds.includes(member._id);

            return (
              <button
                key={member._id}
                type="button"
                className="member-row"
                aria-pressed={assigned}
                disabled={disabled}
                onClick={() => onToggle(member._id, !assigned)}
              >
                <span
                  className="card-assignee-avatar"
                  aria-hidden="true"
                >
                  {getInitials(name)}
                </span>

                <span>
                  {name}
                  {member.username && ` (@${member.username})`}
                </span>

                {assigned && (
                  <b aria-hidden="true">✓</b>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}