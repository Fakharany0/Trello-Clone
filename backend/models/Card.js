const mongoose = require("mongoose");

const cardSchema = new mongoose.Schema({
    boardId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Board",
        required: true
    },
    listId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "List",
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
    assignedUserIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    dueDate: {
        type: Date,
        default: null
    },
    isCompleted: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { versionKey: false });

cardSchema.index({ listId: 1, position: 1 });
cardSchema.index({ boardId: 1 });

module.exports = mongoose.model("Card", cardSchema);
