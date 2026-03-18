/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
      animation: {
        "moving-gradient": "moving-gradient 12s ease infinite",
      },
      keyframes: {
        "moving-gradient": {
          "0%, 100%": {
            "background-size": "300% 300%",
            "background-position": "0% 50%",
          },
          "50%": {
            "background-size": "300% 300%",
            "background-position": "100% 50%",
          },
        },
      },
    },
  },
  plugins: [],
};
