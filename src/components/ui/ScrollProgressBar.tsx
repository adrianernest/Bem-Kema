"use client";

import { useEffect, useState } from "react";

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.max(0, Math.min(1, window.scrollY / scrollable));
      setProgress(Number(next.toFixed(4)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden bg-transparent transition-opacity duration-300 ${
        progress > 0.005 ? "opacity-100" : "opacity-0"
      }`}
    >
      <span
        style={{ transform: `scaleX(${progress})` }}
        className="block h-full w-full origin-left bg-[var(--cabinet-primary)] transition-transform duration-100 ease-out"
      />
    </div>
  );
}
