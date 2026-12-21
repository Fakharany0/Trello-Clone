import { useEffect, useState } from "react";
import { getCardDetails, updateCard, deleteCard, setCardMember } from "../../services/api";
import LabelPicker from "./LabelPicker";
import DueDatePicker from "./DueDatePicker";
import CommentSection from "./CommentSection";
import AssigneePicker from "../cardModal/AssigneePicker";
import "./CardModal.css";

function CardModal({
  boardId,
  listId,
  cardId,
  cardVersion,
  commentVersion,
  members = [],
  onClose,
  onDelete,
  onUpdate,
}) { 
  const [card, setCard] = useState(null);
  const [titleDraft, setTitle] = useState(null);
  const [descriptionDraft, setDescription] = useState(null);
  const [dateDraft, setDueDate] = useState(null);

  const title = titleDraft ?? card?.title ?? "";
  const description = descriptionDraft ?? card?.description ?? "";
  const dueDate = dateDraft ?? card?.dueDate?.slice(0, 10) ?? "";

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [memberError, setMemberError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadCard() {
      try {
        const data = await getCardDetails(boardId, cardId);

        if (!ignore) {
          setCard(data.card);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadCard();

    return () => {
      ignore = true;
    };

  }, [boardId, cardId, cardVersion]);

  async function handleToggleMember(userId, assigned) {
    if (isSaving) return;

    setIsSaving(true);
    setMemberError("");
    try {
      const data = await setCardMember(
        boardId,
        cardId,
        userId,
        assigned
      );

      // Update the card inside the popup
      setCard(data.card);
      // Update the card tile on the board
      onUpdate(data.card);

    } catch (err) {
      setMemberError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveDescription() {
  try {
    setIsSaving(true);

    const data = await updateCard(boardId, cardId, {
      description,
    });

    setCard(data.card);
    setDescription((draft) =>
      draft === description ? null : draft
    );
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
    setTitle((draft) => draft === title ? null : draft);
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
    setDueDate((draft) =>
      draft === dueDate ? null : draft
    );
    onUpdate(data.card);
  } catch (err) {
    setError(err.message);
  } finally {
    setIsSaving(false);
  }
}

async function handleSaveLabels(labels) {
  if (isSaving) return;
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
        <AssigneePicker
          members={members}
          assignedIds={
            card.assignedUserIds ??
            card.assignedMembers?.map((m) => m._id)
          }
          onToggle={handleToggleMember}
          disabled={isSaving}
          error={memberError}
        />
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
        <CommentSection listId={listId} cardId={cardId} commentVersion={commentVersion}/>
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