/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        ground: "var(--ground)",
        line: "var(--line)",
        green: "var(--green)",
      },
      fontFamily: { sans: ["Rubik", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
