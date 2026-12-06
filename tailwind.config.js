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
      // Tema token'ları Tailwind sınıfı olarak (text-fg, bg-ovl-3, border-bdr-2 …); sabit renk ve keyfî değer yazılmaz.
      colors: Object.fromEntries(
        Object.entries({
          fg: "var(--text)",
          muted: "var(--muted)",
          muted2: "var(--muted2)",
          base: "var(--bg)",
          surface: "var(--surface)",
          panel: "var(--card)",
          input: "var(--input-bg)",
          accent: "var(--accent)",
          "accent-lt": "var(--accent-lt)",
          danger: "var(--danger-text, var(--danger))",
          "danger-bg": "var(--danger)",
          success: "var(--success)",
          warning: "var(--warning)",
          "ovl-1": "var(--ovl-1)",
          "ovl-2": "var(--ovl-2)",
          "ovl-3": "var(--ovl-3)",
          "ovl-4": "var(--ovl-4)",
          "ovl-5": "var(--ovl-5)",
          "bdr-1": "var(--bdr-1)",
          "bdr-2": "var(--bdr-2)",
          "bdr-3": "var(--bdr-3)",
        }).map(([k, v]) => [
          k,
          ({ opacityValue }) =>
            opacityValue === undefined || opacityValue === "1"
              ? v
              : `color-mix(in srgb, ${v} ${/^[\d.]+$/.test(opacityValue) ? Number(opacityValue) * 100 + "%" : `calc(${opacityValue} * 100%)`}, transparent)`,
        ])
      ),
      borderRadius: { "tok-sm": "var(--r-sm)", "tok-md": "var(--r-md)", "tok-lg": "var(--r-lg)" },
      boxShadow: { "tok-sm": "var(--sh-sm)", "tok-md": "var(--sh-md)", "tok-lg": "var(--sh-lg)" },
    },
  },
  plugins: [],
}
