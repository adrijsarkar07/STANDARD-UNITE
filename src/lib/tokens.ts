/**
 * Single source of truth for Brand/Design tokens (JS-consumable).
 * CSS variables live in globals.css; these mirror them for use in
 * components, charts, message bubbles, WhatsApp/Telegram mocks, etc.
 */
export const tokens = {
  color: {
    background: "#FFFFFF",
    primary: "#2874F0",
    primaryDark: "#1E5FD6",
    primaryLight: "#EAF3FF",
    success: "#1BA672",
    error: "#E5313D",
    warning: "#F5A623",
    text: "#14181F",
    textSecondary: "#5A6473",
    border: "#DCE6F5",
    borderStrong: "#C4D4EE",
  },
  radius: {
    card: "12px",
    pill: "999px",
  },
  font: {
    heading: "Fraunces, ui-serif, Georgia, serif",
    body: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
  shadow: {
    card: "0 1px 3px rgba(40,116,240,0.08), 0 4px 12px rgba(40,116,240,0.06)",
    cardHover: "0 4px 12px rgba(40,116,240,0.12), 0 12px 28px rgba(40,116,240,0.10)",
    pop: "0 8px 28px rgba(40,116,240,0.16)",
  },
} as const;

/** Path to the Standard Unite avatar (brand mark). Used across all touchpoints. */
export const BRAND = {
  name: "Unite Mart",
  assistant: "Standard Unite",
  logo: "/brand/logo.svg",
  logoFullColour: "/brand/logo-full-colour.svg",
  logoMonoWhite: "/brand/logo-mono-white.svg",
  logoMonoBlue: "/brand/logo-mono-blue.svg",
  avatar: "/icons/icon.svg",
  appIcon: "/brand/app-icon-512.png",
} as const;

export type Brand = typeof BRAND;
