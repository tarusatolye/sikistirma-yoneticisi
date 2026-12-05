import { useCallback, useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  AyarlarSayfasi, AyarBolumu, AyarSatiri, Anahtar, Secim, Dugme, TemaBolumu, GenelBolumu, HakkindaBolumu, GuncellemeKarti,
  type GuncellemeDurumu,
} from "./components/ayarlar";
import { AppSettings, ArchiveFormat, FORMAT_ORDER, Lang, RarStatus } from "./types";
import { translations } from "./i18n";
import { invoke, listen } from "./bridge";

const DEPO = "https://github.com/tarusatolye/sikistirma-yoneticisi";
const AYAR_LOGO = "/favicon.svg";

// Tema kimliği → kabuğun `.theme-<id>` sınıfı. «Sistem» işletim sisteminin açık/koyu tercihini izler.
function temaUygula(tema: string) {
  const kok = document.documentElement;
  for (const c of Array.from(kok.classList)) if (c.startsWith("theme-")) kok.classList.remove(c);
  let id = tema;
  if (tema === "system") id = window.matchMedia("(prefers-color-scheme: light)").matches ? "modern" : "karanlik";
  kok.classList.add(`theme-${id}`);
}

export function SettingsPage() {
  const [s, setS] = useState<AppSettings | null>(null);
  const [rar, setRar] = useState<RarStatus | null>(null);
  const [rarHata, setRarHata] = useState("");
  const [durum, setDurum] = useState<GuncellemeDurumu>({ kind: "idle" });
  const [ayarDosyasi, setAyarDosyasi] = useState("");

  useEffect(() => {
    invoke<AppSettings>("get_settings").then(setS);
    invoke<RarStatus>("rar_status").then(setRar);
    invoke("get_update_state").then(setDurum);
    invoke("get_environment").then((e) => setAyarDosyasi(e?.settingsPath || ""));
    const off1 = listen<AppSettings>("settings_changed", setS);
    const off2 = listen<GuncellemeDurumu>("update_state", setDurum);
    return () => {
      off1();
      off2();
    };
  }, []);

  useEffect(() => {
    if (!s) return;
    temaUygula(s.theme || "system");
    document.documentElement.lang = s.language;
    if (s.theme && s.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const f = () => temaUygula("system");
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [s?.theme, s?.language]);

  // Anında kayıt: her değişiklik hemen yazılır.
  const kaydet = useCallback(async (yama: Partial<AppSettings>) => {
    setS((o) => (o ? { ...o, ...yama } : o));
    setS(await invoke<AppSettings>("save_settings", { newSettings: yama }));
  }, []);

  const rarSec = async () => {
    setRarHata("");
    const res = await invoke<{ status: string; reason?: string }>("choose_rar");
    if (res.status === "error") {
      const r = translations[s?.language || "tr"].rar;
      setRarHata(res.reason === "not_working" ? r.notWorking : r.notFound);
    }
    invoke<RarStatus>("rar_status").then(setRar);
  };

  if (!s) return null;
  const dil: Lang = s.language;
  const t = translations[dil].settings;
  const c = translations[dil].compress;
  const simge = <img className="sy-ayar-simge" src={AYAR_LOGO} alt="" />;
  const ac = (url: string) => invoke("open_external", { url });
  const surum = __APP_VERSION__;

  return (
    <AyarlarSayfasi
      dil={dil}
      uygulama={translations[dil].appTitle}
      simge={simge}
      surum={surum}
      tema={<TemaBolumu dil={dil} tema={s.theme || "system"} onDegis={(tema) => kaydet({ theme: tema })} />}
      genel={
        <GenelBolumu
          dil={dil}
          onDil={(l) => kaydet({ language: l })}
          giristeBaslat={Boolean(s.start_at_login)}
          onGiristeBaslat={(v) => kaydet({ start_at_login: v })}
          ayarDosyasi={ayarDosyasi}
          ek={
            <>
              <AyarSatiri etiket={t.defaultFormat} aciklama={t.defaultFormatDesc}>
                <Secim
                  deger={s.default_format}
                  onDegis={(v) => kaydet({ default_format: v as ArchiveFormat })}
                  etiket={t.defaultFormat}
                  secenekler={FORMAT_ORDER.map((f) => ({ value: f, label: f === "tar" ? c.tarPlain : f === "rar" ? "RAR 5" : f === "7z" ? "7z" : f.toUpperCase() }))}
                />
              </AyarSatiri>
              <AyarSatiri etiket={t.defaultLevel} aciklama={t.defaultLevelDesc}>
                <Secim
                  deger={String(s.default_level)}
                  onDegis={(v) => kaydet({ default_level: Number(v) })}
                  etiket={t.defaultLevel}
                  secenekler={c.levels.map((l, i) => ({ value: String(i), label: l }))}
                />
              </AyarSatiri>
              <AyarSatiri etiket={t.revealAfterExtract} aciklama={t.revealAfterExtractDesc}>
                <Anahtar acik={s.reveal_after_extract} onDegis={(v) => kaydet({ reveal_after_extract: v })} etiket={t.revealAfterExtract} />
              </AyarSatiri>
            </>
          }
        />
      }
      ozel={[
        {
          id: "rar",
          tur: "sikistirma",
          ad: t.tabRar,
          icerik: (
            <AyarBolumu baslik={t.rarTitle}>
              <div className="sy-rar-bilgi">{t.rarInfo}</div>
              <AyarSatiri
                etiket={t.rarStatus}
                deger={rar ? (rar.available ? `${t.rarFound}${rar.version ? ` (${rar.version})` : ""}` : t.rarMissing) : ""}
              />
              {rar?.path && <AyarSatiri etiket={t.rarPath} deger={<span className="tarus-ayar-mono">{rar.path}</span>} />}
              {rarHata && <div className="sy-rar-hata" role="alert">{rarHata}</div>}
              <AyarSatiri etiket={t.rarDownload}>
                <Dugme simge={ExternalLink} onClick={() => ac(rar?.downloadPage || "https://www.rarlab.com/download.htm")}>
                  {t.rarDownload}
                </Dugme>
              </AyarSatiri>
              <AyarSatiri etiket={t.rarChoose}>
                <Dugme onClick={rarSec}>{t.rarChoose}</Dugme>
              </AyarSatiri>
            </AyarBolumu>
          ),
        },
      ]}
      hakkinda={
        <HakkindaBolumu
          dil={dil}
          uygulama={translations[dil].appTitle}
          simge={simge}
          surum={surum}
          aciklama={t.aboutDesc}
          depoUrl={DEPO}
          sozlesmeUrl={`${DEPO}/blob/main/KULLANIM-SOZLESMESI.md`}
          onBaglanti={ac}
          ucuncuTaraf={[
            { ad: "7-Zip", lisans: "LGPL, BSD 3-clause", url: "https://www.7-zip.org" },
            { ad: "RAR (RARLAB)", lisans: t.rarLicense, url: "https://www.rarlab.com" },
          ]}
          guncelleme={
            <GuncellemeKarti
              dil={dil}
              durum={durum}
              otomatik={s.auto_update_check !== false}
              onOtomatik={(v) => kaydet({ auto_update_check: v })}
              onDenetle={() => invoke("check_for_updates")}
              onYenidenBaslat={() => invoke("restart_and_update")}
            />
          }
        />
      }
    />
  );
}
