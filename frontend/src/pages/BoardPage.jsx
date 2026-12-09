import { useParams } from "react-router";
import Navbar from "../components/common/NavBar";

function BoardPage() {
  const { boardId } = useParams();

  return (
    <>
      <Navbar />
      <main style={{ padding: "var(--space-6)" }}>
        <p>Board: {boardId}</p>
      </main>
    </>
  );
}

export default BoardPage;