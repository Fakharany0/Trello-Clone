const mongoose = require("mongoose");

const listSchema = new mongoose.Schema({
    boardId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Board",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    position: {
        type: Number,
        required: true,
        min: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { versionKey: false });

listSchema.index({ boardId: 1, position: 1 });

module.exports = mongoose.model("List", listSchema);
