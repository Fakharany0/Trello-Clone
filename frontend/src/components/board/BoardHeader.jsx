import { useState } from "react";
import { FiShare2, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../../context/useAuth";
import getInitials from "../../utils/getInitials";
import BoardFilterMenu from "./BoardFilterMenu";
import { EMPTY_FILTERS } from "./boardFilterUtils";
import "./BoardHeader.css";

function BoardHeader({
  board,
  onRename,
  onDelete,
  onShare,
  filters = EMPTY_FILTERS,
  matchCount,
  onFiltersChange,
  onClearFilters,
}) {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(board.title);

  const isOwner = String(board.ownerId) === String(user.id);

  function startEditing() {
    setDraft(board.title);
    setIsEditing(true);
  }

  function save() {
    const title = draft.trim();
    setIsEditing(false);
    if (title && title !== board.title) onRename?.(title);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") save();
    if (event.key === "Escape") setIsEditing(false);
  }

  return (
    <header className="board-header">
      {isEditing ? (
        <input
          className="board-title-input"
          value={draft}
          maxLength={100}
          autoFocus
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
          aria-label="Board title"
        />
      ) : (
        <h1 className="board-title" onClick={startEditing}>
          {board.title}
        </h1>
      )}

      <div className="board-header-actions">
        <ul className="board-members">
          {board.memberIds.map((member) => {
            const name = member.fullName || member.username || member.email;
            return (
              <li key={member._id} className="board-member-avatar" title={name}>
                {getInitials(name)}
              </li>
            );
          })}
        </ul>

        <BoardFilterMenu
          filters={filters}
          members={board.memberIds}
          matchCount={matchCount}
          onChange={onFiltersChange}
          onClear={onClearFilters}
        />

        {isOwner && (
          <>
            <button type="button" className="board-header-button" onClick={onShare}>
              <FiShare2 aria-hidden="true" /> Share
            </button>
            <button
              type="button"
              className="board-header-button board-header-danger"
              onClick={onDelete}
            >
              <FiTrash2 aria-hidden="true" /> Delete
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default BoardHeader;