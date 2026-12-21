
import { useEffect, useState } from "react";
import {
  getComments,
  addComment,
  updateComment,
  deleteComment,
  summarizeComments,
} from "../../services/api";
import AiSummary from "./AiSummary";
import { useAuth } from "../../context/useAuth";

function CommentSection({ listId, cardId, commentVersion }) {
  const [content, setContent] = useState("");
  const [comments, setComments] = useState([]);
  const { user: currentUser } = useAuth();
  const [localVersion, setLocalVersion] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadComments() {
      try {
        // Reload all currently visible pages
        const pages = await Promise.all(
          Array.from(
            { length: currentPage },
            (_, index) =>
              getComments(listId, cardId, index + 1)
          )
        );

        if (ignore) return;

        const uniqueComments = new Map();

        for (const page of pages) {
          for (const comment of page.comments) {
            uniqueComments.set(comment._id, comment);
          }
        }

        setComments([...uniqueComments.values()]);
        setTotalPages(pages[0].totalPages);
        setError("");
        setSummary("");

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

    loadComments();

    return () => {
      ignore = true;
    };

  }, [
    listId,
    cardId,
    currentPage,
    commentVersion,
    localVersion,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!content.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError("");

      await addComment(listId, cardId, content.trim());

      setContent("");
      setLocalVersion((previous) => previous + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditComment(commentId) {
    const comment = comments.find(
      (item) => item._id === commentId
    );

    if (!comment) return;

    const newContent = window.prompt(
      "Edit your comment:",
      comment.content
    );

    if (!newContent || !newContent.trim()) return;

    try {
      setError("");

      await updateComment(
        listId,
        cardId,
        commentId,
        newContent.trim()
      );

      setLocalVersion((previous) => previous + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteComment(commentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteComment(listId, cardId, commentId);

      setLocalVersion((previous) => previous + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLoadMore() {
    if (currentPage >= totalPages) return;

    setCurrentPage((previous) => previous + 1);
  }

  async function handleSummarize() {
    try {
        setIsSummarizing(true);
        setError("");
        setSummary("");

        const data = await summarizeComments(listId, cardId);
        setSummary(data.summary);
    } catch (err) {
        setError(err.message);
    } finally {
        setIsSummarizing(false);
    }
   }

  return (
    <div className="comment-section">
      <h3>Activity</h3>

      <AiSummary
        onSummarize={handleSummarize}
        isSummarizing={isSummarizing || isLoading}
        summary={summary}
      />

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          rows={3}
        />

        <button
          type="submit"
          disabled={!content.trim() || isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Comment"}
        </button>
      </form>

      {error && <p className="comment-error">{error}</p>}

      <div className="comments-list">
        {isLoading ? (
          <p>Loading comments...</p>
        ) : comments.length === 0 ? (
          <p>No comments yet.</p>
        ) : (
          comments.map((comment) => {
            const authorId =
              comment.authorId?._id || comment.authorId;

            const isOwnComment =
              currentUser &&
              String(authorId) === String(currentUser._id || currentUser.id);

            const isEdited =
              new Date(comment.updatedAt).getTime() >
              new Date(comment.createdAt).getTime() + 1000;

            return (
              <div className="comment-item" key={comment._id}>
                <strong>
                  {comment.authorId?.fullName ||
                    comment.authorId?.username ||
                    "Unknown User"}
                </strong>

                {isEdited && <small> (Edited)</small>}

                <p>{comment.content}</p>

                <small>
                  {new Date(comment.createdAt).toLocaleString()}
                </small>

                {isOwnComment && (
                  <div className="comment-actions">
                    <button
                      type="button"
                      onClick={() => handleEditComment(comment._id)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {!isLoading && currentPage < totalPages && (
        <button
          type="button"
          className="load-more-comments"
          onClick={handleLoadMore}
        >
          Load more
        </button>
      )}
    </div>
  );
}

export default CommentSection;
