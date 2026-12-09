import { useEffect } from "react";

function useClickOutside(ref, onOutside, isActive = true) {
  useEffect(() => {
    if (!isActive) return;

    function handleMouseDown(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutside();
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onOutside();
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref, onOutside, isActive]);
}

export default useClickOutside;