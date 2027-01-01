import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import { MainShell } from "@/components/ui/MainShell";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { getActiveCabinet } from "@/modules/cabinet/queries";
import { buildThemeCssVars } from "@/modules/cabinet/theme";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BEM KEMA Telkom University Purwokerto: Kabinet Satya Prakarsa 2027",
    template: "%s | BEM KEMA TUP",
  },
  description:
    "Portal publik, sistem advokasi Satya Kawal, Prakarsa Temu, dan Satya Report BEM KEMA Telkom University Purwokerto.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cabinet = await getActiveCabinet();
  const themeStyle = buildThemeCssVars(cabinet.themeTokens);

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${sourceSerif.variable}`}
    >
      <body style={themeStyle} className="flex min-h-screen flex-col antialiased">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-[var(--cabinet-dark-surface)] focus:px-4 focus:text-sm focus:font-semibold focus:text-white"
        >
          Langsung ke konten utama
        </a>

        <SiteHeader cabinetName={cabinet.name} periodYear={cabinet.periodYear} />

        <MainShell>{children}</MainShell>

        <SiteFooter cabinetName={cabinet.name} tagline={cabinet.tagline} />
      </body>
    </html>
  );
}
