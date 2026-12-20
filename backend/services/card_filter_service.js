const mongoose = require("mongoose");

const LABEL_COLORS = ["green", "yellow", "orange", "red", "purple", "blue"];
const DAY_MS = 24 * 60 * 60 * 1000;
const DUE_WINDOWS = { day: 1, week: 7, month: 30 };

const badRequest = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const toList = (value) =>
  String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const buildCardFilter = (boardId, query, userId) => {
  const filter = { boardId };
  const groups = [];

  const keyword = typeof query.keyword === "string" ? query.keyword.trim() : "";
  if (keyword) {
    if (keyword.length > 100) {
      throw badRequest("Keyword can't be more than 100 characters");
    }
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    groups.push({
      $or: [{ title: regex }, { description: regex }, { "labels.title": regex }],
    });
  }

  const members = toList(query.members);
  if (members.length) {
    groups.push({
      $or: members.map((member) => {
        if (member === "none") return { "assignedUserIds.0": { $exists: false } };
        if (member === "me") return { assignedUserIds: userId };
        if (mongoose.isValidObjectId(member)) {
          return { assignedUserIds: new mongoose.Types.ObjectId(member) };
        }
        throw badRequest("Invalid members filter");
      }),
    });
  }

  const labels = toList(query.labels).map((label) => label.toLowerCase());
  if (labels.length) {
    groups.push({
      $or: labels.map((label) => {
        if (label === "none") return { "labels.0": { $exists: false } };
        if (LABEL_COLORS.includes(label)) return { "labels.color": label };
        throw badRequest("Invalid labels filter");
      }),
    });
  }

  const due = toList(query.due);
  if (due.length) {
    const now = new Date();
    groups.push({
      $or: due.map((option) => {
        if (option === "none") return { dueDate: null };
        if (option === "overdue") {
          return { dueDate: { $lt: now }, isCompleted: { $ne: true } };
        }
        if (DUE_WINDOWS[option]) {
          const end = new Date(now.getTime() + DUE_WINDOWS[option] * DAY_MS);
          return { dueDate: { $gte: now, $lte: end }, isCompleted: { $ne: true } };
        }
        throw badRequest("Invalid due filter");
      }),
    });
  }

  if (query.status === "complete") groups.push({ isCompleted: true });
  else if (query.status === "incomplete") groups.push({ isCompleted: { $ne: true } });
  else if (query.status) throw badRequest("Invalid status filter");

  if (groups.length) filter.$and = groups;
  return filter;
};

module.exports = { buildCardFilter };