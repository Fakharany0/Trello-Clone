
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  SortableContext,
} from "@dnd-kit/sortable";
import Navbar from "../components/common/NavBar";
import Loading from "../components/common/Loading";
import FormMessage from "../components/common/FormMessage";
import BoardHeader from "../components/board/BoardHeader";
import SharePopup from "../components/board/SharePopup";
import BoardList from "../components/list/BoardList";
import AddList from "../components/list/AddList";
import CardModal from "../components/card/CardModal";
import CardTile from "../components/card/CardTile";
import { useAuth } from "../context/useAuth";
import {
  getBoard,
  getBoardContent,
  updateBoard,
  deleteBoard,
  createList,
  renameList,
  deleteList,
  createCard,
  moveCard,
  reorderLists,
} from "../services/api";
import "./BoardPage.css";

function BoardPage() {
  const { boardId } = useParams();

  return <BoardView key={boardId} boardId={boardId} />;
}

function BoardView({ boardId }) {
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [activeCard, setActiveCard] = useState(null);
  const [activeList, setActiveList] = useState(null);
  const [dragSnapshot, setDragSnapshot] = useState(null);
  const listOrderRef = useRef([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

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

  async function handleRenameBoard(title) {
    try {
      const data = await updateBoard(boardId, title);
      setBoard((previousBoard) => ({
        ...previousBoard,
        title: data.board.title,
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteBoard() {
    const confirmed = window.confirm(
      "Delete this board? Its lists, cards and comments will be deleted permanently.",
    );

    if (!confirmed) return;

    try {
      await deleteBoard(boardId);
      navigate("/boards");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddList(title) {
    const data = await createList(boardId, title);
    setLists((previousLists) => [...previousLists, data.list]);
  }

  async function handleRenameList(listId, title) {
    const renamedList = await renameList(listId, title);

    setLists((previousLists) =>
      previousLists.map((list) =>
        list._id === listId
          ? { ...list, title: renamedList.list.title }
          : list,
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
        cards: (list.cards || []).filter(
          (card) => card._id !== cardId,
        ),
      })),
    );

    setSelectedCard(null);
  }

  function handleUpdateCard(updatedCard) {
    setLists((previousLists) =>
      previousLists.map((list) => ({
        ...list,
        cards: (list.cards || []).map((card) =>
          card._id === updatedCard._id
            ? { ...card, ...updatedCard }
            : card,
        ),
      })),
    );
  }

  function handleDragStart(event) {
    setDragSnapshot(lists);
    listOrderRef.current = lists;

    const activeType = event.active.data.current?.type;

    setActiveCard(
      activeType === "card" ? event.active.data.current.card : null,
    );

    setActiveList(
      activeType === "list" ? event.active.data.current.list : null,
    );
  }

  function handleDragOver(event) {
    const { active, over } = event;

    if (!over) return;

    if (active.data.current?.type === "list") {
      const activeListId = String(active.id);

      const destinationListId =
        over.data.current?.type === "list"
          ? String(over.id)
          : String(over.data.current?.listId || "");

      if (!destinationListId) return;

      setLists((previousLists) => {
        const sourceIndex = previousLists.findIndex(
          (list) => String(list._id) === activeListId,
        );

        const destinationIndex = previousLists.findIndex(
          (list) => String(list._id) === destinationListId,
        );

        if (
          sourceIndex < 0 ||
          destinationIndex < 0 ||
          sourceIndex === destinationIndex
        ) {
          return previousLists;
        }

        const nextLists = arrayMove(
          previousLists,
          sourceIndex,
          destinationIndex,
        );

        listOrderRef.current = nextLists;

        return nextLists;
      });

      return;
    }

    const activeCardId = String(active.id);
    const overId = String(over.id);

    setLists((previousLists) => {
      const sourceList = previousLists.find((list) =>
        list.cards?.some(
          (card) => String(card._id) === activeCardId,
        ),
      );

      const destinationList =
        over.data.current?.type === "list"
          ? previousLists.find(
              (list) => String(list._id) === overId,
            )
          : previousLists.find((list) =>
              list.cards?.some(
                (card) => String(card._id) === overId,
              ),
            );

      if (!sourceList || !destinationList) return previousLists;

      const sourceCards = sourceList.cards || [];

      const sourceIndex = sourceCards.findIndex(
        (card) => String(card._id) === activeCardId,
      );

      const card = sourceCards[sourceIndex];

      if (!card) return previousLists;

      if (
        String(sourceList._id) === String(destinationList._id)
      ) {
        const destinationIndex =
          over.data.current?.type === "list"
            ? sourceCards.length - 1
            : sourceCards.findIndex(
                (item) => String(item._id) === overId,
              );

        if (
          destinationIndex < 0 ||
          sourceIndex === destinationIndex
        ) {
          return previousLists;
        }

        return previousLists.map((list) =>
          String(list._id) === String(sourceList._id)
            ? {
                ...list,
                cards: arrayMove(
                  sourceCards,
                  sourceIndex,
                  destinationIndex,
                ),
              }
            : list,
        );
      }

      const destinationCards = destinationList.cards || [];

      const destinationIndex =
        over.data.current?.type === "list"
          ? destinationCards.length
          : destinationCards.findIndex(
              (item) => String(item._id) === overId,
            );

      if (destinationIndex < 0) return previousLists;

      const nextDestinationCards = [...destinationCards];

      nextDestinationCards.splice(destinationIndex, 0, card);

      return previousLists.map((list) => {
        if (String(list._id) === String(sourceList._id)) {
          return {
            ...list,
            cards: sourceCards.filter(
              (item) => String(item._id) !== activeCardId,
            ),
          };
        }

        if (
          String(list._id) === String(destinationList._id)
        ) {
          return {
            ...list,
            cards: nextDestinationCards,
          };
        }

        return list;
      });
    });
  }

  async function handleDragEnd(event) {
    const { active, over } = event;

    setActiveCard(null);
    setActiveList(null);

    if (!over) {
      if (dragSnapshot) setLists(dragSnapshot);
      setDragSnapshot(null);
      return;
    }

    if (active.data.current?.type === "list") {
      try {
        const data = await reorderLists(
          boardId,
          listOrderRef.current.map((list) => list._id),
        );

        const positionById = new Map(
          data.lists.map((list) => [
            String(list._id),
            list.position,
          ]),
        );

        setLists((previousLists) =>
          previousLists.map((list) => ({
            ...list,
            position:
              positionById.get(String(list._id)) ?? list.position,
          })),
        );
      } catch (err) {
        if (dragSnapshot) setLists(dragSnapshot);
        setError(err.message);
      } finally {
        setDragSnapshot(null);
      }

      return;
    }

    const activeCardId = String(active.id);

    const destinationList =
      over.data.current?.type === "list"
        ? lists.find(
            (list) => String(list._id) === String(over.id),
          )
        : lists.find((list) =>
            list.cards?.some(
              (card) => String(card._id) === String(over.id),
            ),
          );

    if (!destinationList) {
      if (dragSnapshot) setLists(dragSnapshot);
      setDragSnapshot(null);
      return;
    }

    const position = destinationList.cards?.findIndex(
      (card) => String(card._id) === activeCardId,
    );

    if (position < 0) {
      if (dragSnapshot) setLists(dragSnapshot);
      setDragSnapshot(null);
      return;
    }

    try {
      await moveCard(
        boardId,
        activeCardId,
        destinationList._id,
        position,
      );
    } catch (err) {
      if (dragSnapshot) setLists(dragSnapshot);
      setError(err.message);
    } finally {
      setDragSnapshot(null);
    }
  }

  function handleDragCancel() {
    if (dragSnapshot) setLists(dragSnapshot);

    setDragSnapshot(null);
    setActiveCard(null);
    setActiveList(null);
  }

  function handleMembersChanged(userId) {
    setBoard((currentBoard) => ({
      ...currentBoard,
      memberIds: currentBoard.memberIds.filter(
        (member) => String(member._id) !== String(userId),
      ),
    }));
  }

  const isOwner =
    board && String(board.ownerId) === String(user?.id);

  return (
    <div className="board-page">
      <Navbar />

      {isLoading && <Loading />}

      <FormMessage>{error}</FormMessage>

      {board && (
        <>
          <BoardHeader board={board} />

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <SortableContext
              items={lists.map((list) => list._id)}
              strategy={horizontalListSortingStrategy}
            >
              <main className="board-content">
                {lists.map((list) => (
                  <BoardList
                    key={list._id}
                    list={list}
                    members={board.memberIds}
                    onRename={handleRenameList}
                    onDelete={handleDeleteList}
                    onAddCard={handleAddCard}
                    onCardClick={(cardId, listId) =>
                      setSelectedCard({ cardId, listId })
                    }
                  />
                ))}

                <AddList onAddList={handleAddList} />
              </main>
            </SortableContext>

            <DragOverlay>
              {activeCard && (
                <CardTile
                  card={activeCard}
                  members={board.memberIds}
                  isOverlay
                />
              )}

              {activeList && (
                <div className="list-drag-overlay">
                  <strong>{activeList.title}</strong>
                  <span>{activeList.cards?.length || 0} cards</span>
                </div>
              )}
            </DragOverlay>
          </DndContext>

          {isShareOpen && isOwner && (
            <SharePopup
              board={board}
              isOwner={isOwner}
              onClose={() => setIsShareOpen(false)}
              onMembersChanged={handleMembersChanged}
            />
          )}

          {selectedCard && (
            <CardModal
              boardId={boardId}
              listId={selectedCard.listId}
              cardId={selectedCard.cardId}
              members={board.memberIds}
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
