import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", lg: "1.25rem" },
      screens: { "2xl": "1600px" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "Tahoma", "sans-serif"],
        display: ["var(--font-kufi)", "var(--font-vazirmatn)", "Tahoma", "sans-serif"],
      },
      colors: {
        // آبی آسمانی نشان چاپی نیک — اکشن اصلی، حالت فعال، درخشش‌ها
        brand: {
          50: "#e6f7fe",
          100: "#c4ecfd",
          200: "#8fdcfb",
          300: "#4fc8f6",
          400: "#1bb7f1",
          500: "#00aeef",
          600: "#0098d6",
          700: "#0079ab",
          800: "#025f86",
          900: "#064e6e",
        },
        // سرمه‌ای نشان: جوهر اصلی متن و زمینه‌های تیره
        ink: {
          50: "#f7f9fc",
          100: "#eef1f6",
          200: "#dde2ec",
          300: "#c0c7d8",
          400: "#9aa4bd",
          500: "#74809f",
          600: "#4d5c86",
          700: "#2f4070",
          800: "#1d2d5c",
          900: "#13214a",
          950: "#0b1638",
        },
        paper: "#eef3f9",
        field: "#dde6f1",
        cyan: { 400: "#4fc8f6", 500: "#00aeef", 600: "#0079ab" },
        sun: { 300: "#c4ecfd", 400: "#8fdcfb", 500: "#4fc8f6" },
      },
      borderRadius: {
        DEFAULT: "12px",
        md: "10px",
        lg: "12px",
        xl: "14px",
        "2xl": "18px",
        "3xl": "24px",
        "4xl": "28px",
      },
      boxShadow: {
        soft: "0 1px 0 rgb(255 255 255 / 0.6) inset, 0 10px 30px -12px rgb(11 22 56 / 0.18)",
        lift: "0 1px 0 rgb(255 255 255 / 0.5) inset, 0 30px 60px -20px rgb(11 22 56 / 0.45)",
        glow: "0 0 0 1px rgb(0 174 239 / 0.35), 0 10px 40px -8px rgb(0 174 239 / 0.55)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        steam: {
          "0%": { opacity: "0", transform: "translateY(0) scaleX(1)" },
          "40%": { opacity: "0.7" },
          "100%": { opacity: "0", transform: "translateY(-40px) scaleX(1.6)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up .6s cubic-bezier(.2,.7,.2,1) both",
        steam: "steam 2.2s ease-out infinite",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
