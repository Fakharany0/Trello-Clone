import { useState, useRef } from "react";
import { FiMoreHorizontal, FiEdit2, FiTrash2, FiX } from "react-icons/fi";

import useClickOutside from "../../hooks/useClickOutside";
import FormMessage from "../common/FormMessage";

import "./BoardList.css";

function BoardList({ list, onRename, onDelete }) {
  const [title, setTitle] = useState(list.title);
  const [isEditing, setIsEditing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const menuRef = useRef(null);

  useClickOutside(menuRef, () => setIsMenuOpen(false), isMenuOpen);

  function startRename() {
    setTitle(list.title);
    setIsEditing(true);
    setIsMenuOpen(false);
    setError("");
  }

  async function handleRename(event) {
    event.preventDefault();

    if (!title.trim() || isLoading) return;

    try {
      setIsLoading(true);
      setError("");

      await onRename(list._id, title.trim());
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    setIsMenuOpen(false);

    if (
      !window.confirm(`Delete "${list.title}" and all its cards and comments?`)
    )
      return;

    try {
      setIsLoading(true);
      setError("");

      await onDelete(list._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="board-list" data-color={list.position % 4}>
      <div className="list-header">
        {isEditing ? (
          <form className="rename-list-form" onSubmit={handleRename}>
            <input
              className="rename-list-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
              aria-label="List title"
              autoFocus
              required
            />

            <div className="rename-list-actions">
              <button
                type="submit"
                className="save-rename-button"
                disabled={!title.trim() || isLoading}
              >
                {isLoading ? "Saving..." : "Save"}
              </button>

              <button
                type="button"
                className="cancel-rename-button"
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
                aria-label="Cancel rename"
              >
                <FiX />
              </button>
            </div>
          </form>
        ) : (
          <>
            <button
              className="list-title"
              onClick={startRename}
              disabled={isLoading}
            >
              {list.title}
            </button>

            <div className="list-menu" ref={menuRef}>
              <button
                className="list-menu-button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                disabled={isLoading}
                aria-label="List actions"
                aria-expanded={isMenuOpen}
              >
                <FiMoreHorizontal />
              </button>

              {isMenuOpen && (
                <div className="list-dropdown">
                  <button className="list-menu-item" onClick={startRename}>
                    <FiEdit2 /> Rename list
                  </button>

                  <button
                    className="list-menu-item delete-list-button"
                    onClick={handleDelete}
                  >
                    <FiTrash2 /> Delete list
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <FormMessage>{error}</FormMessage>

      {isLoading && !isEditing && <p>Deleting...</p>}

      <div className="list-cards">{/* Cards will be displayed here */}</div>

      <button type="button" className="add-card-button" disabled>
        + Add a card
      </button>
    </section>
  );
}

export default BoardList;
