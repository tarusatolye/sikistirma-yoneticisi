// Tema kimliği → kabuğun `.theme-<id>` sınıfı (html köküne). «Sistem» işletim sisteminin açık/koyu tercihini izler.
export function temaUygula(tema: string) {
  const kok = document.documentElement;
  for (const c of Array.from(kok.classList)) if (c.startsWith("theme-")) kok.classList.remove(c);
  let id = tema || "system";
  if (id === "system") id = window.matchMedia("(prefers-color-scheme: light)").matches ? "modern" : "karanlik";
  kok.classList.add(`theme-${id}`);
}

// Ayar «sistem» iken işletim sistemi temasını canlı izler; dönen işlev izlemeyi bırakır.
export function temaIzle(tema: string): () => void {
  temaUygula(tema);
  if (tema && tema !== "system") return () => {};
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const f = () => temaUygula("system");
  mq.addEventListener("change", f);
  return () => mq.removeEventListener("change", f);
}
