import { useAuth } from "../context/useAuth";
import Navbar from "../components/common/NavBar";

function BoardsPage() {
  const { user, logout } = useAuth();

  return (
    <>
      <Navbar />
      <main style={{ padding: "var(--space-6)" }}>
        <h1>Boards</h1>
        <p>Welcome, {user.fullName}</p>
        <button onClick={logout}>Logout</button>
      </main>
    </>
  );
}

export default BoardsPage;







