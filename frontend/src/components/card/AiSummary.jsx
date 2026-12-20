function AiSummary({ onSummarize, isSummarizing, summary }) {
  return (
    <div className="ai-summary-section">
      <button
        type="button"
        className="ai-summary-button"
        onClick={onSummarize}
        disabled={isSummarizing}
      >
        {isSummarizing ? (
          "Generating Summary..."
        ) : (
         <>
            <span>✦</span>
            AI Summarize Comments
         </>
        )}
      </button>

      {summary && (
        <div className="ai-summary-box">
          <h4>AI Summary</h4>
          <p>{summary}</p>
        </div>
      )}
    </div>
  );
}

export default AiSummary;