
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        njala: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b82f6",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#172554",
          950: "#0f172a",
        },
        gold: {
          500: "#d4a017",
          600: "#b8860b",
        },
      },

      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },

      boxShadow: {
        soft: "0 4px 20px rgba(15, 23, 42, 0.06)",
      },

      borderRadius: {
        "2xl": "1rem",
      },
    },
  },

  plugins: [],
};
