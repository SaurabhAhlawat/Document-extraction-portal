import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        retro: {
          green: {
            50: "#f0faf3",
            100: "#d4edda",
            200: "#c3e6cb",
            300: "#a3d5b1",
            400: "#6fbf85",
            500: "#3d9b58",
            600: "#28a745",
            700: "#1e7e34",
            800: "#155724",
            900: "#0d3518",
          },
        },
      },
      fontFamily: {
        mono: [
          '"Courier New"',
          "Courier",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
