const express = require('express'); 
const board_router = express.Router();
const create_board_controller = require('../controllers/create_board_controller');
const get_boards_controller = require('../controllers/get_boards_controller');
const update_board_controller = require('../controllers/update_board_controller');
const delete_board_controller = require('../controllers/delete_board_controller');
const create_list_controller = require('../controllers/create_list_controller');
const create_invitation_controller = require('../controllers/create_invitation_controller');
const get_board_invitations_controller = require('../controllers/get_board_invitations_controller');
const cancel_board_invitation_controller = require('../controllers/cancel_board_invitation_controller');
const remove_board_member_controller = require('../controllers/remove_board_member_controller');
const card_member_controller = require('../controllers/card_member_controller');
const getCard = require('../middleware/card_middleware');
const get_board_content_controller = require('../controllers/get_board_content_controller');
const reorder_lists_controller = require('../controllers/reorder_lists_controller');
const auth_middleware = require('../middleware/auth_middleware');
const get_board_controller = require('../controllers/get_board_controller');
const { isBoardMember, isBoardOwner } = require('../middleware/access_middleware');
const validateCreateList = require("../validators/validate_create_list");
const validateInvitation = require("../validators/validate_invitation");
const validateReorderLists = require("../validators/validate_reorder_lists");
board_router.get('/:boardId', auth_middleware, isBoardMember, get_board_controller);
board_router.post('/', auth_middleware, create_board_controller); 
board_router.get('/', auth_middleware, get_boards_controller); 
board_router.post(
    "/:boardId/lists",
    auth_middleware,
    isBoardMember,
    validateCreateList,
    create_list_controller
);
board_router.patch(
    "/:boardId/lists/reorder",
    auth_middleware,
    isBoardMember,
    validateReorderLists,
    reorder_lists_controller
);
board_router.put('/:boardId', auth_middleware, isBoardMember, update_board_controller);
// Assign a member to a card
board_router.put(
    "/:boardId/cards/:cardId/members/:userId",
    auth_middleware,
    isBoardMember,
    getCard,
    card_member_controller
);
// Unassign a member from a card
board_router.delete(
    "/:boardId/cards/:cardId/members/:userId",
    auth_middleware,
    isBoardMember,
    getCard,
    card_member_controller
);
board_router.delete('/:boardId', auth_middleware, isBoardMember, isBoardOwner, delete_board_controller);
board_router.post(
    "/:boardId/invitations",
    auth_middleware,
    isBoardMember,
    isBoardOwner,
    validateInvitation,
    create_invitation_controller
);
board_router.get(
    "/:boardId/invitations",
    auth_middleware,
    isBoardMember,
    isBoardOwner,
    get_board_invitations_controller
);
board_router.delete(
    "/:boardId/invitations/:invitationId",
    auth_middleware,
    isBoardMember,
    isBoardOwner,
    cancel_board_invitation_controller
);
board_router.delete(
    "/:boardId/members/:userId",
    auth_middleware,
    isBoardMember,
    isBoardOwner,
    remove_board_member_controller
);

board_router.get(
  '/:boardId/content',
  auth_middleware,
  isBoardMember,
  get_board_content_controller
);

module.exports = board_router; 
