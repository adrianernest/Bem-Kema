"use client";

import { useState } from "react";

const RAY_COUNT = 36;
const RAYS = Array.from({ length: RAY_COUNT }, (_, i) => (i * 360) / RAY_COUNT);

const DOT_RINGS = [
  { radius: 88, count: 24, size: 2.2, color: "rgba(255,255,255,0.45)" },
  { radius: 126, count: 36, size: 2.4, color: "rgba(232,93,104,0.8)" },
  { radius: 162, count: 44, size: 1.8, color: "rgba(255,255,255,0.28)" },
];

export function HeroRadialIris() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      data-paused={paused ? "true" : "false"}
      className="relative mx-auto flex w-full max-w-[420px] flex-col items-center"
    >
      <div className="relative aspect-square w-full">
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label="Motif grafis lingkaran konsentris dan titik radial berwarna merah putih Kabinet Satya Prakarsa"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="crimsonCoreWash" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#9F1521" stopOpacity="0.45" />
              <stop offset="48%" stopColor="#9F1521" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#181415" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="200" cy="200" r="185" fill="url(#crimsonCoreWash)" />

          <circle
            cx="200"
            cy="200"
            r="182"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            className="iris-draw"
          />
          <circle
            cx="200"
            cy="200"
            r="144"
            fill="none"
            stroke="rgba(232,93,104,0.38)"
            strokeWidth="1"
            className="iris-draw"
          />
          <circle
            cx="200"
            cy="200"
            r="108"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1"
            className="iris-draw"
          />

          <g className="iris-orbit">
            {RAYS.map((angle, idx) => {
              const rad = (angle * Math.PI) / 180;
              const inner = idx % 3 === 0 ? 52 : 66;
              const outer = idx % 2 === 0 ? 176 : 154;
              const x1 = Number((200 + Math.cos(rad) * inner).toFixed(2));
              const y1 = Number((200 + Math.sin(rad) * inner).toFixed(2));
              const x2 = Number((200 + Math.cos(rad) * outer).toFixed(2));
              const y2 = Number((200 + Math.sin(rad) * outer).toFixed(2));
              const stroke =
                idx % 4 === 0 ? "#E85D68" : idx % 2 === 0 ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.14)";
              return (
                <line
                  key={angle}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={idx % 4 === 0 ? 1.4 : 0.9}
                />
              );
            })}
          </g>

          <g className="iris-orbit-reverse">
            {DOT_RINGS.map((ring) =>
              Array.from({ length: ring.count }, (_, idx) => {
                const rad = ((idx * 360) / ring.count * Math.PI) / 180;
                const cx = Number((200 + Math.cos(rad) * ring.radius).toFixed(2));
                const cy = Number((200 + Math.sin(rad) * ring.radius).toFixed(2));
                return (
                  <circle
                    key={`${ring.radius}-${idx}`}
                    cx={cx}
                    cy={cy}
                    r={ring.size}
                    fill={ring.color}
                  />
                );
              }),
            )}
          </g>

          <circle
            cx="200"
            cy="200"
            r="46"
            fill="#181415"
            stroke="#9F1521"
            strokeWidth="1.5"
          />
          <circle
            cx="200"
            cy="200"
            r="34"
            fill="#9F1521"
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold tracking-widest text-white">2027</span>
        </div>
      </div>

      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((prev) => !prev)}
        className="mt-2 inline-flex min-h-[44px] items-center border border-white/25 bg-transparent px-4 text-xs font-medium text-[var(--cabinet-dark-text)] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-white"
      >
        {paused ? "Putar animasi" : "Jeda animasi"}
      </button>
    </div>
  );
}
