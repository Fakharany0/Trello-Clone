import { useState } from "react";
import { FiPlus, FiX } from "react-icons/fi"; // Add icon, Cancel icon
import FormMessage from "../common/FormMessage";
import "./AddList.css";

function AddList({ onAddList }) {
  const [isOpen, setIsOpen] = useState(false); // form appears or hidden
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleClose() {
    //close the form and reset its data
    setIsOpen(false);
    setTitle("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      await onAddList(title.trim());

      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        className="open-add-list-button"
        onClick={() => setIsOpen(true)}
      >
        <FiPlus />
        Add another list
      </button>
    );
  }

  return (
    <form className="add-list-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="add-list-input"
        placeholder="Enter list name..."
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={100}
        disabled={isSubmitting}
        autoFocus
      />

      <FormMessage>{error}</FormMessage>

      <div className="add-list-actions">
        <button
          type="submit"
          className="submit-list-button"
          disabled={!title.trim() || isSubmitting}
        >
          {isSubmitting ? "Adding..." : "Add list"}
        </button>

        <button
          type="button"
          className="cancel-list-button"
          onClick={handleClose}
          disabled={isSubmitting}
        >
          <FiX />
        </button>
      </div>
    </form>
  );
}

export default AddList;
