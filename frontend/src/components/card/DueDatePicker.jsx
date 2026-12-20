
function DueDatePicker({ value = "", onChange }) {
  return (
    <div className="due-date-picker">
      <input
        type="date"
        className="card-due-date-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default DueDatePicker;
