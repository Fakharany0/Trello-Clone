const { createList } = require("../services/list_service");

const create_list_controller = async (req, res, next) => {
    try {
        const boardId = req.board._id;      // access_middleware.js contains req.board = board
        const { title } = req.body;

        const list = await createList(boardId, title);

        return res.status(201).json({
            list
        });

    } catch (err) {
        next(err);
    }
};

module.exports = create_list_controller;