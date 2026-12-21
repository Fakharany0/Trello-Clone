const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User');
const Board = require('./models/Board');

// Validate the board ID and create its room name
function boardRoom(boardId) {
  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return null;
  }

  return 'board:' + boardId.toLowerCase();
}

function initSocket(server) {

  // Create the Socket.io server
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || [
        'http://localhost:5173',    // React frontend
        'http://127.0.0.1:5173'
      ],
    },
  });

  // registers a Socket.io middleware to Check the token before allowing the connection
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    let userId;

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;  // get the user id which is set in login_controller
    } catch {
      return next(new Error('Invalid or expired token'));
    }

    // Check that the user still exists
    try {
      if (!mongoose.isObjectIdOrHexString(userId) ||
          !(await User.exists({ _id: userId }))) {
        return next(new Error('User not found'));
      }
    } catch {
      return next(new Error('Could not verify user'));
    }

    // Save the authenticated user ID
    socket.data.userId = userId;

    next();
  });

  // Runs when a user connects successfully
  io.on('connection', (socket) => {

    // Track unfinished join requests
    const pending = new Map();
    socket.data.pending = pending;

    // Join a board room
    socket.on('joinBoard', async (boardId, ack) => {

      const reply = typeof ack === 'function' ? ack : () => {};
      const room = boardRoom(boardId);

      if (!room) {
        return reply({
          ok: false,
          error: 'Invalid board ID'
        });
      }

      const request = Symbol();   // unique value 
      pending.set(room, request);

      try {
        // Check if the user is a member of this board
        const member = await Board.exists({
          _id: boardId,
          memberIds: socket.data.userId
        });

        // Cancel if the user already left
        // !socket.connected checks whether the socket disconnected while DB was processing
        // pending.get(room) !== request checks whether the current request is still the latest valid request
        // from the same socket
        if (!socket.connected || pending.get(room) !== request) {
          return reply({
            ok: false,
            error: 'Join cancelled'
          });
        }

        if (!member) {
          socket.leave(room);

          return reply({
            ok: false,
            error: 'Board access denied'
          });
        }

        // Add the user to the board room
        socket.join(room);

        reply({
          ok: true,
          room,
          connections: io.sockets.adapter.rooms.get(room).size
        });

      } catch {
        reply({
          ok: false,
          error: 'Could not join board'
        });
      } finally {
        if (pending.get(room) === request) {
          pending.delete(room);
        }
      }
    });

    // Leave a board room
    socket.on('leaveBoard', (boardId, ack) => {

      const reply = typeof ack === 'function' ? ack : () => {};
      const room = boardRoom(boardId);

      if (!room) {
        return reply({
          ok: false,
          error: 'Invalid board ID'
        });
      }

      pending.delete(room); // if the user leave the room before the DB response
      socket.leave(room);

      reply({
        ok: true,
        room
      });
    });
  });

  return io;
}

// Send an event to everyone connected to this board
function emitBoardChange(req, type) {
  const io = req.app.get("io");

  const boardId = String(
    req.board?._id ?? req.invitation.boardId
  );

  const room = boardRoom(boardId);

  const event = {
    boardId,
    type,
  };

  // Include the card ID when available
  if (req.card) {
    event.cardId = String(req.card._id);
  }

  // Identify the removed member
  if (type === "member:removed") {
    event.userId = String(req.params.userId).toLowerCase();
  }

  io.to(room).emit("board:changed", event);

  // Other changes don't require anyone to leave
  if (
    type !== "member:removed" &&
    type !== "board:deleted"
  ) {
    return;
  }

  // Remove the affected sockets from the room
  for (const socket of io.sockets.sockets.values()) {
    if (
      type === "member:removed" &&
      socket.data.userId !== event.userId
    ) {
      continue;
    }

    // Cancel any unfinished join request
    if (
      socket.data.pending.delete(room) &&
      !socket.rooms.has(room)
    ) {
      socket.emit("board:changed", event);
    }

    socket.leave(room);
  }
}

module.exports = initSocket;
module.exports.emitBoardChange = emitBoardChange;