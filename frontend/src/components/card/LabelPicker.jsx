
const availableLabels = [
  { title: "Urgent", color: "red" },
  { title: "Important", color: "orange" },
  { title: "In Progress", color: "yellow" },
  { title: "Review", color: "purple" },
  { title: "Done", color: "green" },
  { title: "Low Priority", color: "blue" },
];

function LabelPicker({ selectedLabels = [], onChange }) {
  function handleToggleLabel(label) {
    const alreadySelected = selectedLabels.some(
      (item) => item.title === label.title,
    );

    if (alreadySelected) {
      onChange(
        selectedLabels.filter((item) => item.title !== label.title),
      );
    } else {
      onChange([...selectedLabels, label]);
    }
  }

  return (
    <div className="label-picker">
      {availableLabels.map((label) => {
        const isSelected = selectedLabels.some(
          (item) => item.title === label.title,
        );

        return (
          <button
            key={label.title}
            type="button"
            onClick={() => handleToggleLabel(label)}
            style={{ backgroundColor: label.color }}
            className={isSelected ? "label-option selected" : "label-option"}
          >
            {label.title} {isSelected ? "✓" : "+"}
          </button>
        );
      })}
    </div>
  );
}

export default LabelPicker;
