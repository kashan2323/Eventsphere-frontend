import { useEffect, useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useInView(ref, { once = true, amount = 0.2 } = {}) {
  const [visible, setVisible] = useState(() => reducedMotion());

  useEffect(() => {
    if (visible && once) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: amount },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, once, amount, visible]);

  return visible;
}

// 3D tilt + spotlight cursor tracking. Writes CSS variables directly to the
// element (rAF-throttled) so React never re-renders during mousemove.
// Disabled for touch/coarse pointers and prefers-reduced-motion.
export function useTilt(ref, { max = 7 } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reducedMotion()) return undefined;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return undefined;
    }

    const frameRef = { current: 0 };

    const clearVars = () => {
      el.classList.remove("ec-tilting");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };

    const onMouseMove = (event) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      const mx = event.clientX - rect.left;
      const my = event.clientY - rect.top;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        el.classList.add("ec-tilting");
        el.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
        el.style.setProperty("--mx", `${mx.toFixed(1)}px`);
        el.style.setProperty("--my", `${my.toFixed(1)}px`);
      });
    };

    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("mouseleave", clearVars);
    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseleave", clearVars);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      clearVars();
    };
  }, [ref, max]);
}
