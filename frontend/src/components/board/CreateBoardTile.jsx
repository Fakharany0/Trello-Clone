import { useCallback, useRef, useState } from "react";
import useClickOutside from "../../hooks/useClickOutside";
import CreateBoardForm from "./CreateBoardForm";
import "./CreateBoardTile.css";

function CreateBoardTile({ onCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const close = useCallback(() => setIsOpen(false), []);

  useClickOutside(wrapperRef, close, isOpen);

  return (
    <div className="create-tile-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="create-tile"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        Create new board
      </button>

      {isOpen && <CreateBoardForm onClose={close} onCreated={onCreated} />}
    </div>
  );
}

export default CreateBoardTile;