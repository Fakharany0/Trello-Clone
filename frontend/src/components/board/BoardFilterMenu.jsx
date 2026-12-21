import { useRef, useState } from "react";
import { FiCalendar, FiCheckSquare, FiFilter, FiTag, FiUser, FiX } from "react-icons/fi";
import useClickOutside from "../../hooks/useClickOutside";
import getInitials from "../../utils/getInitials";
import "./BoardFilterMenu.css";
import { EMPTY_FILTERS, countActiveFilters } from "./boardFilterUtils";

const LABEL_OPTIONS = [
  { key: "green", label: "Green" },
  { key: "yellow", label: "Yellow" },
  { key: "orange", label: "Orange" },
  { key: "red", label: "Red" },
  { key: "purple", label: "Purple" },
  { key: "blue", label: "Blue" },
];

const DUE_OPTIONS = [
  { key: "none", label: "No dates", icon: "none" },
  { key: "overdue", label: "Overdue", icon: "overdue" },
  { key: "day", label: "Due in the next day", icon: "soon" },
  { key: "week", label: "Due in the next week", icon: "normal" },
  { key: "month", label: "Due in the next month", icon: "normal" },
];


function toggleValue(list = [], value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function BoardFilterMenu({
  filters = EMPTY_FILTERS,
  members = [],
  matchCount,
  onChange,
  onClear,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const activeCount = countActiveFilters(filters);

  useClickOutside(wrapperRef, () => setIsOpen(false), isOpen);

  function update(patch) {
    onChange?.({ ...filters, ...patch });
  }

  return (
    <div className="bfm-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className={`board-header-button bfm-trigger ${activeCount > 0 ? "bfm-trigger-active" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <FiFilter aria-hidden="true" />
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="bfm-count-pill" aria-label={`${activeCount} active filters`}>
            {activeCount}
          </span>
        )}
      </button>

      {activeCount > 0 && (
        <button
          type="button"
          className="board-header-button bfm-clear-inline"
          onClick={onClear}
          title="Clear filters"
        >
          Clear filters
        </button>
      )}

      {isOpen && (
        <div className="bfm-popover" role="dialog" aria-label="Filter cards">
          <div className="bfm-header">
            <h2 className="bfm-title">Filter</h2>
            <button
              type="button"
              className="bfm-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close filter menu"
            >
              <FiX aria-hidden="true" />
            </button>
          </div>

          <div className="bfm-body">
            {/* Keyword */}
            <section className="bfm-section">
              <label htmlFor="bfm-keyword" className="bfm-section-title">
                Keyword
              </label>
              <input
                id="bfm-keyword"
                type="text"
                className="bfm-input"
                placeholder="Enter a keyword..."
                value={filters.keyword}
                onChange={(e) => update({ keyword: e.target.value })}
                autoFocus
              />
              <p className="bfm-helper">Search cards, members, labels, and more.</p>
            </section>

            {/* Members */}
            <section className="bfm-section">
              <h3 className="bfm-section-title">Members</h3>

              <label className="bfm-row">
                <input
                  type="checkbox"
                  checked={filters.members.includes("none")}
                  onChange={() =>
                    update({ members: toggleValue(filters.members, "none") })
                  }
                />
                <span className="bfm-icon-circle bfm-icon-neutral">
                  <FiUser aria-hidden="true" />
                </span>
                <span className="bfm-row-text">No members</span>
              </label>

              <label className="bfm-row">
                <input
                  type="checkbox"
                  checked={filters.members.includes("me")}
                  onChange={() =>
                    update({ members: toggleValue(filters.members, "me") })
                  }
                />
                <span className="bfm-icon-circle bfm-icon-me">Me</span>
                <span className="bfm-row-text">Cards assigned to me</span>
              </label>

              {members.map((member) => {
                const id = String(member._id);
                const name = member.fullName || member.username || member.email;
                return (
                  <label key={id} className="bfm-row">
                    <input
                      type="checkbox"
                      checked={filters.members.includes(id)}
                      onChange={() =>
                        update({ members: toggleValue(filters.members, id) })
                      }
                    />
                    <span className="bfm-icon-circle bfm-icon-member">
                      {getInitials(name)}
                    </span>
                    <span className="bfm-row-text">{name}</span>
                  </label>
                );
              })}
            </section>

            {/* Card status */}
            <section className="bfm-section">
              <h3 className="bfm-section-title">Card status</h3>
              <label className="bfm-row">
                <input
                  type="checkbox"
                  checked={filters.status === "complete"}
                  onChange={() =>
                    update({
                      status: filters.status === "complete" ? "" : "complete",
                    })
                  }
                />
                <span className="bfm-icon-circle bfm-icon-complete">
                  <FiCheckSquare aria-hidden="true" />
                </span>
                <span className="bfm-row-text">Marked as complete</span>
              </label>
            </section>

            {/* Due date */}
            <section className="bfm-section">
              <h3 className="bfm-section-title">Due date</h3>
              {DUE_OPTIONS.map((option) => (
                <label key={option.key} className="bfm-row">
                  <input
                    type="checkbox"
                    checked={filters.due.includes(option.key)}
                    onChange={() =>
                      update({ due: toggleValue(filters.due, option.key) })
                    }
                  />
                  <span className={`bfm-icon-circle bfm-due-${option.icon}`}>
                    <FiCalendar aria-hidden="true" />
                  </span>
                  <span className="bfm-row-text">{option.label}</span>
                </label>
              ))}
            </section>

            {/* Labels */}
            <section className="bfm-section">
              <h3 className="bfm-section-title">Labels</h3>

              <label className="bfm-row">
                <input
                  type="checkbox"
                  checked={filters.labels.includes("none")}
                  onChange={() =>
                    update({ labels: toggleValue(filters.labels, "none") })
                  }
                />
                <span className="bfm-icon-circle bfm-icon-neutral">
                  <FiTag aria-hidden="true" />
                </span>
                <span className="bfm-row-text">No labels</span>
              </label>

              {LABEL_OPTIONS.map((label) => (
                <label key={label.key} className="bfm-row">
                  <input
                    type="checkbox"
                    checked={filters.labels.includes(label.key)}
                    onChange={() =>
                      update({ labels: toggleValue(filters.labels, label.key) })
                    }
                  />
                  <span className={`bfm-label-bar bfm-label-${label.key}`}>
                    {label.label}
                  </span>
                </label>
              ))}
            </section>
          </div>

          <div className="bfm-footer">
            <span className="bfm-match-text">
              {typeof matchCount === "number" ? `${matchCount} matching cards` : ""}
            </span>
            <button
              type="button"
              className="bfm-clear-btn"
              onClick={onClear}
              disabled={activeCount === 0}
            >
              Clear all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BoardFilterMenu;