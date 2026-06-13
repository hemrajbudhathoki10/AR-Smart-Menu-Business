/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // MenuAR design tokens
        background: "#0A0F1E",
        surface: "#111827",
        border: "#1F2937",
        gold: {
          DEFAULT: "#D4AF37",
          hover: "#F0C040",
        },
        ink: {
          primary: "#FFFFFF",
          secondary: "#9CA3AF",
        },
        success: "#10B981",
        error: "#EF4444",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
      },
    },
  },
  plugins: [],
};
