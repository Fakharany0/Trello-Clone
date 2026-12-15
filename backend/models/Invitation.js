const mongoose = require("mongoose");

const invitationSchema = new mongoose.Schema({
    boardId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Board",
        required: true
    },
    invitedUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "rejected", "cancelled"],
        default: "pending"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

invitationSchema.index({ invitedUserId: 1, status: 1, createdAt: -1, _id: -1 });

invitationSchema.index(
    { boardId: 1, invitedUserId: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "pending" }
    }
);

module.exports = mongoose.model("Invitation", invitationSchema);
