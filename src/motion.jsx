import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const AUTO_REVEAL = [
  ".dashboard-page > .page-actions-row",
  ".dashboard-page > .subsection-title",
  ".dashboard-page .welcome-banner",
  ".dashboard-page .portal-welcome",
  ".dashboard-page .stats-grid > *",
  ".dashboard-page .panel",
  ".notification-row",
  ".personal-session",
  ".application-event-card",
  ".public-session",
  ".empty-state",
  ".footer-main > *",
];

function useScrollReveal() {
  useEffect(() => {
    const root = document.getElementById("root") || document.body;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const seen = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -7% 0px" },
    );

    let frame = 0;
    function scan() {
      AUTO_REVEAL.forEach((selector) => {
        root.querySelectorAll(selector).forEach((el) => {
          if (!el.hasAttribute("data-reveal"))
            el.setAttribute("data-reveal", "");
        });
      });
      root.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (reduce) {
          el.classList.add("is-revealed");
          return;
        }
        observer.observe(el);
      });
    }
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
    }

    scan();
    const mutation = new MutationObserver(schedule);
    mutation.observe(root, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);
}

export function ScrollProgress() {
  const [scale, setScale] = useState(0);
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScale(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    }
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <div className="scroll-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${scale})` }} />
    </div>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    function update() {
      setShow(window.scrollY > 480);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <button
      type="button"
      className={`back-to-top ${show ? "is-visible" : ""}`}
      aria-label="Back to top"
      title="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp size={18} />
    </button>
  );
}

export function MotionLayer() {
  useScrollReveal();
  return (
    <>
      <ScrollProgress />
      <BackToTop />
    </>
  );
}
