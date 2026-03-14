import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0b1020",
        panel: "#11182b",
        stroke: "#23304d",
        accent: "#1dd3b0",
        gold: "#ffb86b"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.04), 0 24px 80px rgba(3,10,22,0.55)"
      },
      backgroundImage: {
        "mesh-radial":
          "radial-gradient(circle at top, rgba(29,211,176,0.2), transparent 30%), radial-gradient(circle at 80% 20%, rgba(255,184,107,0.18), transparent 20%), radial-gradient(circle at 20% 80%, rgba(96,165,250,0.16), transparent 24%)"
      }
    }
  },
  plugins: []
};

export default config;

