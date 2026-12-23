import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark cinema palette (UI Pro Max: Video Streaming/OTT)
        void: "#0a0a0b", // page
        reel: "#111113", // card
        curtain: "#1a1a1d", // raised: inputs, active rows
        line: { DEFAULT: "var(--line)", strong: "var(--line-strong)" }, // borders
        bone: "#f8fafc", // primary text
        smoke: "#a1a1aa", // secondary text
        ash: "#8b8b94", // muted text and icons
        // Cinema kit
        obsidian: "#09090B",
        elev: "#141417",
        edge: "#27272A",
        marquee: "#F59E0B",
        velvet: { DEFAULT: "#A4161A", deep: "#5E0B10" },
        cream: "#FEF3C7",
        ink: "#2A1A0A",
        accent: {
          DEFAULT: "#B81D24", // cinema red: fills, with bone text (6:1)
          hover: "#D12B32",
          soft: "#F26D6D", // cinema red as text on dark surfaces
        },
      },
      fontFamily: {
        display: ["var(--font-body)", "sans-serif"],
        marquee: ["var(--font-marquee)", "Impact", "sans-serif"],
        ticket: ["var(--font-ticket)", "ui-monospace", "monospace"],
        body: ["var(--font-body)", "sans-serif"],
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        DEFAULT: "150ms",
      },
      keyframes: {
        grain: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "25%": { transform: "translate(-6%, 4%)" },
          "50%": { transform: "translate(5%, -7%)" },
          "75%": { transform: "translate(-4%, -3%)" },
        },
        grow: { from: { transform: "scaleY(0)" } },
        unfold: { from: { opacity: "0", transform: "perspective(700px) rotateX(-35deg) translateY(-8px)" } },
        "flip-in": { from: { opacity: "0", transform: "rotateX(-90deg)" } },
        stamp: { from: { opacity: "0", transform: "rotateY(-180deg) scale(2)" } },
        reelx: { to: { transform: "translateX(-50%)" } },
        drift: { to: { transform: "translateY(-28px)" } },
        rise: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        grain: "grain 0.8s steps(1, end) infinite",
        grow: "grow 600ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
        unfold: "unfold 260ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
        "flip-in": "flip-in 420ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
        stamp: "stamp 420ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
        reelx: "reelx 70s linear infinite",
        rise: "rise 450ms cubic-bezier(0.22, 1, 0.36, 1) both",
        // no fill-forwards: a lingering transform would trap fixed overlays
        drift: "drift 9s ease-in-out infinite alternate",
        "rise-in": "rise 280ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
      },
    },
  },
  plugins: [],
};

export default config;
