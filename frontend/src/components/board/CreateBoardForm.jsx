import { useState } from "react";
import { FiArrowLeft, FiX } from "react-icons/fi";
import Button from "../common/Button";
import FormField from "../common/FormField";
import FormMessage from "../common/FormMessage";
import { createBoard } from "../../services/api";
import "./CreateBoard.css";

function CreateBoardForm({ onBack, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const trimmedTitle = title.trim();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!trimmedTitle) return;

    setError("");
    setIsLoading(true);

    try {
      const data = await createBoard(trimmedTitle);
      onCreated?.(data.board);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="navbar-popup create-board" role="dialog" aria-label="Create board">
      <header className="create-board-header">
        {onBack && (
          <button
            type="button"
            className="create-board-icon-button"
            aria-label="Back"
            onClick={onBack}
          >
            <FiArrowLeft />
          </button>
        )}
        <h2 className="create-board-title">Create board</h2>
        <button
          type="button"
          className="create-board-icon-button"
          aria-label="Close"
          onClick={onClose}
        >
          <FiX />
        </button>
      </header>

      <form onSubmit={handleSubmit}>
        <FormField
          label="Board title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          autoFocus
          required
        />
        <FormMessage>{error}</FormMessage>
        <Button type="submit" isLoading={isLoading} disabled={!trimmedTitle}>
          Create
        </Button>
      </form>
    </div>
  );
}

export default CreateBoardForm;