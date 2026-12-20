const mongoose = require("mongoose");

const boardSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    memberIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    backgroundColor: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

boardSchema.index({ ownerId: 1 });
boardSchema.index({ memberIds: 1 });

module.exports = mongoose.model("Board", boardSchema);
