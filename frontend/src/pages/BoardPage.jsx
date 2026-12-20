import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Navbar from "../components/common/NavBar";
import Loading from "../components/common/Loading";
import FormMessage from "../components/common/FormMessage";
import BoardHeader from "../components/board/BoardHeader";
import BoardList from "../components/list/BoardList";
import AddList from "../components/list/AddList";
import CardModal from "../components/card/CardModal";
import {
  getBoard,
  getBoardContent,
  createList,
  renameList,
  deleteList,
  createCard,
} from "../services/api";
import "./BoardPage.css";

function BoardPage() {
  const { boardId } = useParams();

  return <BoardView key={boardId} boardId={boardId} />; // react key prevents old board data when switching between boards
}

function BoardView({ boardId }) {
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadBoard() {
      try {
        const [boardData, contentData] = await Promise.all([
          getBoard(boardId),
          getBoardContent(boardId),
        ]);

        if (!ignore) {
          setBoard(boardData.board);
          setLists(contentData.lists);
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

  async function handleRenameList(listId, title) {
    const renamedList = await renameList(listId, title);

    setLists((previousLists) =>
      previousLists.map((list) =>
        list._id === listId ? { ...list, title: renamedList.list.title } : list,
      ),
    );
  }

  async function handleDeleteList(listId) {
    await deleteList(listId);

    setLists((previousLists) =>
      previousLists.filter((list) => list._id !== listId),
    );
  }

  async function handleAddCard(listId, title) {
    const data = await createCard(listId, title);

    setLists((previousLists) =>
      previousLists.map((list) =>
        list._id === listId
          ? { ...list, cards: [...(list.cards || []), data.card] }
          : list,
      ),
    );
  }

  function handleDeleteCard(cardId) {
  setLists((previousLists) =>
    previousLists.map((list) => ({
      ...list,
      cards: (list.cards || []).filter((card) => card._id !== cardId),
    })),
  );

  setSelectedCard(null);
}

function handleUpdateCard(updatedCard) {
  setLists((previousLists) =>
    previousLists.map((list) => ({
      ...list,
      cards: (list.cards || []).map((card) =>
        card._id === updatedCard._id ? updatedCard : card,
      ),
    })),
  );
}

  return (
    <div className="board-page">
      <Navbar />

      {isLoading && <Loading />}

      <FormMessage>{error}</FormMessage>

      {board && (
        <>
          <BoardHeader board={board} />

          <main className="board-content">
            {lists.map((list) => (
              <BoardList
                key={list._id}
                list={list}
                members={board.memberIds}
                onRename={handleRenameList}
                onDelete={handleDeleteList}
                onAddCard={handleAddCard}
                onCardClick={(cardId, listId) => {
                  console.log("Card ID:", cardId);
                  console.log("List ID:", listId);
                  setSelectedCard({ cardId, listId });
                }}
              />
            ))}

            <AddList onAddList={handleAddList} />
          </main>
          {selectedCard && (
            <CardModal
              boardId={boardId}
              listId={selectedCard.listId}
              cardId={selectedCard.cardId}
              onClose={() => setSelectedCard(null)}
              onDelete={handleDeleteCard}
              onUpdate={handleUpdateCard}
            />
)}
        </>
      )}
    </div>
  );
}

export default BoardPage;
