
import getInitials from "../../utils/getInitials";
import "./CardTile.css";

function CardTile({
  card,
  members = [],
  onClick,
  dragProps,
  isOverlay = false,
}) {
  const assignedMembers = members.filter((member) =>
    card.assignedUserIds.some(
      (userId) => String(userId) === String(member._id),
    ),
  );

  const isOverdue =
    card.dueDate &&
    !card.isCompleted &&
    new Date(card.dueDate) < new Date();

  return (
    <article
      className={`card-tile${isOverlay ? " card-tile-overlay" : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.();
        }
      }}
      {...dragProps}
    >
      {card.labels?.length > 0 && (
        <div className="card-labels">
          {card.labels.map((label, index) => (
            <span
              key={`${label.title}-${index}`}
              className="card-label"
              style={{ backgroundColor: label.color }}
              title={label.title}
            />
          ))}
        </div>
      )}

      <h3 className="card-tile-title">{card.title}</h3>

      {card.dueDate && (
        <span
          className={`card-due-date ${
            card.isCompleted
              ? "completed"
              : isOverdue
                ? "overdue"
                : ""
          }`}
        >
          {new Date(card.dueDate).toLocaleDateString()}
        </span>
      )}

      <div className="card-tile-footer">
        <div className="card-assignees">
          {assignedMembers.map((member) => {
            const name =
              member.fullName || member.username || member.email;

            return (
              <span
                key={member._id}
                className="card-assignee-avatar"
                title={name}
              >
                {getInitials(name)}
              </span>
            );
          })}
        </div>

        {card.commentCount > 0 && (
          <span className="card-comment-count">
            💬 {card.commentCount}
          </span>
        )}
      </div>
    </article>
  );
}

export default CardTile;