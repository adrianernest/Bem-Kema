"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export function ExpandingShowcase() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [grow, setGrow] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGrow(1);
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.85)));
      setGrow(Number(progress.toFixed(3)));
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
    <section
      aria-label="Sorotan utama Kabinet Satya Prakarsa 2027"
      className="mx-auto w-full max-w-[1360px] px-2 sm:px-4"
    >
      <div
        ref={frameRef}
        data-paused={paused ? "true" : "false"}
        style={{ "--scroll-grow": String(grow) } as CSSProperties}
        className="expanding-media-frame relative overflow-hidden bg-[var(--cabinet-dark-surface)] px-6 py-20 text-white sm:px-10 sm:py-28 lg:py-36"
      >
        {/* Subtle rotating concentric editorial arcs with scroll counter-parallax */}
        <div
          aria-hidden="true"
          className="expanding-media-rings pointer-events-none absolute inset-0"
        >
          <svg
            viewBox="0 0 900 540"
            className="cinema-ring-spin h-full w-full object-cover opacity-55"
          >
            <defs>
              <radialGradient id="showcaseGlow" cx="50%" cy="62%" r="55%">
                <stop offset="0%" stopColor="#9F1521" stopOpacity="0.55" />
                <stop offset="48%" stopColor="#4A1118" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#141413" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="900" height="540" fill="url(#showcaseGlow)" />
            <circle cx="450" cy="340" r="180" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <circle cx="450" cy="340" r="250" fill="none" stroke="rgba(232,93,104,0.28)" strokeWidth="1" />
            <circle cx="450" cy="340" r="330" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          </svg>
        </div>

        <div className="expanding-media-copy relative mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="animate-hero-line text-xs font-medium uppercase tracking-[0.14em] text-[var(--cabinet-dark-text)]">
            Kabinet Satya Prakarsa · 2027
          </p>
          <h1
            style={{ "--hero-delay": "90ms" } as CSSProperties}
            className="animate-hero-line mt-4 text-4xl font-normal leading-[1.06] tracking-[-0.025em] text-white sm:text-6xl lg:text-[4.25rem]"
          >
            Satya Kawal{" "}
            <span className="block">dan Prakarsa Temu</span>
          </h1>
          <p
            style={{ "--hero-delay": "180ms" } as CSSProperties}
            className="animate-hero-line mt-5 max-w-lg text-base leading-relaxed text-[var(--cabinet-dark-text)]"
          >
            Sistem advokasi mahasiswa dengan SLA 3×24 jam, koordinasi kalender ormawa, dan rapor
            kinerja terbuka setiap triwulan.
          </p>
          <div
            style={{ "--hero-delay": "260ms" } as CSSProperties}
            className="animate-hero-line mt-8 flex flex-wrap justify-center gap-3"
          >
            <Link
              href="/satya-kawal"
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full bg-white px-6 text-sm font-semibold text-[var(--cabinet-dark-surface)] transition-colors hover:bg-[var(--cabinet-pill-bg)] focus-visible:outline-white"
            >
              Buka Satya Kawal
            </Link>
            <Link
              href="/struktur"
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/20 focus-visible:outline-white"
            >
              Lihat struktur kabinet
            </Link>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={paused}
          aria-label={paused ? "Putar animasi latar" : "Jeda animasi latar"}
          onClick={() => setPaused((prev) => !prev)}
          className="absolute right-4 bottom-4 inline-flex min-h-[44px] items-center rounded-full border border-white/25 bg-[var(--cabinet-dark-elevated)] px-4 text-xs font-medium text-[var(--cabinet-dark-text)] transition-colors hover:border-white hover:text-white focus-visible:outline-white sm:right-6 sm:bottom-6"
        >
          {paused ? "Putar latar" : "Jeda latar"}
        </button>
      </div>
    </section>
  );
}
