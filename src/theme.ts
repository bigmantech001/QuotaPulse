import { defineTheme } from "@hyper-elements/react";

export const COLORS = {
  paper: "#F7F6F0",
  surface: "#FFFFFF",
  surfaceSubtle: "#EFECE1",
  ink: "#0B0F19",
  inkSecondary: "#334155",
  muted: "#64748B",
  border: "#0B0F19",
  borderSoft: "#CBD5E1",
  crimson: "#DC2626",
  crimsonSoft: "#FEF2F2",
  indigo: "#3730A3",
  indigoSoft: "#EEF2FF",
  emerald: "#047857",
  emeraldSoft: "#ECFDF5",
  amber: "#B45309",
  amberSoft: "#FFFBEB",
  white: "#FFFFFF",
} as const;

/**
 * Severity tones: the engine's severity (src/data.ts) picks one, and every root takes its banner, accents,
 * gauge and primary button from it. `accent` carries white text at >= 4.5:1.
 */
export const SEVERITY_TONES = {
  critical: { accent: COLORS.crimson, soft: COLORS.crimsonSoft, onDark: "#F87171", button: "default" },
  warning: { accent: COLORS.amber, soft: COLORS.amberSoft, onDark: "#FBBF24", button: "amber" },
  nominal: { accent: COLORS.emerald, soft: COLORS.emeraldSoft, onDark: "#34D399", button: "emerald" },
} as const;

export const FONTS = {
  heading: "Archivo, Inter, Arial, sans-serif",
  body: "Inter, Arial, sans-serif",
  mono: "JetBrains Mono, Courier, monospace",
} as const;

export const quotapulseTheme = defineTheme({
  colors: {
    background: COLORS.paper,
    foreground: COLORS.ink,
    primary: COLORS.crimson,
    primaryForeground: COLORS.white,
    muted: COLORS.muted,
    border: COLORS.border,
    surface: COLORS.surface,
    indigo: COLORS.indigo,
    emerald: COLORS.emerald,
    amber: COLORS.amber,
  },
  fonts: {
    heading: FONTS.heading,
    body: FONTS.body,
    mono: FONTS.mono,
  },
  fontSizes: {
    body: 14,
    sm: 12,
    xs: 11,
    lg: 18,
    xl: 24,
    display: 44,
  },
  lineHeights: {
    body: 1.5,
  },
  elements: {
    Heading: {
      fontFamily: "{fonts.heading}",
      color: "{colors.foreground}",
      fontWeight: 900,
      lineHeight: 1.1,
      by: {
        level: {
          1: { fontSize: 36 },
          2: { fontSize: 22 },
          3: { fontSize: 16 },
          4: { fontSize: 13 },
        },
      },
    },
    Button: {
      fontFamily: "{fonts.mono}",
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: 1,
      textTransform: "uppercase",
      padding: [13, 20],
      borderRadius: 0,
      backgroundColor: "{colors.primary}",
      color: "{colors.primaryForeground}",
      variants: {
        ink: {
          backgroundColor: COLORS.ink,
          color: COLORS.white,
        },
        indigo: {
          backgroundColor: COLORS.indigo,
          color: COLORS.white,
        },
        amber: {
          backgroundColor: COLORS.amber,
          color: COLORS.white,
        },
        emerald: {
          backgroundColor: COLORS.emerald,
          color: COLORS.white,
        },
      },
    },
    Divider: {
      borderTop: { width: 1, style: "solid", color: COLORS.borderSoft },
    },
  },
  styles: {
    card: {
      backgroundColor: COLORS.surface,
      border: { width: 2, style: "solid", color: COLORS.ink },
      padding: 24,
      gap: 16,
    },
  },
});

declare module "@hyper-elements/react" {
  interface Register {
    theme: typeof quotapulseTheme;
  }
}
