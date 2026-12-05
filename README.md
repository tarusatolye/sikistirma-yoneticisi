# tarus Sıkıştırma Yöneticisi

<img src="docs/icon.png" alt="tarus Sıkıştırma Yöneticisi simgesi" width="96">

🇹🇷 **Türkçe** | [🇬🇧 English](README.en.md)

[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-16a34a?style=flat-square)](LICENSE)
[![Platform: macOS · Windows](https://img.shields.io/badge/platform-macOS%20%C2%B7%20Windows-0f172a?style=flat-square)](#)
[![Son Sürüm](https://img.shields.io/github/v/release/tarusatolye/sikistirma-yoneticisi?style=flat-square&label=s%C3%BCr%C3%BCm)](https://github.com/tarusatolye/sikistirma-yoneticisi/releases/latest)

**Sıkıştırma Yöneticisi**, macOS ve Windows için sade bir arşiv aracıdır. RAR, ZIP, 7z ve 7-Zip'in okuduğu her biçimi açar; ZIP, 7z ve TAR arşivleri oluşturur, şifreyi yalnız gerektiğinde sorar.

<img src="docs/readme/ekran-ana.png" alt="Ana pencere: klasör ağacı ve arşiv içeriği" width="100%">

<table>
  <tr>
    <td width="50%"><img src="docs/readme/ekran-sikistir.png" alt="Arşiv oluşturma: biçim, düzey, şifre ve bölme"></td>
    <td width="50%"><img src="docs/readme/ekran-ilerleme.png" alt="İlerleme: yüzde, kalan süre ve dosya listesi"></td>
  </tr>
</table>

## Özellikler

- **Her Biçimi Açar:** RAR (çok parçalı `.partN.rar` dahil), ZIP, 7z (`.7z.001` dahil), TAR, GZ, BZ2, XZ, ZST, CAB, ISO ve 7-Zip'in okuduğu diğerleri.
- **Arşiv Görünümü:** Klasör ağacı ve sütunlu tablo (boyut, paketli, oran, tarih, CRC); sıralama ve sütun genişlikleri hatırlanır, arşivin içinde arama yapılır.
- **Çıkartma:** Buraya, arşiv adıyla klasöre, seçtiğiniz yere ya da yalnız seçilenleri; aynı adlı dosya varsa üzerine yazma veya yeniden adlandırma sorulur.
- **Arşiv Oluşturma:** ZIP, 7z, TAR, TAR.GZ, TAR.XZ, TAR.BZ2; 6 sıkıştırma düzeyi, şifre, dosya adlarını şifreleme, katı arşiv, parçalara bölme.
- **Şifreli Arşivler:** Şifre yalnız gerektiğinde sorulur, yanlışsa yeniden sorulur.
- **Test, Ekle, Sil:** Arşivi test eder, var olan arşive dosya ekler ya da arşivden siler.
- **Sürükle Bırak:** Pencereye arşiv bırakınca açılır, dosya bırakınca yeni arşiv hazırlanır.
- **Yerel Çalışır:** Dosyalarınız bilgisayarınızdan çıkmaz; tüm işlemleri paketle gelen 7-Zip yapar.

## Kurulum

[Releases](https://github.com/tarusatolye/sikistirma-yoneticisi/releases/latest) sayfasından işletim sisteminize uygun dosyayı indirin.

| Sistem | Dosya |
|---|---|
| macOS | `Sikistirma-Yoneticisi-<sürüm>-mac.dmg`: açın, uygulamayı *Uygulamalar* klasörüne sürükleyin |
| Windows | `Sikistirma-Yoneticisi-Setup-<sürüm>.exe` kurulum ya da `…-portable.exe` kurulumsuz |

İmzasız bir sürümde macOS Gatekeeper uyarı verirse uygulamaya sağ tıklayıp «Aç»ı seçin; Windows SmartScreen uyarı verirse «Ek bilgi → Yine de çalıştır»ı seçin.

**RAR oluşturmak için:** RAR açmak için ek bir şey gerekmez. RAR arşivi oluşturmak ya da değiştirmek için RARLAB'ın aracı gerekir; lisansı gereği uygulamayla gelmez. Windows'ta WinRAR'ı kurun (`Rar.exe` kendiliğinden bulunur), macOS'ta [rarlab.com](https://www.rarlab.com/download.htm)'dan «RAR for macOS»u indirip uygulama sorduğunda gösterin.

## Komut Satırı

Bu uygulamanın komut satırı seçeneği yoktur.

## Derleme

Node.js 20 ya da üstü gerekir. `npm install` 7-Zip motorunu `bin/` altına indirir.

```bash
npm install
npm start            # uygulamayı çalıştırır
npm test             # gerçek 7-Zip ile arşiv oluşturma, listeleme, çıkartma testleri
npm run dist:mac     # macOS: DMG ve ZIP
npm run dist:win     # Windows: kurulum ve taşınabilir exe
```

## Notlar ve Sınırlar

- RAR arşivi oluşturmak ya da değiştirmek için RARLAB'ın aracı ayrıca kurulmalıdır; açmak için gerekmez.
- Dosyalarınız bilgisayarınızdan çıkmaz.

## Sürümler ve Güncelleme

Sürüm biçimi `A.B.C` biçimindedir. Yeni sürümler [Releases](https://github.com/tarusatolye/sikistirma-yoneticisi/releases) sayfasında yayımlanır; uygulama içinde Ayarlar'daki «Güncellemeleri Denetle» ile yeni sürüm aranır. Sürüm çıkarma adımları [SURUM.md](SURUM.md) içindedir.

## Lisans

[MIT](LICENSE) © 2026 tarusatolye.

Arşiv işlemleri için [7-Zip](https://www.7-zip.org) (© Igor Pavlov, GNU LGPL) kullanılır ve kendi lisansıyla dağıtılır. RAR © Alexander Roshal, RARLAB; uygulamayla dağıtılmaz.
