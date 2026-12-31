/** @type {import('tailwindcss').Config} */
const scale = (name) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, `rgb(var(--${name}-${n}) / <alpha-value>)`])
  );
const brand = scale("brand");

module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Every "colorful" name points at the one theme color
        brand, blue: brand, indigo: brand, cyan: brand, sky: brand,
        purple: brand, violet: brand, teal: brand, navy: brand,
        slate: scale("n"),
        // Reserved for real statuses
        emerald: scale("emerald"), rose: scale("rose"), red: scale("rose"),
        amber: scale("amber"), yellow: scale("amber"),
      },
    },
  },
  plugins: [],
};
