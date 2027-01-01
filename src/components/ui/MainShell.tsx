"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BackToTop } from "./BackToTop";

export function MainShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (isHome) {
    return (
      <>
        <main id="konten-utama" className="w-full flex-1">
          {children}
        </main>
        <BackToTop />
      </>
    );
  }

  return (
    <>
      <main
        id="konten-utama"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14"
      >
        {children}
      </main>
      <BackToTop />
    </>
  );
}
