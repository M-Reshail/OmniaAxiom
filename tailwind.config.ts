import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["selector", "[data-theme='dark']"],
  theme: {
    extend: {
      colors: {
        theme: {
          page: "rgb(var(--bg-page-rgb) / <alpha-value>)",
          card: "rgb(var(--bg-card-rgb) / <alpha-value>)",
          elevated: "rgb(var(--bg-elevated-rgb) / <alpha-value>)",
          secondary: "rgb(var(--bg-secondary-rgb) / <alpha-value>)",
          border: "var(--border)",
          accent: "rgb(var(--primary-accent-rgb) / <alpha-value>)",
          success: "rgb(var(--success-rgb) / <alpha-value>)",
          warning: "rgb(var(--warning-rgb) / <alpha-value>)",
          danger: "rgb(var(--danger-rgb) / <alpha-value>)",
          info: "rgb(var(--info-rgb) / <alpha-value>)",
          sidebar: "rgb(var(--sidebar-bg-rgb) / <alpha-value>)",
        },
        text: {
          primary: "rgb(var(--text-primary-rgb) / <alpha-value>)",
          secondary: "rgb(var(--text-secondary-rgb) / <alpha-value>)",
          sidebar: "rgb(var(--sidebar-text-rgb) / <alpha-value>)",
          "sidebar-muted": "rgb(var(--sidebar-text-muted-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-urbanist)",
          "Urbanist",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
        urbanist: [
          "var(--font-urbanist)",
          "Urbanist",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        "glow-orange": "0 0 24px rgba(234, 88, 12, 0.35)",
        "glow-orange-lg": "0 0 42px rgba(234, 88, 12, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
