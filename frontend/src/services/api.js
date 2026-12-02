/*
 * API service.
 * Contains the functions that send HTTP requests to the backend
 * (e.g. login, get boards, create card) and return the responses.
 * Keeps URLs and request details in one place.
 */

export async function signup({ fullName, username, email, password }) {
  const response = await fetch("http://localhost:5000/api/auth/signup", {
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
  const response = await fetch("http://localhost:5000/api/auth/login", {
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
  