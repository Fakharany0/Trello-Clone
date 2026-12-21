const Board = require('../models/Board');

const PER_PAGE = 12;

const SORTS = new Map([
  ['newest', { createdAt: -1, _id: -1 }],
  ['oldest', { createdAt: 1, _id: 1 }],
  ['title', { title: 1, _id: 1 }],
]);

const get_boards_controller = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const query = { memberIds: userId };
    if (req.query.filter === 'owned') query.ownerId = userId;
    if (req.query.filter === 'shared') query.ownerId = { $ne: userId };
    // Add search functionality
    const search = (req.query.search || '').trim();
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.title = { $regex: escaped, $options: 'i' };
    }


    const sort = SORTS.get(req.query.sort) || SORTS.get('newest');
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const boards = await Board.find(query)
      .collation({ locale: 'en' })
      .sort(sort)
      .skip((page - 1) * PER_PAGE)
      .limit(PER_PAGE)
      .lean();

    const total = await Board.countDocuments(query);
    const owned = boards.filter((board) => board.ownerId.equals(userId));
    const collaborating = boards.filter((board) => !board.ownerId.equals(userId));

    res.status(200).json({
      boards,
      owned,
      collaborating,
      total,
      page,
      totalPages: Math.ceil(total / PER_PAGE),
    }); 
  } catch (error) {
    next(error);
  }
};

module.exports = get_boards_controller;