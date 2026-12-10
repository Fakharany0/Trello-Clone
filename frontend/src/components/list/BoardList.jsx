import "./BoardList.css";

function BoardList({ list }) {
  return (
    <section className="board-list" data-color={list.position % 4}>
      <div className="list-header">
        <h2 className="list-title">{list.title}</h2>
      </div>

      <div className="list-cards">{/* Cards will be displayed here*/}</div>

      <button type="button" className="add-card-button" disabled>
        + Add a card
      </button>
    </section>
  );
}

export default BoardList;
