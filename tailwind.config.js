/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Sabit mor yok: «violet» sınıfları aktif temanın --accent'ine bağlanır (açık/koyu tema ve opaklık dahil).
      colors: {
        violet: Object.fromEntries(
          Object.entries({
            300: "var(--accent-lt)",
            400: "var(--accent-lt)",
            500: "var(--accent)",
            600: "var(--accent)",
            700: "color-mix(in srgb, var(--accent) 80%, black)",
            800: "color-mix(in srgb, var(--accent) 60%, black)",
            950: "color-mix(in srgb, var(--accent) 25%, black)",
          }).map(([k, v]) => [
            k,
            ({ opacityValue }) =>
              opacityValue === undefined || opacityValue === "1"
                ? v
                : `color-mix(in srgb, ${v} ${/^[\d.]+$/.test(opacityValue) ? Number(opacityValue) * 100 + "%" : `calc(${opacityValue} * 100%)`}, transparent)`,
          ])
        ),
      },
    },
  },
  plugins: [],
}
