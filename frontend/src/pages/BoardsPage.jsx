import { useAuth } from "../context/useAuth";

function BoardsPage() {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>Boards</h1>
      <p>Welcome, {user.fullName}</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}

export default BoardsPage;