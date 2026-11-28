import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          deep: "#243228",
          base: "#2F4034",
          card: "#354639",
          surface: "#28362C",
        },
        champagne: {
          DEFAULT: "#EFE1C1",
          light: "#F7F0DE",
          muted: "#C8BCA4",
        },
        bronze: {
          DEFAULT: "#9E6D3B",
          glow: "#B47B43",
        },
        crimson: {
          DEFAULT: "#B53339",
          deep: "#942529",
          soft: "#DF8488",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        serifIcon: ["var(--font-serif-icon)", "Georgia", "serif"],
        script: ["var(--font-script)", "cursive"],
        sloop: ["var(--font-sloop)", "cursive"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
