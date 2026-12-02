import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", ".dark"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#070B14",
        surface: "#0F1624",
        hairline: "#1E293B",
      },
      fontFamily: {
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-50% - 8px))" },
        },
        "marquee-reverse": {
          from: { transform: "translateX(calc(-50% - 8px))" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        marquee: "marquee 48s linear infinite",
        "marquee-reverse": "marquee-reverse 56s linear infinite",
      },
    },
  },
};
export default config;