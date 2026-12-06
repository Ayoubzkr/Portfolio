import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";

/**
 * Calls `cb(scrollY)` on every Lenis frame (the smoothed value) and on native scroll /
 * resize as a fallback. The callback should write to the DOM or refs directly —
 * it never causes React re-renders by itself.
 */
export default function useScrollCallback(cb) {
  const ref = useRef(cb);
  ref.current = cb;

  useLenis((lenis) => ref.current(lenis.animatedScroll ?? lenis.scroll));

  useEffect(() => {
    const on = () => ref.current(window.scrollY);
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
}
