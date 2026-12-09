import { FiLayout } from "react-icons/fi";
import "./CreateBoard.css";

function CreateMenu({ onSelectCreateBoard }) {
  return (
    <div className="navbar-popup create-menu" role="menu">
      <button
        type="button"
        role="menuitem"
        className="create-menu-item"
        onClick={onSelectCreateBoard}
      >
        <span className="create-menu-title">
          <FiLayout aria-hidden="true" />
          Create board
        </span>
        <span className="create-menu-description">
          A board is made up of cards ordered on lists. Use it to manage
          projects, track information, or organize anything.
        </span>
      </button>
    </div>
  );
}

export default CreateMenu;