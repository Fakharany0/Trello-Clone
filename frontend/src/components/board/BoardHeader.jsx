import "./BoardHeader.css";

function BoardHeader({ title }) {
  return (
    <header className="board-header">
      <h1 className="board-title">{title}</h1>
    </header>
  );
}

export default BoardHeader;