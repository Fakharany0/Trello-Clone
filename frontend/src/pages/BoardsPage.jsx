import { useEffect, useState } from "react";
import { FiUser, FiUsers } from "react-icons/fi";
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

  return (
    <>
      <Navbar onBoardCreated={handleBoardCreated} />
      <main className="boards-page">
        <FormMessage>{error}</FormMessage>

        <section className="boards-section">
          <h2 className="boards-section-title">
            <FiUser aria-hidden="true" />
            Your boards
          </h2>
          {isLoading ? (
            <Loading />
          ) : (
            <div className="boards-grid">
              {boards.owned.map((board) => (
                <BoardCard key={board._id} board={board} />
              ))}
              <CreateBoardTile onCreated={handleBoardCreated} />
            </div>
          )}
        </section>

        {boards.collaborating.length > 0 && (
          <section className="boards-section">
            <h2 className="boards-section-title">
              <FiUsers aria-hidden="true" />
              Shared with you
            </h2>
            <div className="boards-grid">
              {boards.collaborating.map((board) => (
                <BoardCard key={board._id} board={board} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export default BoardsPage;




