const { GoogleGenAI } = require("@google/genai");
const Comment = require("../models/Comment");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const summarizeComments = async (cardId) => {
  // Get all comments belonging to this card
  const comments = await Comment.find({ cardId })
    .populate("authorId", "fullName username")
    .sort({ createdAt: 1 });

  // Check if there are enough comments
  if (comments.length < 2) {
    const error = new Error(
      "At least 2 comments are required to generate a summary."
    );
    error.status = 400;
    throw error;
  }

  // Prepare comments for Gemini
  const commentsText = comments
    .map((comment) => {
      const author =
        comment.authorId?.fullName ||
        comment.authorId?.username ||
        "Unknown user";

      return `${author}: ${comment.content}`;
    })
    .join("\n");

  // Send comments to Gemini
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `Summarize the following Trello card discussion.

    Provide a short, clear summary covering:
    - Main discussion points
    - Decisions made
    - Pending issues or action items

    Do not invent information that is not present in the comments.

    Comments:
    ${commentsText}`,
  });

  return response.text;
};

module.exports = { summarizeComments };