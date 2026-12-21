import { useEffect, useState } from "react";
import Navbar from "../components/common/NavBar";
import BoardCard from "../components/board/BoardCard";
import CreateBoardTile from "../components/board/CreateBoardTile";
import FormMessage from "../components/common/FormMessage";
import { getBoards } from "../services/api";
import "./BoardsPage.css";
import Loading from "../components/common/Loading";
import { useSearchParams } from "react-router";

function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [invitationRefresh, setInvitationRefresh] = useState(0);
  const [searchParams] = useSearchParams();
  const search = (searchParams.get("search") || "").trim(); 

  useEffect(() => {
    let ignore = false;

    async function loadBoards() {
      try {
        const data = await getBoards({ sort, filter, page: 1 , search });

        if (!ignore) {
          setBoards(data.boards);
          setPage(data.page);
          setTotalPages(data.totalPages);
          setError("");
        }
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
  }, [sort, filter, search, invitationRefresh]);

  function handleSortChange(event) {
    setIsLoading(true);
    setSort(event.target.value);
  }

  function handleFilterChange(event) {
    setIsLoading(true);
    setFilter(event.target.value);
  }

  async function handleLoadMore() {
    setIsLoadingMore(true);

    try {
      const data = await getBoards({ sort, filter, page: page + 1 , search});

      setBoards((previousBoards) => [...previousBoards, ...data.boards]);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  function handleBoardCreated(board) {
    if (filter === "shared") return;

    setBoards((previousBoards) => [board, ...previousBoards]);
  }

  const hasMore = page < totalPages;

  return (
    <>
      <Navbar
        onBoardCreated={handleBoardCreated}
        onInvitationAccepted={() =>
          setInvitationRefresh((current) => current + 1)
        }
      />
      <main className="boards-page">
        <FormMessage>{error}</FormMessage>

        <div className="boards-toolbar">
          <div className="boards-controls">
            <label className="boards-field">
              Sort by
              <select value={sort} onChange={handleSortChange}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">Alphabetically A-Z</option>
              </select>
            </label>

            <label className="boards-field">
              Filter by
              <select value={filter} onChange={handleFilterChange}>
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
            {boards.map((board) => (
              <BoardCard key={board._id} board={board} />
            ))}
            {!search && <CreateBoardTile onCreated={handleBoardCreated} />}
          </div>
        )}

        {hasMore && !isLoading && (
          <button
            type="button"
            className="boards-load-more"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Loading..." : "Load more"}
          </button>
        )}
      </main>
    </>
  );
}

export default BoardsPage;