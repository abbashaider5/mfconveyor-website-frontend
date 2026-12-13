import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: { colors: { navy: "#0A1A2F", safety: "#F0A000", mist: "#F2F4F7" } },
  },
  plugins: [],
} satisfies Config;
