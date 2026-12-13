import { useEffect, useState } from "react";
import Navbar from "../components/common/NavBar";
import BoardCard from "../components/board/BoardCard";
import CreateBoardTile from "../components/board/CreateBoardTile";
import FormMessage from "../components/common/FormMessage";
import { getBoards } from "../services/api";
import "./BoardsPage.css";
import Loading from "../components/common/Loading";

function BoardsPage() {
  const [boards, setBoards] = useState({ owned: [], collaborating: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    let ignore = false;

    async function loadBoards() {
      try {
        const data = await getBoards();
        if (!ignore) setBoards(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadBoards();

    return () => {
      ignore = true;
    };
  }, []);

  function handleBoardCreated(board) {
    setBoards((prev) => ({ ...prev, owned: [board, ...prev.owned] }));
  }

  const visibleBoards = [...boards.owned, ...boards.collaborating];
  const hasMore = boards.page < boards.totalPages;

  return (
    <>
      <Navbar onBoardCreated={handleBoardCreated} />
      <main className="boards-page">
        <FormMessage>{error}</FormMessage>

        <div className="boards-toolbar">
          <div className="boards-controls">
            <label className="boards-field">
              Sort by
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">Alphabetically A-Z</option>
              </select>
            </label>

            <label className="boards-field">
              Filter by
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="all">All boards</option>
                <option value="owned">My boards</option>
                <option value="shared">Shared with me</option>
              </select>
            </label>
          </div>
        </div>

        {isLoading ? (
          <Loading />
        ) : (
          <div className="boards-grid">
            {visibleBoards.map((board) => (
              <BoardCard key={board._id} board={board} />
            ))}
            <CreateBoardTile onCreated={handleBoardCreated} />
          </div>
        )}

        {hasMore && (
          <button type="button" className="boards-load-more">
            Load more
          </button>
        )}
      </main>
    </>
  );
}

export default BoardsPage;