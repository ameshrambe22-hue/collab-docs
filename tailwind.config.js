/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50:  "#fef4ee",
          100: "#fde3d1",
          200: "#fbc4a2",
          300: "#f89b68",
          400: "#f4672d",
          500: "#e8472a",
          600: "#d93520",
          700: "#b3261d",
          800: "#8e221e",
          900: "#731f1c",
        },
        ink: {
          DEFAULT: "#1a1917",
          soft:    "#3d3b37",
          muted:   "#6b6860",
          faint:   "#a09e9a",
        },
        surface: {
          DEFAULT: "#fefdfb",
          raised:  "#f7f5f0",
          border:  "#e8e5de",
        },
      },
    },
  },
  plugins: [],
};
