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
        midnight: "#040B2D",
        "midnight-light": "#0A1747",
        "midnight-glow": "#1D2B64",
        silver: "#C0C0C0",
        "silver-soft": "#E0E4EF",
        neon: "#38F2FF",
      },
      boxShadow: {
        neon: "0 0 15px rgba(56, 242, 255, 0.45)",
      },
      fontFamily: {
        sans: ["'Space Grotesk'", "system-ui", "sans-serif"],
        display: ["'Bebas Neue'", "cursive"],
      },
      backgroundImage: {
        "star-field":
          "radial-gradient(circle at 20% 20%, rgba(56, 242, 255, 0.25), transparent 50%), radial-gradient(circle at 80% 0%, rgba(109, 151, 255, 0.2), transparent 45%), radial-gradient(circle at 0% 70%, rgba(56, 242, 255, 0.18), transparent 55%)",
      },
    },
  },
  plugins: [],
};

export default config;
