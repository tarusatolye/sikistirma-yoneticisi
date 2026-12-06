/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Yazı boyutu yalnız kit --fs-* token'ları (text-fs-sm …); Tailwind'in text-xs/sm/[Npx] sınıfları yok.
    fontSize: {
      "fs-piko": "var(--fs-piko)",
      "fs-nano": "var(--fs-nano)",
      "fs-tiny": "var(--fs-tiny)",
      "fs-xs": "var(--fs-xs)",
      "fs-sm": "var(--fs-sm)",
      "fs-md": "var(--fs-md)",
      "fs-lg": "var(--fs-lg)",
      "fs-xl": "var(--fs-xl)",
    },
    extend: {
      // Yazı ailesi kit tabanındaki Inter; ayrı monospace yok (sayılar tabular-nums ile hizalanır).
      fontFamily: { sans: ["Inter", "sans-serif"], mono: ["Inter", "sans-serif"] },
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
