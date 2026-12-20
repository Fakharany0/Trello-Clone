const { summarizeComments } = require("../services/ai_service");

const summarize_comments_controller = async (req, res, next) => {
  try {
    const { cardId } = req.params;

    const summary = await summarizeComments(cardId);

    return res.status(200).json({ summary });
  } catch (err) {
    // Not enough comments is a client-side error
    if (err.status === 400) {
      return res.status(400).json({ msg: err.message });
    }

    // Handle Gemini or other AI service failures
    console.error("AI summarization error:", err.message);

    return res.status(502).json({
      msg: "Unable to generate a summary right now. Please try again later.",
    });
  }
};

module.exports = summarize_comments_controller;