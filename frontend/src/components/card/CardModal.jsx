import { useEffect, useState } from "react";
import { getCardDetails, updateCard, deleteCard } from "../../services/api";
import LabelPicker from "./LabelPicker";
import DueDatePicker from "./DueDatePicker";
import CommentSection from "./CommentSection";
import "./CardModal.css";

function CardModal({ boardId, listId, cardId, onClose, onDelete, onUpdate }) {
  const [card, setCard] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCard() {
      try {
        const data = await getCardDetails(boardId, cardId);
        setCard(data.card);
        setTitle(data.card.title);
        setDescription(data.card.description || "");
        setDueDate(
          data.card.dueDate
            ? new Date(data.card.dueDate).toISOString().split("T")[0]
            : "",
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadCard();
  }, [boardId, cardId]);

  async function handleSaveDescription() {
  try {
    setIsSaving(true);

    const data = await updateCard(boardId, cardId, {
      description,
    });

    setCard(data.card);
    onUpdate(data.card);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleSaveTitle() {
  try {
    setIsSaving(true);

    const data = await updateCard(boardId, cardId, {
      title,
    });

    setCard(data.card);
    onUpdate(data.card);
    setTitle(data.card.title);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleSaveDueDate() {
  try {
    setIsSaving(true);

    const data = await updateCard(boardId, cardId, {
      dueDate: dueDate || null,
    });

    setCard(data.card);
    onUpdate(data.card);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleSaveLabels(labels) {
  try {
    setIsSaving(true);

    const cleanLabels = labels.map((label) => ({
      title: label.title,
      color: label.color,
    }));

    const data = await updateCard(boardId, cardId, {
      labels: cleanLabels,
    });

    setCard(data.card);
    onUpdate(data.card);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleToggleCompletion() {
  try {
    setIsSaving(true);

    const data = await updateCard(boardId, cardId, {
      isCompleted: !card.isCompleted,
    });

    setCard(data.card);
    onUpdate(data.card);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleDeleteCard() {
  const confirmed = window.confirm(
    "Are you sure you want to delete this card?",
  );

  if (!confirmed) return;

  try {
    setIsSaving(true);

    await deleteCard(boardId, cardId);

    onDelete(cardId);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

  if (isLoading) {
    return <div className="card-modal-overlay">Loading card...</div>;
  }

  if (error) {
    return (
      <div className="card-modal-overlay">
        <div className="card-modal">
          <p>{error}</p>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="card-modal-overlay" onClick={onClose}>
      <div className="card-modal" onClick={(event) => event.stopPropagation()}>
        <button className="card-modal-close" onClick={onClose}>
          ×
        </button>

        <div className="card-modal-section">
          <input
            type="text"
            className="card-title-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Card title"
          />

          <button
            className="card-description-save"
            onClick={handleSaveTitle}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Title"}
          </button>
        </div>
        <div className="card-modal-section">
          <h3>Description</h3>
          <textarea
            className="card-description-input"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a description..."
            rows={4}
          />

          <button
            className="card-description-save"
            onClick={handleSaveDescription}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="card-modal-section">
          <h3>Due Date</h3>

          <DueDatePicker
            value={dueDate}
            onChange={setDueDate}
          />

          <button
            className="card-description-save"
            onClick={handleSaveDueDate}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Due Date"}
          </button>
        </div>

        <div className="card-modal-section">
          <h3>Status</h3>

          <label>
            <input
              type="checkbox"
              checked={card.isCompleted}
              onChange={handleToggleCompletion}
              disabled={isSaving}
            />
            Completed
          </label>
        </div>
        
        <div className="card-modal-section">
          <h3>Labels</h3>

          <LabelPicker
            selectedLabels={card.labels || []}
            onChange={handleSaveLabels}
          />
        </div>

        <div className="card-modal-section">
        <CommentSection listId={listId} cardId={cardId} />
      </div>

        <div className="card-modal-section">
          <button
            className="card-delete-button"
            onClick={handleDeleteCard}
            disabled={isSaving}
          >
            {isSaving ? "Deleting..." : "Delete Card"}
          </button>
        </div>
          

      </div>
    </div>
  );
}

export default CardModal;