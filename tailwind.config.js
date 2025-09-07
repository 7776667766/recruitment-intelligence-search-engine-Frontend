/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        black: "#000",
        white: "#fff",
        purple: `#BF5AF2`,
        yellow: `#FFD60A`,
        blue: `#0A84FF`,
        cyan: `#64D2FF`,
      },
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
      },
      spacing: {
        0.5: "0.125rem",
        1.5: "0.375rem",
      },
    },
  },
  plugins: [],
  safelist: [
    "break-inside-avoid",
    "break-inside-avoid-page",
    "page-break-before",
    "pdf-list-fix",
    "pdf-header",
    "pdf-section",
    "pdf-container",
    "answer-container",
  ],
};
