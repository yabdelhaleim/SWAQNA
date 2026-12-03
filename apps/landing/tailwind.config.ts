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
        swaqna: {
          bg: "#0B0D0E",
          surface: "#121518",
          card: "#181C20",
          border: "#252B31",
          teal: "#26A69A",
          orange: "#E8521A",
          gold: "#FFB800",
        },
      },
      fontFamily: {
        cairo: ["'Cairo'", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
