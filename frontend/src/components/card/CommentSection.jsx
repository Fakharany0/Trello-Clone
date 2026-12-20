
import { useEffect, useState } from "react";
import {
  getMe,
  getComments,
  addComment,
  updateComment,
  deleteComment,
  summarizeComments,
} from "../../services/api";
import AiSummary from "./AiSummary";

function CommentSection({ listId, cardId }) {
  const [content, setContent] = useState("");
  const [comments, setComments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  async function loadComments(page = 1, append = false) {
    try {
      setError("");

      const data = await getComments(listId, cardId, page);

      setComments((previousComments) =>
        append
          ? [...previousComments, ...data.comments]
          : data.comments
      );

      setCurrentPage(data.currentPage);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function initializeComments() {
      setIsLoading(true);
      setComments([]);
      setCurrentPage(1);
      setTotalPages(1);

      try {
        const userData = await getMe();
        setCurrentUser(userData.user || userData);
      } catch (err) {
        console.error("Failed to load current user:", err);
      }

      await loadComments(1);
    }

    initializeComments();
  }, [listId, cardId]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!content.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError("");

      await addComment(listId, cardId, content.trim());

      setContent("");
      await loadComments(1);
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

      const data = await updateComment(
        listId,
        cardId,
        commentId,
        newContent.trim()
      );

      setComments((previousComments) =>
        previousComments.map((item) =>
          item._id === commentId ? data.comment : item
        )
      );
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

      setComments((previousComments) =>
        previousComments.filter(
          (item) => item._id !== commentId
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLoadMore() {
    if (currentPage >= totalPages) return;

    await loadComments(currentPage + 1, true);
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
