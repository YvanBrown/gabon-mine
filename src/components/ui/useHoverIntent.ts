import { useRef, useEffect, useState } from "react";

export default function useHoverIntent(timeout = 200) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const handleMouseEnter = () => {
      clearTimeout(timer.current);
      setHovered(true);
    };
    const handleMouseLeave = () => {
      timer.current = setTimeout(() => setHovered(false), timeout);
    };
    node.addEventListener("mouseenter", handleMouseEnter);
    node.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      node.removeEventListener("mouseenter", handleMouseEnter);
      node.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(timer.current);
    };
  }, [timeout]);
  return [ref, hovered];
}
