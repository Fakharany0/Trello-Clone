import { Link } from "react-router";
import "./BoardCard.css";

function BoardCard({ board }) {
  return (
    <Link to={`/boards/${board._id}`} className="board-card">
      <div className="board-card-cover" />
      <span className="board-card-title">{board.title}</span>
    </Link>
  );
}

export default BoardCard;