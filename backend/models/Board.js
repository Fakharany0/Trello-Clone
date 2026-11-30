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
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { versionKey: false });

boardSchema.index({ ownerId: 1 });
boardSchema.index({ memberIds: 1 });

module.exports = mongoose.model("Board", boardSchema);
