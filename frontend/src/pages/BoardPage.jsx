import { useEffect, useState } from "react";
import { useParams } from "react-router";

import Navbar from "../components/common/NavBar";
import Loading from "../components/common/Loading";
import FormMessage from "../components/common/FormMessage";

import BoardHeader from "../components/board/BoardHeader";
import BoardList from "../components/list/BoardList";
import AddList from "../components/list/AddList";

import { getBoard, createList } from "../services/api";

import "./BoardPage.css";

function BoardPage() {
  const { boardId } = useParams();

  return <BoardView key={boardId} boardId={boardId} />; // react key prevents old board data when switching between boards
}

function BoardView({ boardId }) {
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadBoard() {
      try {
        const data = await getBoard(boardId);

        if (!ignore) {
          setBoard(data.board);
          setLists(data.lists);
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

    loadBoard();

    return () => {
      ignore = true;
    };
  }, [boardId]);

  async function handleAddList(title) {
    const data = await createList(boardId, title);

    setLists((previousLists) => [...previousLists, data.list]);
  }

  return (
    <div className="board-page">
      <Navbar />

      {isLoading && <Loading />}

      <FormMessage>{error}</FormMessage>

      {board && (
        <>
          <BoardHeader title={board.title} />

          <main className="board-content">
            {lists.map((list) => (
              <BoardList key={list._id} list={list} />
            ))}

            <AddList onAddList={handleAddList} />
          </main>
        </>
      )}
    </div>
  );
}

export default BoardPage;
