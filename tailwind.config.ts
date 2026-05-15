import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        nexus: {
          void: "#050816",
          deep: "#0B1020",
          cyan: "#22D3EE",
          sky: "#38BDF8",
          violet: "#A855F7",
          pink: "#EC4899",
          mint: "#34D399",
          amber: "#F59E0B",
          text: "#F8FAFC",
          muted: "#94A3B8"
        }
      },
      boxShadow: {
        glow: "0 0 34px rgba(34, 211, 238, 0.22)",
        "glow-pink": "0 0 38px rgba(236, 72, 153, 0.22)",
        "inner-holo": "inset 0 1px 0 rgba(255,255,255,0.16)"
      },
      animation: {
        "holo-pulse": "holoPulse 4s ease-in-out infinite",
        "scan-line": "scanLine 6s linear infinite",
        "equalizer": "equalizer 1.35s ease-in-out infinite",
        "drift": "drift 9s ease-in-out infinite",
        "glitch": "glitch 3.7s steps(2, end) infinite"
      },
      keyframes: {
        holoPulse: {
          "0%, 100%": { opacity: "0.78", filter: "saturate(1)" },
          "50%": { opacity: "1", filter: "saturate(1.35)" }
        },
        scanLine: {
          "0%": { transform: "translateY(-110%)" },
          "100%": { transform: "translateY(110%)" }
        },
        equalizer: {
          "0%, 100%": { transform: "scaleY(0.28)" },
          "45%": { transform: "scaleY(1)" },
          "70%": { transform: "scaleY(0.58)" }
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0)" },
          "50%": { transform: "translate3d(0,-12px,0)" }
        },
        glitch: {
          "0%, 94%, 100%": { transform: "translate3d(0,0,0)" },
          "95%": { transform: "translate3d(1px,-1px,0)" },
          "96%": { transform: "translate3d(-1px,1px,0)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
