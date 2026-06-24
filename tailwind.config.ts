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
        // Golf-friendly accent (emerald / forest green)
        primary: {
          DEFAULT: "#166534", // emerald-800-ish
          foreground: "#f1f5f9",
        },
      },
    },
  },
  plugins: [],
};
export default config;
