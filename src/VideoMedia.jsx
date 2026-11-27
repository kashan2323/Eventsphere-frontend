import { useEffect, useRef, useState } from "react";

export function FadeVideo({ src, className = "" }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const attempt = el.play();
            if (attempt?.catch) attempt.catch(() => {});
          } else {
            el.pause();
          }
        });
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={`fade-video ${playing ? "is-playing" : ""} ${className}`.trim()}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      onPlaying={() => setPlaying(true)}
      aria-hidden="true"
    />
  );
}
