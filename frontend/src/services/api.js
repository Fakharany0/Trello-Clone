/*
 * API service.
 * Contains the functions that send HTTP requests to the backend
 * (e.g. login, get boards, create card) and return the responses.
 * Keeps URLs and request details in one place.
 */

const API_URL = "/api";
const TOKEN_KEY = "token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new Event("auth:logout"));
    }
    const error = new Error(
      data?.msg || "Something went wrong. Please try again."
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

export async function createBoard(title) {
  return request("/boards", { method: "POST", body: { title } });
}

export function getBoard(boardId) {
  return request(`/boards/${boardId}`);
}

export function getBoardContent(boardId, filters = {}) {
  const params = new URLSearchParams();

  if (filters.keyword?.trim()) {
    params.set("keyword", filters.keyword.trim());
  }
  if (filters.members?.length) {
    params.set("members", filters.members.join(","));
  }
  if (filters.labels?.length) {
    params.set("labels", filters.labels.join(","));
  }
  if (filters.due?.length) {
    params.set("due", filters.due.join(","));
  }
  if (filters.status) {
    params.set("status", filters.status);
  }

  const query = params.toString();
  return request(`/boards/${boardId}/content${query ? `?${query}` : ""}`);
}

// export function getBoards({ sort = "newest", filter = "all", page = 1 } = {}) {
//   const query = new URLSearchParams({ sort, filter, page: String(page) });
//   return request(`/boards?${query}`);
// }

export function getBoards({ sort = "newest", filter = "all", page = 1, search = "" } = {}) {
  const params = new URLSearchParams({ sort, filter, page: String(page) });
  if (search.trim()) params.set("search", search.trim());
  return request(`/boards?${params}`);
}

export function updateBoard(boardId, title) {
  return request(`/boards/${boardId}`, {
    method: "PUT",
    body: { title },
  });
}

export function deleteBoard(boardId) {
  return request(`/boards/${boardId}`, {
    method: "DELETE",
  });
}

export function createList(boardId, title) {
  return request(`/boards/${boardId}/lists`, {
    method: "POST",
    body: { title },
  });
}

export function renameList(listId, title) {
  return request(`/lists/${listId}`, {
    method: "PATCH",
    body: { title },
  });
}

export function deleteList(listId) {
  return request(`/lists/${listId}`, {
    method: "DELETE",
  });
}

export function reorderLists(boardId, listIds) {
  return request(`/boards/${boardId}/lists/reorder`, {
    method: "PATCH",
    body: { listIds },
  });
}

export function createCard(listId, title) {
  return request(`/lists/${listId}/cards`, {
    method: "POST",
    body: { title },
  });
}

export function getCardDetails(boardId, cardId) {
  return request(`/boards/${boardId}/cards/${cardId}`);
}

export function updateCard(boardId, cardId, updates) {
  return request(`/boards/${boardId}/cards/${cardId}`, {
    method: "PATCH",
    body: updates,
  });
}

export function deleteCard(boardId, cardId) {
  return request(`/boards/${boardId}/cards/${cardId}`, {
    method: "DELETE",
  });
}

export function setCardMember(boardId, cardId, userId, assigned) {
  return request(`/boards/${boardId}/cards/${cardId}/members/${userId}`, {
    method: assigned ? "PUT" : "DELETE",
  });
}

export function moveCard(boardId, cardId, listId, position) {
  return request(`/boards/${boardId}/cards/${cardId}/move`, {
    method: "PATCH",
    body: { listId, position },
  });
}

export function getBoardInvitations(boardId, { page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return request(`/boards/${boardId}/invitations?${query}`);
}

export function createBoardInvitation(boardId, email) {
  return request(`/boards/${boardId}/invitations`, {
    method: "POST",
    body: { email },
  });
}

export function cancelBoardInvitation(boardId, invitationId) {
  return request(`/boards/${boardId}/invitations/${invitationId}`, { method: "DELETE" });
}

export function removeBoardMember(boardId, userId) {
  return request(`/boards/${boardId}/members/${userId}`, { method: "DELETE" });
}

export function getMyInvitations({ page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return request(`/invitations?${query}`);
}

export function acceptInvitation(invitationId) {
  return request(`/invitations/${invitationId}/accept`, { method: "POST" });
}

export function rejectInvitation(invitationId) {
  return request(`/invitations/${invitationId}/reject`, { method: "POST" });
}

export async function signup({ fullName, username, email, password }) {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fullName, username, email, password }),
  });

  if (response.status !== 201) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.msg || "Signup failed. Please try again.");
  }
  return response.json();
}

export async function login({ email, password }) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (response.status !== 200) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.msg || "Login failed. Please try again.");
  }

  return response.json();
}

export function getMe() {
  return request("/auth/me");
}

export function updateProfile({ fullName, username }) {
  return request("/auth/me", { method: "PATCH", body: { fullName, username } });
}

export function changePassword({ currentPassword, newPassword }) {
  return request("/auth/me/password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
  });
}

// Comments API

export function getComments(listId, cardId, page = 1) {
  return request(`/lists/${listId}/cards/${cardId}/comments?page=${page}`);
}

export function addComment(listId, cardId, content) {
  return request(`/lists/${listId}/cards/${cardId}/comments`, {
    method: "POST",
    body: { content },
  });
}

export function updateComment(listId, cardId, commentId, content) {
  return request(`/lists/${listId}/cards/${cardId}/comments/${commentId}`, {
    method: "PATCH",
    body: { content },
  });
}

export function deleteComment(listId, cardId, commentId) {
  return request(`/lists/${listId}/cards/${cardId}/comments/${commentId}`, {
    method: "DELETE",
  });
}

export function summarizeComments(listId, cardId) {
  return request(`/lists/${listId}/cards/${cardId}/summarize`, {
    method: "POST",
  });
}
