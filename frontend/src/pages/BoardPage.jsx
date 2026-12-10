import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Navbar from "../components/common/NavBar";
import FormMessage from "../components/common/FormMessage";
import { getBoard } from "../services/api";
import Loading from "../components/common/Loading";


function BoardPage() {
  const { boardId } = useParams();
  const [board, setBoard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadBoard() {
      try {
        const data = await getBoard(boardId);
        if (!ignore) {
          setBoard(data.board);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setBoard(null);
          setError(err.message);
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadBoard();

    return () => {
      ignore = true;
    };
  }, [boardId]);

  return (
    <>
      <Navbar />
      <main style={{ padding: "var(--space-6)" }}>
        {isLoading && <Loading />}
        <FormMessage>{error}</FormMessage>
        {board && (
          <>
            <h1>{board.title}</h1>
            <p>Members: {board.memberIds.map((member) => member.fullName).join(", ")}</p>
          </>
        )}
      </main>
    </>
  );
}

export default BoardPage;