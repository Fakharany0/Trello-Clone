import { useEffect, useState } from "react";
import { getMe } from "../../services/api";

function CommentSection() {
  const [content, setContent] = useState("");

  const [comments, setComments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        async function loadCurrentUser() {
            try {
                const data = await getMe();
                setCurrentUser(data.user);
            } catch (err) {
                console.error("Failed to load current user:", err);
            }
        }

        loadCurrentUser();
    }, []);
  function handleSubmit(event) {
    event.preventDefault();

    if (!content.trim()) return;

    const newComment = {
      _id: Date.now().toString(),
      content: content.trim(),
      authorId: currentUser,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setComments((previousComments) => [
      newComment,
      ...previousComments,
    ]);

    setContent("");
  }

  function handleEditComment(commentId) {
  const comment = comments.find(
    (item) => item._id === commentId
  );

  const newContent = window.prompt(
    "Edit your comment:",
    comment.content
  );

  if (!newContent || !newContent.trim()) return;

  setComments((previousComments) =>
    previousComments.map((item) =>
      item._id === commentId
        ? {
            ...item,
            content: newContent.trim(),
            updatedAt: new Date().toISOString(),
          }
        : item
    )
  );
}

function handleDeleteComment(commentId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this comment?"
  );

  if (!confirmed) return;

  setComments((previousComments) =>
    previousComments.filter(
      (item) => item._id !== commentId
    )
  );
}

  return (
    <div className="comment-section">
      <h3>Activity</h3>

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          rows={3}
        />

        <button type="submit" disabled={!content.trim()}>
          Comment
        </button>
      </form>

      <div className="comments-list">
        {comments.map((comment) => (
          <div className="comment-item" key={comment._id}>
            <strong>
                {comment.authorId?.fullName || comment.authorId?.username || "Unknown User"}
            </strong>

            {comment.updatedAt !== comment.createdAt && (
                <small> (Edited)</small>
            )}
            <p>{comment.content}</p>

            <small>
                {new Date(comment.createdAt).toLocaleString()}
            </small>

            {currentUser &&
                comment.authorId?._id === currentUser._id && (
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
        ))}
      </div>
      <button
        type="button"
        className="load-more-comments"
      >
        Load more
      </button>
    </div>
  );
}

export default CommentSection;
