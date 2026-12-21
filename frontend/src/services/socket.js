import { io } from "socket.io-client";
import { getToken } from "./api";

export function watchBoard(
  boardId,
  onChange,
  onDenied,
  onStatus
) {
  const socket = io({
    autoConnect: false,

    // Send the current login token
    auth: (done) => done({
      token: getToken(),
    }),
  });

  let stopped = false;
  let retry;

  // Join the board after connecting or reconnecting
  function join() {
    if (stopped || !socket.connected) return;

    clearTimeout(retry);

    socket.timeout(5000).emit(
      "joinBoard",
      boardId,
      (err, result) => {
        if (stopped || !socket.connected) return;

        if (!err && result?.ok) {
          onStatus("");

          // Get changes missed during disconnection
          onChange({ type: "sync" });

        } else if (
          result?.error === "Board access denied" ||
          result?.error === "Invalid board ID"
        ) {
          onDenied();

        } else {
          onStatus("Could not join board. Retrying...");

          retry = setTimeout(join, 2000);
        }
      }
    );
  }

  socket.on("connect", join);

  // Receive changes from the backend
  socket.on("board:changed", (change) => {
    if (change.boardId === boardId.toLowerCase()) {
      onChange(change);
    }
  });

  socket.on("disconnect", () => {
    clearTimeout(retry);

    onStatus("Live updates paused. Reconnecting...");

    if (!socket.active) {
      retry = setTimeout(() => socket.connect(), 2000);
    }
  });

  socket.on("connect_error", () => {
    onStatus("Live updates unavailable. Retrying...");

    if (!socket.active) {
      onChange({ type: "sync" });

      retry = setTimeout(() => socket.connect(), 3000);
    }
  });

  socket.connect();

  // Runs when the user closes or changes the board
  return () => {
    stopped = true;

    clearTimeout(retry);

    if (socket.connected) {
      socket.emit("leaveBoard", boardId);
    }

    socket.off();
    socket.disconnect();
  };
}