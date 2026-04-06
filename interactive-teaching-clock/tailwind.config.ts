import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "clock-accent": "var(--clock-accent, #FF6B35)",
        "clock-bg": "var(--clock-bg, #FFF8F0)",
        "clock-outer": "var(--clock-outer, #8B4513)",
        "clock-inner": "var(--clock-inner, #D2691E)",
        "clock-hour": "var(--clock-hour, #2C1810)",
        "clock-minute": "var(--clock-minute, #4A3728)",
        "clock-second": "var(--clock-second, #CC3300)",
        "clock-numbers": "var(--clock-numbers, #2C1810)",
        "clock-ticks": "var(--clock-ticks, #8B4513)",
      },
      fontSize: {
        "clock-display": "2rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shake: "shake 0.5s cubic-bezier(.36,.07,.19,.97) both",
      },
      keyframes: {
        shake: {
          "10%, 90%": { transform: "translate3d(-1px, 0, 0)" },
          "20%, 80%": { transform: "translate3d(2px, 0, 0)" },
          "30%, 50%, 70%": { transform: "translate3d(-4px, 0, 0)" },
          "40%, 60%": { transform: "translate3d(4px, 0, 0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
