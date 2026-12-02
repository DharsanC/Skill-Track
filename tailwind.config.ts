import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        black: "var(--black)",
        white: "var(--white)",
        background: "var(--white)",
        foreground: "var(--black)",
        border: "var(--black)",
      },
      borderRadius: {
        lg: "8px",
        md: "8px",
        sm: "8px",
      },
    },
  },
  plugins: [],
};
export default config;
