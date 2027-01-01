import type { CSSProperties } from "react";
import type { ThemeTokens } from "@/db/schema";

/**
 * Default WCAG-audited palette for Kabinet Satya Prakarsa 2027.
 * - #9F1521 on #FFFFFF = 8.07:1 (AAA)
 * - #CBD5E1 on #FFFFFF = 1.48:1 (borders and dividers only, never text)
 * - #CBD5E1 on #0F172A = 12.02:1 (AAA for dark footer/surfaces)
 * - #9F1521 on #CBD5E1 = 5.43:1 (AA for secondary badges/buttons)
 */
export const SATYA_PRAKARSA_THEME: ThemeTokens = {
  primary: "#9F1521",
  primaryForeground: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceMuted: "#F8FAFC",
  border: "#CBD5E1",
  textPrimary: "#0F172A",
  textSecondary: "#334155",
  darkSurface: "#0F172A",
  darkText: "#CBD5E1",
};

export function luminance(hexColor: string): number {
  const h = hexColor.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) {
    throw new Error(`Invalid 6-digit hex color: ${hexColor}`);
  }
  const channels = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

export function contrastRatio(colorA: string, colorB: string): number {
  const l1 = luminance(colorA);
  const l2 = luminance(colorB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function buildThemeCssVars(tokens: Partial<ThemeTokens>): CSSProperties {
  const merged: ThemeTokens = { ...SATYA_PRAKARSA_THEME, ...tokens };
  return {
    "--cabinet-primary": merged.primary,
    "--cabinet-primary-fg": merged.primaryForeground,
    "--cabinet-surface": merged.surface,
    "--cabinet-surface-muted": merged.surfaceMuted,
    "--cabinet-border": merged.border,
    "--cabinet-text": merged.textPrimary,
    "--cabinet-text-muted": merged.textSecondary,
    "--cabinet-dark-surface": merged.darkSurface,
    "--cabinet-dark-text": merged.darkText,
  } as CSSProperties;
}

export function assertWcagSafeTheme(tokens: ThemeTokens): {
  ok: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const primaryOnSurface = contrastRatio(tokens.primary, tokens.surface);
  if (primaryOnSurface < 4.5) {
    warnings.push(`Primary (${tokens.primary}) on surface (${tokens.surface}) is ${primaryOnSurface}:1 (< 4.5:1)`);
  }
  const textOnSurface = contrastRatio(tokens.textPrimary, tokens.surface);
  if (textOnSurface < 4.5) {
    warnings.push(`Text (${tokens.textPrimary}) on surface (${tokens.surface}) is ${textOnSurface}:1 (< 4.5:1)`);
  }
  const borderAsText = contrastRatio(tokens.border, tokens.surface);
  if (borderAsText < 3.0) {
    warnings.push(`Border/silver (${tokens.border}) on white is ${borderAsText}:1: reserve for borders/dividers only, never text.`);
  }
  const darkTextOnDark = contrastRatio(tokens.darkText, tokens.darkSurface);
  if (darkTextOnDark < 4.5) {
    warnings.push(`Dark text (${tokens.darkText}) on dark surface (${tokens.darkSurface}) is ${darkTextOnDark}:1 (< 4.5:1)`);
  }
  return {
    ok: primaryOnSurface >= 4.5 && textOnSurface >= 4.5 && darkTextOnDark >= 4.5,
    warnings,
  };
}
