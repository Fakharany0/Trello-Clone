const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    cardId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Card",
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { versionKey: false });

commentSchema.index({ cardId: 1, createdAt: 1 });

module.exports = mongoose.model("Comment", commentSchema);
